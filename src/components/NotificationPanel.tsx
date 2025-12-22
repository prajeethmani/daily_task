'use client';

import { useTask } from '@/context/TaskContext';
import { useTheme } from '@/context/ThemeContext';
import { AnimatePresence, motion } from 'framer-motion';
import { Bell, CheckCircle2, Clock, Flame, Trophy, X } from 'lucide-react';
import React, { useMemo } from 'react';

interface NotificationPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

interface Notification {
  id: string;
  type: 'streak' | 'task' | 'achievement' | 'reminder';
  title: string;
  message: string;
  time: string;
  read: boolean;
}

const NotificationPanel: React.FC<NotificationPanelProps> = ({ isOpen, onClose }) => {
  const { tasks, overallStreak } = useTask();
  const { theme } = useTheme();

  // Generate notifications based on task and streak data
  const notifications: Notification[] = useMemo(() => {
    const notifs: Notification[] = [];
    const now = new Date();

    // Streak notifications
    if (overallStreak.currentDayStreak > 0) {
      notifs.push({
        id: 'streak-current',
        type: 'streak',
        title: '🔥 Streak Active!',
        message: `You're on a ${overallStreak.currentDayStreak}-day streak! Keep it going!`,
        time: 'Now',
        read: false,
      });
    }

    if (overallStreak.longestDayStreak >= 7) {
      notifs.push({
        id: 'streak-achievement',
        type: 'achievement',
        title: '🏆 Streak Master!',
        message: `Your longest streak is ${overallStreak.longestDayStreak} days. Amazing!`,
        time: 'Achievement',
        read: true,
      });
    }

    // Task notifications
    const pendingTasks = tasks.filter(t => !t.completed);
    const completedToday = tasks.filter(t => t.completed).length;

    if (pendingTasks.length > 0) {
      notifs.push({
        id: 'tasks-pending',
        type: 'reminder',
        title: '📋 Tasks Pending',
        message: `You have ${pendingTasks.length} task${pendingTasks.length > 1 ? 's' : ''} waiting to be completed.`,
        time: '5m ago',
        read: false,
      });
    }

    if (completedToday > 0) {
      notifs.push({
        id: 'tasks-completed',
        type: 'task',
        title: '✅ Great Progress!',
        message: `You've completed ${completedToday} task${completedToday > 1 ? 's' : ''} today!`,
        time: '1h ago',
        read: true,
      });
    }

    // Add a welcome notification
    notifs.push({
      id: 'welcome',
      type: 'achievement',
      title: '👋 Welcome to DailyTask!',
      message: 'Track your tasks, build streaks, and stay productive!',
      time: 'Welcome',
      read: true,
    });

    return notifs;
  }, [tasks, overallStreak]);

  const getIcon = (type: Notification['type']) => {
    switch (type) {
      case 'streak':
        return <Flame className="w-5 h-5 text-orange-400" />;
      case 'task':
        return <CheckCircle2 className="w-5 h-5 text-green-400" />;
      case 'achievement':
        return <Trophy className="w-5 h-5 text-yellow-400" />;
      case 'reminder':
        return <Clock className="w-5 h-5 text-blue-400" />;
      default:
        return <Bell className="w-5 h-5 text-purple-400" />;
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
          />

          {/* Panel */}
          <motion.div
            initial={{ opacity: 0, x: 300 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 300 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className={`fixed right-0 top-0 h-full w-full max-w-md z-50 shadow-2xl ${
              theme === 'dark' ? 'bg-gray-900' : 'bg-white'
            }`}
          >
            {/* Header */}
            <div className={`flex items-center justify-between p-4 border-b ${
              theme === 'dark' ? 'border-gray-800' : 'border-gray-200'
            }`}>
              <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-500/20 rounded-lg">
                  <Bell className="w-5 h-5 text-purple-400" />
                </div>
                <div>
                  <h2 className={`text-lg font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                    Notifications
                  </h2>
                  {unreadCount > 0 && (
                    <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                      {unreadCount} unread
                    </p>
                  )}
                </div>
              </div>
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={onClose}
                className={`p-2 rounded-lg transition-colors ${
                  theme === 'dark' ? 'hover:bg-gray-800 text-gray-400' : 'hover:bg-gray-100 text-gray-600'
                }`}
              >
                <X className="w-5 h-5" />
              </motion.button>
            </div>

            {/* Notifications List */}
            <div className="p-4 space-y-3 overflow-y-auto h-[calc(100%-80px)]">
              {notifications.length === 0 ? (
                <div className="text-center py-8">
                  <Bell className={`w-12 h-12 mx-auto mb-3 ${theme === 'dark' ? 'text-gray-700' : 'text-gray-300'}`} />
                  <p className={theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}>
                    No notifications yet
                  </p>
                </div>
              ) : (
                notifications.map((notification, index) => (
                  <motion.div
                    key={notification.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className={`p-4 rounded-xl border transition-colors ${
                      notification.read
                        ? theme === 'dark'
                          ? 'bg-gray-800/50 border-gray-800'
                          : 'bg-gray-50 border-gray-200'
                        : theme === 'dark'
                        ? 'bg-purple-900/20 border-purple-500/30'
                        : 'bg-purple-50 border-purple-200'
                    }`}
                  >
                    <div className="flex gap-3">
                      <div className={`p-2 rounded-lg ${
                        theme === 'dark' ? 'bg-gray-800' : 'bg-white'
                      }`}>
                        {getIcon(notification.type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className={`font-medium truncate ${
                            theme === 'dark' ? 'text-white' : 'text-gray-900'
                          }`}>
                            {notification.title}
                          </h3>
                          <span className={`text-xs whitespace-nowrap ${
                            theme === 'dark' ? 'text-gray-500' : 'text-gray-400'
                          }`}>
                            {notification.time}
                          </span>
                        </div>
                        <p className={`text-sm mt-1 ${
                          theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                        }`}>
                          {notification.message}
                        </p>
                      </div>
                      {!notification.read && (
                        <div className="w-2 h-2 bg-purple-500 rounded-full flex-shrink-0 mt-2" />
                      )}
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default NotificationPanel;
