'use client';

import { useAuth } from '@/context/AuthContext';
import { useTask } from '@/context/TaskContext';
import { useTheme } from '@/context/ThemeContext';
import { ViewMode } from '@/types';
import { AnimatePresence, motion } from 'framer-motion';
import { BarChart3, Flame, ListTodo, LogOut, Moon, Settings as SettingsIcon, Sparkles, Sun, X } from 'lucide-react';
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
  const { tasks, overallStreak } = useTask();
  const { user, isAuthenticated, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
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

  const handleLogout = () => {
    if (confirm('Are you sure you want to logout?')) {
      logout();
      localStorage.removeItem('dailytask_guest_mode');
      window.location.reload();
    }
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
            className={`fixed left-0 top-0 bottom-0 w-72 border-r z-50 lg:hidden flex flex-col ${
              theme === 'dark' ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'
            }`}
          >
            {/* Header */}
            <div className="p-6 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl">
                  <Sparkles className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className={`text-xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>DailyTask</h1>
                  <p className="text-xs text-gray-500">Stay productive</p>
                </div>
              </div>
              
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={onClose}
                className={`p-2 rounded-lg transition-colors ${
                  theme === 'dark' ? 'text-gray-400 hover:text-white hover:bg-gray-800' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                }`}
              >
                <X className="w-5 h-5" />
              </motion.button>
            </div>

            {/* Progress Card */}
            <div className="px-4 mb-4">
              <div className={`rounded-xl p-4 ${
                theme === 'dark' 
                  ? 'bg-gradient-to-br from-purple-600/20 to-pink-600/20 border border-purple-500/30' 
                  : 'bg-gradient-to-br from-purple-100 to-pink-100 border border-purple-200'
              }`}>
                <div className="flex items-center justify-between mb-3">
                  <span className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>Today&apos;s Progress</span>
                  {overallStreak.currentDayStreak > 0 && (
                    <div className="flex items-center gap-1 px-2 py-0.5 bg-orange-500/20 rounded-full">
                      <Flame className="w-3 h-3 text-orange-400" />
                      <span className="text-xs font-medium text-orange-400">{overallStreak.currentDayStreak}</span>
                    </div>
                  )}
                </div>
                
                <div className="flex items-end justify-between mb-2">
                  <span className={`text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>{progress.toFixed(0)}%</span>
                  <span className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>{completedToday}/{totalTasks}</span>
                </div>
                
                <div className={`h-2 rounded-full overflow-hidden ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-200'}`}>
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full"
                  />
                </div>
              </div>
            </div>

            {/* User Info */}
            {isAuthenticated && user && (
              <div className="px-4 mb-4">
                <div className={`flex items-center gap-3 p-3 rounded-xl border ${
                  theme === 'dark' ? 'bg-gray-800/50 border-gray-700/50' : 'bg-gray-50 border-gray-200'
                }`}>
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                    <span className="text-white font-medium">{user.name.charAt(0).toUpperCase()}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`font-medium truncate ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>{user.name}</p>
                    <p className="text-gray-500 text-xs truncate">{user.email}</p>
                  </div>
                </div>
              </div>
            )}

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
                            : theme === 'dark' 
                            ? 'text-gray-400 hover:text-white hover:bg-gray-800/50' 
                            : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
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
            <div className={`p-4 border-t space-y-3 ${theme === 'dark' ? 'border-gray-800' : 'border-gray-200'}`}>
              {/* Theme Toggle */}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={toggleTheme}
                className={`w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl transition-colors ${
                  theme === 'dark' 
                    ? 'bg-gray-800 text-yellow-400 hover:bg-gray-700' 
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                <span className="font-medium">{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
              </motion.button>

              {(isAuthenticated || localStorage.getItem('dailytask_guest_mode') === 'true') && (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl hover:bg-red-500/20 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="font-medium">{isAuthenticated ? 'Logout' : 'Exit Guest Mode'}</span>
                </motion.button>
              )}
              <p className="text-gray-500 text-xs text-center">© 2024 DailyTask</p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default MobileMenu;
