'use client';

import { useTask } from '@/context/TaskContext';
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
  const completedToday = tasks.filter(t => t.completed).length;
  const totalTasks = tasks.length;
  const progress = totalTasks > 0 ? (completedToday / totalTasks) * 100 : 0;

  const navItems = [
    { id: 'tasks' as ViewMode, icon: ListTodo, label: 'Tasks' },
    { id: 'analytics' as ViewMode, icon: BarChart3, label: 'Analytics' },
    { id: 'settings' as ViewMode, icon: Settings, label: 'Settings' },
  ];

  return (
    <aside className="hidden lg:flex flex-col w-72 bg-gray-900/50 border-r border-gray-800 h-screen sticky top-0">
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
            <h1 className="text-xl font-bold text-white">DailyTask</h1>
            <p className="text-xs text-gray-500">Stay productive</p>
          </div>
        </motion.div>
      </div>

      {/* Progress Card */}
      <div className="px-4 mb-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-gradient-to-br from-purple-600/20 to-pink-600/20 border border-purple-500/30 rounded-xl p-4"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-gray-300">Today&apos;s Progress</span>
            <Target className="w-4 h-4 text-purple-400" />
          </div>
          
          <div className="flex items-end justify-between mb-2">
            <span className="text-2xl font-bold text-white">{progress.toFixed(0)}%</span>
            <span className="text-sm text-gray-400">{completedToday}/{totalTasks}</span>
          </div>
          
          <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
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
        <p className="text-xs text-gray-500 uppercase tracking-wider mb-3 px-3">Menu</p>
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
                      : 'text-gray-400 hover:text-white hover:bg-gray-800/50'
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

      {/* Footer */}
      <div className="p-4 border-t border-gray-800">
        <div className="flex items-center justify-between text-gray-500 text-sm">
          <span>© 2024 DailyTask</span>
          <div className="flex items-center gap-1">
            <Moon className="w-4 h-4" />
            <span>/</span>
            <Sun className="w-4 h-4" />
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
