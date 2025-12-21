'use client';

import { useTask } from '@/context/TaskContext';
import { ViewMode } from '@/types';
import { AnimatePresence, motion } from 'framer-motion';
import { BarChart3, ListTodo, Settings as SettingsIcon, Sparkles, X } from 'lucide-react';
import React from 'react';

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
  currentView: ViewMode;
  onViewChange: (view: ViewMode) => void;
}

const MobileMenu: React.FC<MobileMenuProps> = ({ 
  isOpen, 
  onClose, 
  currentView, 
  onViewChange 
}) => {
  const { tasks } = useTask();
  const completedToday = tasks.filter(t => t.completed).length;
  const totalTasks = tasks.length;
  const progress = totalTasks > 0 ? (completedToday / totalTasks) * 100 : 0;

  const navItems = [
    { id: 'tasks' as ViewMode, icon: ListTodo, label: 'Tasks' },
    { id: 'analytics' as ViewMode, icon: BarChart3, label: 'Analytics' },
    { id: 'settings' as ViewMode, icon: SettingsIcon, label: 'Settings' },
  ];

  const handleNavClick = (view: ViewMode) => {
    onViewChange(view);
    onClose();
  };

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
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
          />

          {/* Menu */}
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 25 }}
            className="fixed left-0 top-0 bottom-0 w-72 bg-gray-900 border-r border-gray-800 z-50 lg:hidden flex flex-col"
          >
            {/* Header */}
            <div className="p-6 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl">
                  <Sparkles className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-white">DailyTask</h1>
                  <p className="text-xs text-gray-500">Stay productive</p>
                </div>
              </div>
              
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={onClose}
                className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800"
              >
                <X className="w-5 h-5" />
              </motion.button>
            </div>

            {/* Progress Card */}
            <div className="px-4 mb-6">
              <div className="bg-gradient-to-br from-purple-600/20 to-pink-600/20 border border-purple-500/30 rounded-xl p-4">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm text-gray-300">Today&apos;s Progress</span>
                </div>
                
                <div className="flex items-end justify-between mb-2">
                  <span className="text-2xl font-bold text-white">{progress.toFixed(0)}%</span>
                  <span className="text-sm text-gray-400">{completedToday}/{totalTasks}</span>
                </div>
                
                <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full"
                  />
                </div>
              </div>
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
                        onClick={() => handleNavClick(item.id)}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                          isActive
                            ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30'
                            : 'text-gray-400 hover:text-white hover:bg-gray-800/50'
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                        <span className="font-medium">{item.label}</span>
                      </button>
                    </motion.li>
                  );
                })}
              </ul>
            </nav>

            {/* Footer */}
            <div className="p-4 border-t border-gray-800">
              <p className="text-gray-500 text-sm text-center">© 2024 DailyTask</p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default MobileMenu;
