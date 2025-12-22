import { NotificationSettings, OverallStreak, Task, TaskStreak } from '@/types';

const NOTIFICATION_SETTINGS_KEY = 'dailytask_notifications';
const OVERALL_STREAK_KEY = 'dailytask_overall_streak';

// Initialize default streak for a new task
export const createDefaultStreak = (): TaskStreak => ({
  currentStreak: 0,
  longestStreak: 0,
  lastCompletedDate: undefined,
  completionHistory: []
});

// Check if two dates are consecutive days
export const areConsecutiveDays = (date1: string, date2: string): boolean => {
  const d1 = new Date(date1);
  const d2 = new Date(date2);
  d1.setHours(0, 0, 0, 0);
  d2.setHours(0, 0, 0, 0);
  const diffTime = Math.abs(d2.getTime() - d1.getTime());
  const diffDays = diffTime / (1000 * 60 * 60 * 24);
  return diffDays === 1;
};

// Check if date is today
export const isToday = (dateStr: string): boolean => {
  const today = new Date();
  const date = new Date(dateStr);
  return (
    today.getFullYear() === date.getFullYear() &&
    today.getMonth() === date.getMonth() &&
    today.getDate() === date.getDate()
  );
};

// Check if date is yesterday
export const isYesterday = (dateStr: string): boolean => {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const date = new Date(dateStr);
  return (
    yesterday.getFullYear() === date.getFullYear() &&
    yesterday.getMonth() === date.getMonth() &&
    yesterday.getDate() === date.getDate()
  );
};

// Get today's date string (YYYY-MM-DD)
export const getTodayDateString = (): string => {
  return new Date().toISOString().split('T')[0];
};

// Update task streak when completing a task
export const updateTaskStreak = (task: Task, isCompleting: boolean): TaskStreak => {
  const today = getTodayDateString();
  const streak = { ...task.streak };

  if (isCompleting) {
    // Task is being completed
    if (!streak.completionHistory.includes(today)) {
      streak.completionHistory.push(today);
    }

    if (!streak.lastCompletedDate) {
      // First completion ever
      streak.currentStreak = 1;
    } else if (isToday(streak.lastCompletedDate)) {
      // Already completed today, no change to streak
    } else if (isYesterday(streak.lastCompletedDate)) {
      // Consecutive day - increase streak
      streak.currentStreak += 1;
    } else {
      // Streak broken - reset to 1
      streak.currentStreak = 1;
    }

    streak.lastCompletedDate = today;
    streak.longestStreak = Math.max(streak.longestStreak, streak.currentStreak);
  } else {
    // Task is being uncompleted
    const todayIndex = streak.completionHistory.indexOf(today);
    if (todayIndex !== -1) {
      streak.completionHistory.splice(todayIndex, 1);
    }

    // Recalculate streak
    if (streak.completionHistory.length === 0) {
      streak.currentStreak = 0;
      streak.lastCompletedDate = undefined;
    } else {
      // Get the most recent completion
      const sortedHistory = [...streak.completionHistory].sort().reverse();
      streak.lastCompletedDate = sortedHistory[0];
      
      // Recalculate current streak
      let currentStreak = 1;
      for (let i = 1; i < sortedHistory.length; i++) {
        if (areConsecutiveDays(sortedHistory[i], sortedHistory[i - 1])) {
          currentStreak++;
        } else {
          break;
        }
      }
      streak.currentStreak = currentStreak;
    }
  }

  return streak;
};

// Overall day streak functions
export const getOverallStreak = (): OverallStreak => {
  if (typeof window === 'undefined') {
    return {
      currentDayStreak: 0,
      longestDayStreak: 0,
      lastActiveDate: undefined,
      activeDays: []
    };
  }
  const stored = localStorage.getItem(OVERALL_STREAK_KEY);
  if (stored) {
    return JSON.parse(stored);
  }
  return {
    currentDayStreak: 0,
    longestDayStreak: 0,
    lastActiveDate: undefined,
    activeDays: []
  };
};

export const saveOverallStreak = (streak: OverallStreak): void => {
  if (typeof window === 'undefined') return;
  localStorage.setItem(OVERALL_STREAK_KEY, JSON.stringify(streak));
};

export const updateOverallStreak = (hasCompletedTaskToday: boolean): OverallStreak => {
  const today = getTodayDateString();
  const streak = getOverallStreak();

  if (hasCompletedTaskToday) {
    if (!streak.activeDays.includes(today)) {
      streak.activeDays.push(today);
    }

    if (!streak.lastActiveDate) {
      streak.currentDayStreak = 1;
    } else if (isToday(streak.lastActiveDate)) {
      // Already active today, no change
    } else if (isYesterday(streak.lastActiveDate)) {
      streak.currentDayStreak += 1;
    } else {
      streak.currentDayStreak = 1;
    }

    streak.lastActiveDate = today;
    streak.longestDayStreak = Math.max(streak.longestDayStreak, streak.currentDayStreak);
  } else {
    // Remove today from active days if needed
    const todayIndex = streak.activeDays.indexOf(today);
    if (todayIndex !== -1) {
      streak.activeDays.splice(todayIndex, 1);
    }

    // Recalculate streak
    if (streak.activeDays.length === 0) {
      streak.currentDayStreak = 0;
      streak.lastActiveDate = undefined;
    } else {
      const sortedDays = [...streak.activeDays].sort().reverse();
      streak.lastActiveDate = sortedDays[0];
      
      let currentStreak = 1;
      for (let i = 1; i < sortedDays.length; i++) {
        if (areConsecutiveDays(sortedDays[i], sortedDays[i - 1])) {
          currentStreak++;
        } else {
          break;
        }
      }
      streak.currentDayStreak = currentStreak;
    }
  }

  saveOverallStreak(streak);
  return streak;
};

// Check and update streak status on app load (handle missed days)
export const validateStreaks = (tasks: Task[]): Task[] => {
  const today = getTodayDateString();
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().split('T')[0];

  return tasks.map(task => {
    if (task.streak?.lastCompletedDate) {
      const lastDate = task.streak.lastCompletedDate;
      
      // If last completion was neither today nor yesterday, streak is broken
      if (lastDate !== today && lastDate !== yesterdayStr) {
        return {
          ...task,
          streak: {
            ...task.streak,
            currentStreak: 0
          }
        };
      }
    }
    return task;
  });
};

// Notification settings
export const getNotificationSettings = (): NotificationSettings => {
  if (typeof window === 'undefined') {
    return {
      enabled: false,
      dailyReminderTime: '09:00',
      taskReminders: true,
      streakAlerts: true,
      soundEnabled: true
    };
  }
  const stored = localStorage.getItem(NOTIFICATION_SETTINGS_KEY);
  if (stored) {
    return JSON.parse(stored);
  }
  return {
    enabled: false,
    dailyReminderTime: '09:00',
    taskReminders: true,
    streakAlerts: true,
    soundEnabled: true
  };
};

export const saveNotificationSettings = (settings: NotificationSettings): void => {
  if (typeof window === 'undefined') return;
  localStorage.setItem(NOTIFICATION_SETTINGS_KEY, JSON.stringify(settings));
};

// Request notification permission
export const requestNotificationPermission = async (): Promise<boolean> => {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return false;
  }

  if (Notification.permission === 'granted') {
    return true;
  }

  if (Notification.permission !== 'denied') {
    const permission = await Notification.requestPermission();
    return permission === 'granted';
  }

  return false;
};

// Send notification
export const sendNotification = (title: string, body: string, icon?: string): void => {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return;
  }

  if (Notification.permission === 'granted') {
    const settings = getNotificationSettings();
    
    const notification = new Notification(title, {
      body,
      icon: icon || '/icon.png',
      badge: '/icon.png',
      tag: 'dailytask-notification',
      requireInteraction: true
    });

    if (settings.soundEnabled) {
      // Play notification sound
      try {
        const audio = new Audio('/notification.mp3');
        audio.volume = 0.5;
        audio.play().catch(() => {});
      } catch {
        // Audio playback failed, ignore
      }
    }

    notification.onclick = () => {
      window.focus();
      notification.close();
    };
  }
};

// Schedule daily reminder
export const scheduleDailyReminder = (time: string): void => {
  const settings = getNotificationSettings();
  if (!settings.enabled) return;

  const [hours, minutes] = time.split(':').map(Number);
  const now = new Date();
  const scheduledTime = new Date();
  scheduledTime.setHours(hours, minutes, 0, 0);

  // If the time has passed today, schedule for tomorrow
  if (scheduledTime <= now) {
    scheduledTime.setDate(scheduledTime.getDate() + 1);
  }

  const delay = scheduledTime.getTime() - now.getTime();

  setTimeout(() => {
    sendNotification(
      '📋 Daily Task Reminder',
      "Don't forget to complete your tasks today! Keep your streak going! 🔥"
    );
    // Reschedule for next day
    scheduleDailyReminder(time);
  }, delay);
};

// Streak alert notification
export const sendStreakAlert = (streakCount: number, taskTitle?: string): void => {
  const settings = getNotificationSettings();
  if (!settings.enabled || !settings.streakAlerts) return;

  if (taskTitle) {
    sendNotification(
      `🔥 ${streakCount} Day Streak!`,
      `Amazing! You've completed "${taskTitle}" for ${streakCount} consecutive days!`
    );
  } else {
    sendNotification(
      `🔥 ${streakCount} Day Streak!`,
      `You're on fire! ${streakCount} days of productivity in a row!`
    );
  }
};
