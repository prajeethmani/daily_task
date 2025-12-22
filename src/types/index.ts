export interface Task {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  createdAt: string;
  completedAt?: string;
  category: TaskCategory;
  priority: TaskPriority;
  recurring: boolean;
  recurringPattern?: RecurringPattern;
  // Streak tracking
  streak: TaskStreak;
}

export interface TaskStreak {
  currentStreak: number;
  longestStreak: number;
  lastCompletedDate?: string;
  completionHistory: string[]; // Array of dates when task was completed
}

export interface OverallStreak {
  currentDayStreak: number;
  longestDayStreak: number;
  lastActiveDate?: string;
  activeDays: string[]; // Array of dates with at least one completed task
}

export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  createdAt: string;
  preferences: UserPreferences;
}

export interface UserPreferences {
  theme: 'dark' | 'light';
  notificationsEnabled: boolean;
  notificationTime: string; // Format: "HH:MM"
  soundEnabled: boolean;
}

export interface NotificationSettings {
  enabled: boolean;
  dailyReminderTime: string;
  taskReminders: boolean;
  streakAlerts: boolean;
  soundEnabled: boolean;
}

export type TaskCategory = 
  | 'work' 
  | 'personal' 
  | 'health' 
  | 'learning' 
  | 'shopping' 
  | 'other';

export type TaskPriority = 'low' | 'medium' | 'high';

export type RecurringPattern = 'daily' | 'weekly' | 'monthly';

export interface DailyRecord {
  date: string;
  tasks: Task[];
  completedCount: number;
  totalCount: number;
  completionRate: number;
}

export interface TaskStats {
  daily: DailyRecord[];
  weekly: WeeklyStats;
  monthly: MonthlyStats;
  yearly: YearlyStats;
}

export interface WeeklyStats {
  weekStart: string;
  weekEnd: string;
  totalTasks: number;
  completedTasks: number;
  completionRate: number;
  dailyBreakdown: DailyRecord[];
}

export interface MonthlyStats {
  month: string;
  year: number;
  totalTasks: number;
  completedTasks: number;
  completionRate: number;
  weeklyBreakdown: WeeklyStats[];
}

export interface YearlyStats {
  year: number;
  totalTasks: number;
  completedTasks: number;
  completionRate: number;
  monthlyBreakdown: MonthlyStats[];
}

export interface Quote {
  text: string;
  author: string;
}

export type ViewMode = 'tasks' | 'analytics' | 'settings' | 'login';
export type TimeFilter = 'day' | 'week' | 'month' | 'year';

export interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  isLoading: boolean;
}
