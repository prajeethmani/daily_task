'use client';

import { useTask } from '@/context/TaskContext';
import { useTheme } from '@/context/ThemeContext';
import { ViewMode } from '@/types';
import { motion } from 'framer-motion';
import {
  BarChart3,
  ListTodo,
  Moon,
  Settings,
  Sparkles,
  Sun,
  Target
} from 'lucide-react';
import React from 'react';

interface SidebarProps {
  currentView: ViewMode;
  onViewChange: (view: ViewMode) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, onViewChange }) => {
  const { tasks } = useTask();
  const { theme, toggleTheme } = useTheme();
  const completedToday = tasks.filter(t => t.completed).length;
  const totalTasks = tasks.length;
  const progress = totalTasks > 0 ? (completedToday / totalTasks) * 100 : 0;

  const navItems = [
    { id: 'tasks' as ViewMode, icon: ListTodo, label: 'Tasks' },
    { id: 'analytics' as ViewMode, icon: BarChart3, label: 'Analytics' },
    { id: 'settings' as ViewMode, icon: Settings, label: 'Settings' },
  ];

  return (
    <aside className={`hidden lg:flex flex-col w-72 border-r h-screen sticky top-0 ${
      theme === 'dark' ? 'bg-gray-900/50 border-gray-800' : 'bg-white border-gray-200'
    }`}>
      {/* Logo */}
      <div className="p-6">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3"
        >
          <div className="p-2 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className={`text-xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>DailyTask</h1>
            <p className={`text-xs ${theme === 'dark' ? 'text-gray-500' : 'text-gray-500'}`}>Stay productive</p>
          </div>
        </motion.div>
      </div>

      {/* Progress Card */}
      <div className="px-4 mb-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className={`bg-gradient-to-br rounded-xl p-4 ${
            theme === 'dark' 
              ? 'from-purple-600/20 to-pink-600/20 border border-purple-500/30' 
              : 'from-purple-100 to-pink-100 border border-purple-200'
          }`}
        >
          <div className="flex items-center justify-between mb-3">
            <span className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>Today&apos;s Progress</span>
            <Target className="w-4 h-4 text-purple-400" />
          </div>
          
          <div className="flex items-end justify-between mb-2">
            <span className={`text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>{progress.toFixed(0)}%</span>
            <span className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>{completedToday}/{totalTasks}</span>
          </div>
          
          <div className={`h-2 rounded-full overflow-hidden ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-200'}`}>
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
              className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full"
            />
          </div>
        </motion.div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4">
        <p className={`text-xs uppercase tracking-wider mb-3 px-3 ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`}>Menu</p>
        <ul className="space-y-1">
          {navItems.map((item, index) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            
            return (
              <motion.li
                key={item.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <button
                  onClick={() => onViewChange(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                    isActive
                      ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30'
                      : theme === 'dark'
                      ? 'text-gray-400 hover:text-white hover:bg-gray-800/50'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="font-medium">{item.label}</span>
                  {isActive && (
                    <motion.div
                      layoutId="activeIndicator"
                      className="ml-auto w-1.5 h-1.5 bg-purple-400 rounded-full"
                    />
                  )}
                </button>
              </motion.li>
            );
          })}
        </ul>
      </nav>

      {/* Footer with Theme Toggle */}
      <div className={`p-4 border-t ${theme === 'dark' ? 'border-gray-800' : 'border-gray-200'}`}>
        <div className={`flex items-center justify-between text-sm ${theme === 'dark' ? 'text-gray-500' : 'text-gray-500'}`}>
          <span>© 2024 DailyTask</span>
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={toggleTheme}
            className={`p-2 rounded-lg transition-colors ${
              theme === 'dark' ? 'hover:bg-gray-800 text-yellow-400' : 'hover:bg-gray-100 text-gray-600'
            }`}
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          >
            {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </motion.button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
