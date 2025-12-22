'use client';

import { useAuth } from '@/context/AuthContext';
import { useTask } from '@/context/TaskContext';
import { NotificationSettings } from '@/types';
import { exportToJSON, getRecords, getTasks } from '@/utils/storage';
import {
    getNotificationSettings,
    requestNotificationPermission,
    saveNotificationSettings,
    scheduleDailyReminder
} from '@/utils/streaks';
import { motion } from 'framer-motion';
import {
    Bell,
    BellRing,
    Clock,
    Database,
    Download,
    FileText,
    Info,
    LogOut,
    Moon,
    RefreshCw,
    Shield,
    Smartphone,
    Trash2,
    User,
    Volume2,
    VolumeX
} from 'lucide-react';
import React, { useEffect, useState } from 'react';

const Settings: React.FC = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const { userId } = useTask();
  const [notificationSettings, setNotificationSettings] = useState<NotificationSettings>(getNotificationSettings());
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission>('default');

  useEffect(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      setNotificationPermission(Notification.permission);
    }
  }, []);

  const handleClearAllData = () => {
    if (confirm('Are you sure you want to clear all data? This action cannot be undone.')) {
      localStorage.removeItem('dailytask_tasks');
      localStorage.removeItem('dailytask_records');
      localStorage.removeItem('dailytask_overall_streak');
      if (userId) {
        localStorage.removeItem(`dailytask_tasks_${userId}`);
        localStorage.removeItem(`dailytask_records_${userId}`);
      }
      window.location.reload();
    }
  };

  const handleExportAllData = () => {
    const data = {
      tasks: getTasks(userId),
      records: getRecords(userId),
      exportedAt: new Date().toISOString()
    };
    exportToJSON(data, `dailytask-backup-${new Date().toISOString().split('T')[0]}.json`);
  };

  const handleExportPDF = () => {
    const tasks = getTasks(userId);
    const records = getRecords(userId);
    exportToPDFWithStreaks(tasks, records);
  };

  const handleImportData = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string);
        const key = userId ? `_${userId}` : '';
        if (data.tasks) {
          localStorage.setItem(`dailytask_tasks${key}`, JSON.stringify(data.tasks));
        }
        if (data.records) {
          localStorage.setItem(`dailytask_records${key}`, JSON.stringify(data.records));
        }
        alert('Data imported successfully!');
        window.location.reload();
      } catch {
        alert('Invalid file format. Please upload a valid JSON backup file.');
      }
    };
    reader.readAsText(file);
  };

  const handleNotificationToggle = async () => {
    if (!notificationSettings.enabled) {
      const granted = await requestNotificationPermission();
      if (granted) {
        const newSettings = { ...notificationSettings, enabled: true };
        setNotificationSettings(newSettings);
        saveNotificationSettings(newSettings);
        setNotificationPermission('granted');
        scheduleDailyReminder(newSettings.dailyReminderTime);
      } else {
        alert('Please enable notifications in your browser settings to use this feature.');
      }
    } else {
      const newSettings = { ...notificationSettings, enabled: false };
      setNotificationSettings(newSettings);
      saveNotificationSettings(newSettings);
    }
  };

  const handleTimeChange = (time: string) => {
    const newSettings = { ...notificationSettings, dailyReminderTime: time };
    setNotificationSettings(newSettings);
    saveNotificationSettings(newSettings);
    if (newSettings.enabled) {
      scheduleDailyReminder(time);
    }
  };

  const handleSettingToggle = (key: keyof NotificationSettings) => {
    if (key === 'enabled' || key === 'dailyReminderTime') return;
    const newSettings = { ...notificationSettings, [key]: !notificationSettings[key] };
    setNotificationSettings(newSettings);
    saveNotificationSettings(newSettings);
  };

  const handleLogout = () => {
    if (confirm('Are you sure you want to logout?')) {
      logout();
      window.location.reload();
    }
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto px-4 sm:px-0">
      {/* User Profile Section */}
      {isAuthenticated && user && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-purple-600/20 to-pink-600/20 border border-purple-500/30 rounded-2xl p-4 sm:p-6"
        >
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="p-3 bg-purple-500/20 rounded-xl">
              <User className="w-6 h-6 text-purple-400" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-medium text-white mb-1">{user.name}</h3>
              <p className="text-gray-400 text-sm">{user.email}</p>
              <p className="text-gray-500 text-xs mt-1">
                Member since {new Date(user.createdAt).toLocaleDateString()}
              </p>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Logout</span>
            </motion.button>
          </div>
        </motion.div>
      )}

      {/* About Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-purple-600/20 to-pink-600/20 border border-purple-500/30 rounded-2xl p-4 sm:p-6"
      >
        <div className="flex items-start gap-4">
          <div className="p-3 bg-purple-500/20 rounded-xl flex-shrink-0">
            <Info className="w-6 h-6 text-purple-400" />
          </div>
          <div>
            <h3 className="text-lg font-medium text-white mb-1">About DailyTask</h3>
            <p className="text-gray-400 text-sm mb-3">
              A beautiful and efficient daily task management app with streak tracking to help you stay productive and motivated.
            </p>
            <p className="text-gray-500 text-xs">Version 2.0.0</p>
          </div>
        </div>
      </motion.div>

      {/* Appearance */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-gray-800/30 border border-gray-700/50 rounded-2xl overflow-hidden"
      >
        <div className="px-4 sm:px-6 py-4 border-b border-gray-700/50 flex items-center gap-3">
          <Moon className="w-5 h-5 text-purple-400" />
          <h3 className="font-medium text-white">Appearance</h3>
        </div>
        <div className="p-4">
          <div className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-800/50 transition-colors">
            <div>
              <p className="text-white font-medium">Dark Mode</p>
              <p className="text-sm text-gray-500">Use dark theme (currently active)</p>
            </div>
            <button
              disabled
              className="relative w-12 h-6 rounded-full bg-purple-500 opacity-50 cursor-not-allowed"
            >
              <motion.div
                animate={{ x: 24 }}
                className="absolute top-1 w-4 h-4 bg-white rounded-full"
              />
            </button>
          </div>
        </div>
      </motion.div>

      {/* Notifications */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-gray-800/30 border border-gray-700/50 rounded-2xl overflow-hidden"
      >
        <div className="px-4 sm:px-6 py-4 border-b border-gray-700/50 flex items-center gap-3">
          <Bell className="w-5 h-5 text-purple-400" />
          <h3 className="font-medium text-white">Notifications</h3>
        </div>
        <div className="p-4 space-y-1">
          {/* Main Notification Toggle */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between p-3 rounded-xl hover:bg-gray-800/50 transition-colors gap-3">
            <div className="flex items-center gap-3">
              <BellRing className="w-5 h-5 text-yellow-400" />
              <div>
                <p className="text-white font-medium">Enable Notifications</p>
                <p className="text-sm text-gray-500">
                  {notificationPermission === 'denied' 
                    ? 'Blocked in browser settings' 
                    : 'Get daily reminders and alerts'}
                </p>
              </div>
            </div>
            <button
              onClick={handleNotificationToggle}
              disabled={notificationPermission === 'denied'}
              className={`relative w-12 h-6 rounded-full transition-colors flex-shrink-0 ${
                notificationSettings.enabled ? 'bg-purple-500' : 'bg-gray-600'
              } ${notificationPermission === 'denied' ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
            >
              <motion.div
                animate={{ x: notificationSettings.enabled ? 24 : 2 }}
                className="absolute top-1 w-4 h-4 bg-white rounded-full"
              />
            </button>
          </div>

          {/* Reminder Time */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between p-3 rounded-xl hover:bg-gray-800/50 transition-colors gap-3">
            <div className="flex items-center gap-3">
              <Clock className="w-5 h-5 text-blue-400" />
              <div>
                <p className="text-white font-medium">Daily Reminder Time</p>
                <p className="text-sm text-gray-500">When to send daily reminder</p>
              </div>
            </div>
            <input
              type="time"
              value={notificationSettings.dailyReminderTime}
              onChange={(e) => handleTimeChange(e.target.value)}
              disabled={!notificationSettings.enabled}
              className={`px-3 py-2 bg-gray-700/50 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-purple-500 ${
                !notificationSettings.enabled ? 'opacity-50 cursor-not-allowed' : ''
              }`}
            />
          </div>

          {/* Task Reminders */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between p-3 rounded-xl hover:bg-gray-800/50 transition-colors gap-3">
            <div className="flex items-center gap-3">
              <Smartphone className="w-5 h-5 text-green-400" />
              <div>
                <p className="text-white font-medium">Task Reminders</p>
                <p className="text-sm text-gray-500">Notify about pending tasks</p>
              </div>
            </div>
            <button
              onClick={() => handleSettingToggle('taskReminders')}
              disabled={!notificationSettings.enabled}
              className={`relative w-12 h-6 rounded-full transition-colors flex-shrink-0 ${
                notificationSettings.taskReminders && notificationSettings.enabled ? 'bg-purple-500' : 'bg-gray-600'
              } ${!notificationSettings.enabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
            >
              <motion.div
                animate={{ x: notificationSettings.taskReminders && notificationSettings.enabled ? 24 : 2 }}
                className="absolute top-1 w-4 h-4 bg-white rounded-full"
              />
            </button>
          </div>

          {/* Streak Alerts */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between p-3 rounded-xl hover:bg-gray-800/50 transition-colors gap-3">
            <div className="flex items-center gap-3">
              <span className="text-xl">🔥</span>
              <div>
                <p className="text-white font-medium">Streak Alerts</p>
                <p className="text-sm text-gray-500">Celebrate streak milestones</p>
              </div>
            </div>
            <button
              onClick={() => handleSettingToggle('streakAlerts')}
              disabled={!notificationSettings.enabled}
              className={`relative w-12 h-6 rounded-full transition-colors flex-shrink-0 ${
                notificationSettings.streakAlerts && notificationSettings.enabled ? 'bg-purple-500' : 'bg-gray-600'
              } ${!notificationSettings.enabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
            >
              <motion.div
                animate={{ x: notificationSettings.streakAlerts && notificationSettings.enabled ? 24 : 2 }}
                className="absolute top-1 w-4 h-4 bg-white rounded-full"
              />
            </button>
          </div>

          {/* Sound */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between p-3 rounded-xl hover:bg-gray-800/50 transition-colors gap-3">
            <div className="flex items-center gap-3">
              {notificationSettings.soundEnabled ? (
                <Volume2 className="w-5 h-5 text-purple-400" />
              ) : (
                <VolumeX className="w-5 h-5 text-gray-400" />
              )}
              <div>
                <p className="text-white font-medium">Sound Effects</p>
                <p className="text-sm text-gray-500">Play sound with notifications</p>
              </div>
            </div>
            <button
              onClick={() => handleSettingToggle('soundEnabled')}
              disabled={!notificationSettings.enabled}
              className={`relative w-12 h-6 rounded-full transition-colors flex-shrink-0 ${
                notificationSettings.soundEnabled && notificationSettings.enabled ? 'bg-purple-500' : 'bg-gray-600'
              } ${!notificationSettings.enabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
            >
              <motion.div
                animate={{ x: notificationSettings.soundEnabled && notificationSettings.enabled ? 24 : 2 }}
                className="absolute top-1 w-4 h-4 bg-white rounded-full"
              />
            </button>
          </div>
        </div>
      </motion.div>

      {/* Data Management */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-gray-800/30 border border-gray-700/50 rounded-2xl overflow-hidden"
      >
        <div className="px-4 sm:px-6 py-4 border-b border-gray-700/50 flex items-center gap-3">
          <Database className="w-5 h-5 text-purple-400" />
          <h3 className="font-medium text-white">Data Management</h3>
        </div>
        <div className="p-4 space-y-3">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleExportPDF}
            className="w-full flex items-center justify-between p-4 bg-gray-800/50 rounded-xl text-left hover:bg-gray-800 transition-colors"
          >
            <div className="flex items-center gap-3">
              <FileText className="w-5 h-5 text-purple-400" />
              <div>
                <p className="text-white font-medium">Download PDF Report</p>
                <p className="text-sm text-gray-500">Export tasks and streaks as PDF</p>
              </div>
            </div>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleExportAllData}
            className="w-full flex items-center justify-between p-4 bg-gray-800/50 rounded-xl text-left hover:bg-gray-800 transition-colors"
          >
            <div className="flex items-center gap-3">
              <Download className="w-5 h-5 text-blue-400" />
              <div>
                <p className="text-white font-medium">Export JSON Backup</p>
                <p className="text-sm text-gray-500">Download all data for backup</p>
              </div>
            </div>
          </motion.button>

          <label className="w-full flex items-center justify-between p-4 bg-gray-800/50 rounded-xl cursor-pointer hover:bg-gray-800 transition-colors">
            <div className="flex items-center gap-3">
              <RefreshCw className="w-5 h-5 text-green-400" />
              <div>
                <p className="text-white font-medium">Import Data</p>
                <p className="text-sm text-gray-500">Restore from a backup file</p>
              </div>
            </div>
            <input
              type="file"
              accept=".json"
              onChange={handleImportData}
              className="hidden"
            />
          </label>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleClearAllData}
            className="w-full flex items-center justify-between p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-left hover:bg-red-500/20 transition-colors"
          >
            <div className="flex items-center gap-3">
              <Trash2 className="w-5 h-5 text-red-400" />
              <div>
                <p className="text-red-400 font-medium">Clear All Data</p>
                <p className="text-sm text-gray-500">Delete all tasks and records permanently</p>
              </div>
            </div>
          </motion.button>
        </div>
      </motion.div>

      {/* Privacy Notice */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-gray-800/30 border border-gray-700/50 rounded-2xl p-4 sm:p-6"
      >
        <div className="flex items-start gap-3">
          <Shield className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="text-white font-medium mb-1">Your Data is Safe</h4>
            <p className="text-sm text-gray-400">
              All your data is stored locally in your browser. We don&apos;t collect or send any 
              information to external servers. Your tasks and records stay private on your device.
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

// Enhanced PDF export with streaks
const exportToPDFWithStreaks = (tasks: import('@/types').Task[], records: import('@/types').DailyRecord[]): void => {
  const today = new Date().toLocaleDateString('en-US', { 
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' 
  });
  
  const completedTasks = tasks.filter(t => t.completed);
  const pendingTasks = tasks.filter(t => !t.completed);
  const completionRate = tasks.length > 0 ? ((completedTasks.length / tasks.length) * 100).toFixed(1) : '0';

  // Sort tasks by streak for the streak leaderboard
  const tasksWithStreaks = [...tasks].sort((a, b) => 
    (b.streak?.currentStreak || 0) - (a.streak?.currentStreak || 0)
  ).slice(0, 10);

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>DailyTask Report</title>
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 20px; background: #fff; color: #333; }
        @media (min-width: 768px) { body { padding: 40px; } }
        .header { text-align: center; margin-bottom: 30px; padding-bottom: 20px; border-bottom: 2px solid #8b5cf6; }
        .header h1 { color: #8b5cf6; font-size: 24px; margin-bottom: 5px; }
        @media (min-width: 768px) { .header h1 { font-size: 28px; } }
        .header p { color: #666; font-size: 14px; }
        .stats { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; margin-bottom: 30px; padding: 15px; background: #f8f7ff; border-radius: 10px; }
        @media (min-width: 768px) { .stats { display: flex; justify-content: space-around; padding: 20px; } }
        .stat { text-align: center; padding: 10px; }
        .stat-value { font-size: 24px; font-weight: bold; color: #8b5cf6; }
        @media (min-width: 768px) { .stat-value { font-size: 32px; } }
        .stat-label { font-size: 11px; color: #666; text-transform: uppercase; }
        @media (min-width: 768px) { .stat-label { font-size: 12px; } }
        .section { margin-bottom: 25px; }
        .section-title { font-size: 16px; color: #333; margin-bottom: 15px; padding-bottom: 8px; border-bottom: 1px solid #eee; }
        @media (min-width: 768px) { .section-title { font-size: 18px; } }
        .task { padding: 10px 12px; margin-bottom: 8px; border-radius: 8px; display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
        @media (min-width: 768px) { .task { padding: 12px 15px; gap: 10px; flex-wrap: nowrap; } }
        .task-completed { background: #f0fdf4; border-left: 4px solid #22c55e; }
        .task-pending { background: #fef3c7; border-left: 4px solid #f59e0b; }
        .task-title { font-weight: 500; flex: 1; min-width: 60%; }
        .task-meta { font-size: 10px; color: #888; }
        @media (min-width: 768px) { .task-meta { font-size: 11px; } }
        .badge { padding: 2px 6px; border-radius: 4px; font-size: 9px; font-weight: 600; text-transform: uppercase; }
        @media (min-width: 768px) { .badge { padding: 3px 8px; font-size: 10px; } }
        .badge-high { background: #fee2e2; color: #dc2626; }
        .badge-medium { background: #fef3c7; color: #d97706; }
        .badge-low { background: #dcfce7; color: #16a34a; }
        .streak-badge { background: #fff7ed; color: #ea580c; padding: 2px 6px; border-radius: 4px; font-size: 9px; font-weight: 600; }
        @media (min-width: 768px) { .streak-badge { padding: 3px 8px; font-size: 10px; } }
        .streak-section { background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%); padding: 15px; border-radius: 10px; margin-bottom: 25px; }
        @media (min-width: 768px) { .streak-section { padding: 20px; } }
        .streak-section h3 { color: #92400e; margin-bottom: 15px; display: flex; align-items: center; gap: 8px; font-size: 16px; }
        @media (min-width: 768px) { .streak-section h3 { font-size: 18px; } }
        .streak-item { display: flex; justify-content: space-between; align-items: center; padding: 8px 0; border-bottom: 1px solid rgba(0,0,0,0.1); }
        .streak-item:last-child { border-bottom: none; }
        .streak-count { font-weight: bold; color: #ea580c; font-size: 14px; }
        @media (min-width: 768px) { .streak-count { font-size: 16px; } }
        .records { margin-top: 30px; overflow-x: auto; }
        .records table { width: 100%; border-collapse: collapse; min-width: 300px; }
        .records th, .records td { padding: 8px 10px; text-align: left; border-bottom: 1px solid #eee; font-size: 12px; }
        @media (min-width: 768px) { .records th, .records td { padding: 12px; font-size: 14px; } }
        .records th { background: #f8f7ff; color: #8b5cf6; font-weight: 600; }
        .footer { margin-top: 40px; text-align: center; font-size: 11px; color: #999; }
        @media (min-width: 768px) { .footer { font-size: 12px; } }
        @media print { body { padding: 20px; } }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>📋 DailyTask Report</h1>
        <p>${today}</p>
      </div>
      
      <div class="stats">
        <div class="stat">
          <div class="stat-value">${tasks.length}</div>
          <div class="stat-label">Total Tasks</div>
        </div>
        <div class="stat">
          <div class="stat-value">${completedTasks.length}</div>
          <div class="stat-label">Completed</div>
        </div>
        <div class="stat">
          <div class="stat-value">${pendingTasks.length}</div>
          <div class="stat-label">Pending</div>
        </div>
        <div class="stat">
          <div class="stat-value">${completionRate}%</div>
          <div class="stat-label">Completion Rate</div>
        </div>
      </div>

      ${tasksWithStreaks.some(t => (t.streak?.currentStreak || 0) > 0) ? `
        <div class="streak-section">
          <h3>🔥 Top Streaks</h3>
          ${tasksWithStreaks
            .filter(t => (t.streak?.currentStreak || 0) > 0)
            .map(task => `
              <div class="streak-item">
                <span>${task.title}</span>
                <span class="streak-count">${task.streak?.currentStreak || 0} days</span>
              </div>
            `).join('')}
        </div>
      ` : ''}

      ${completedTasks.length > 0 ? `
        <div class="section">
          <h2 class="section-title">✅ Completed Tasks (${completedTasks.length})</h2>
          ${completedTasks.map(task => `
            <div class="task task-completed">
              <span class="task-title">${task.title}</span>
              ${(task.streak?.currentStreak || 0) > 0 ? `<span class="streak-badge">🔥 ${task.streak?.currentStreak} day streak</span>` : ''}
              <span class="badge badge-${task.priority}">${task.priority}</span>
              <span class="task-meta">${task.category}</span>
            </div>
          `).join('')}
        </div>
      ` : ''}

      ${pendingTasks.length > 0 ? `
        <div class="section">
          <h2 class="section-title">⏳ Pending Tasks (${pendingTasks.length})</h2>
          ${pendingTasks.map(task => `
            <div class="task task-pending">
              <span class="task-title">${task.title}</span>
              ${(task.streak?.longestStreak || 0) > 0 ? `<span class="streak-badge">Best: ${task.streak?.longestStreak} days</span>` : ''}
              <span class="badge badge-${task.priority}">${task.priority}</span>
              <span class="task-meta">${task.category}</span>
            </div>
          `).join('')}
        </div>
      ` : ''}

      ${records.length > 0 ? `
        <div class="section records">
          <h2 class="section-title">📊 Historical Records (Last ${Math.min(records.length, 10)} days)</h2>
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Total</th>
                <th>Completed</th>
                <th>Rate</th>
              </tr>
            </thead>
            <tbody>
              ${records.slice(-10).reverse().map(r => `
                <tr>
                  <td>${r.date}</td>
                  <td>${r.totalCount}</td>
                  <td>${r.completedCount}</td>
                  <td>${r.completionRate.toFixed(1)}%</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      ` : ''}

      <div class="footer">
        <p>Generated by DailyTask App • ${today}</p>
      </div>
    </body>
    </html>
  `;

  const printWindow = window.open('', '_blank');
  if (printWindow) {
    printWindow.document.write(htmlContent);
    printWindow.document.close();
    setTimeout(() => {
      printWindow.print();
    }, 250);
  }
};

export default Settings;
