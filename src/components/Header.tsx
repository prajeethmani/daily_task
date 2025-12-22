'use client';

import { useAuth } from '@/context/AuthContext';
import { useTask } from '@/context/TaskContext';
import { useTheme } from '@/context/ThemeContext';
import { ViewMode } from '@/types';
import { motion } from 'framer-motion';
import {
  BarChart3,
  Bell,
  Flame,
  ListTodo,
  Menu,
  Search,
  Settings
} from 'lucide-react';
import React from 'react';
import UserMenu from './UserMenu';

interface HeaderProps {
  currentView: ViewMode;
  onViewChange: (view: ViewMode) => void;
  onMenuClick: () => void;
  onLoginClick: () => void;
  onSettingsClick: () => void;
  onAdminClick: () => void;
  onSearchClick: () => void;
  onNotificationClick: () => void;
}

const Header: React.FC<HeaderProps> = ({ currentView, onViewChange, onMenuClick, onLoginClick, onSettingsClick, onAdminClick, onSearchClick, onNotificationClick }) => {
  const { user, isAuthenticated } = useAuth();
  const { overallStreak } = useTask();
  const { theme } = useTheme();
  
  const getTitle = () => {
    switch (currentView) {
      case 'tasks':
        return 'My Tasks';
      case 'analytics':
        return 'Analytics';
      case 'settings':
        return 'Settings';
      default:
        return 'My Tasks';
    }
  };

  const getSubtitle = () => {
    const today = new Date().toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'short',
      day: 'numeric'
    });
    return today;
  };

  const navItems = [
    { id: 'tasks' as ViewMode, icon: ListTodo },
    { id: 'analytics' as ViewMode, icon: BarChart3 },
    { id: 'settings' as ViewMode, icon: Settings },
  ];

  const getUserInitial = () => {
    if (isAuthenticated && user?.name) {
      return user.name.charAt(0).toUpperCase();
    }
    return 'G';
  };

  return (
    <header className={`sticky top-0 z-30 backdrop-blur-xl border-b ${
      theme === 'dark' ? 'bg-gray-950/80 border-gray-800' : 'bg-white/80 border-gray-200'
    }`}>
      <div className="flex items-center justify-between px-3 sm:px-4 lg:px-8 py-3 sm:py-4">
        {/* Left Section */}
        <div className="flex items-center gap-2 sm:gap-4">
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={onMenuClick}
            className={`lg:hidden p-2 rounded-lg transition-colors ${
              theme === 'dark' ? 'text-gray-400 hover:text-white hover:bg-gray-800' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
            }`}
          >
            <Menu className="w-5 h-5 sm:w-6 sm:h-6" />
          </motion.button>
          
          <div className="min-w-0">
            <motion.h1
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`text-lg sm:text-xl lg:text-2xl font-bold truncate ${
                theme === 'dark' ? 'text-white' : 'text-gray-900'
              }`}
            >
              {getTitle()}
            </motion.h1>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.1 }}
              className={`text-xs sm:text-sm truncate ${theme === 'dark' ? 'text-gray-500' : 'text-gray-500'}`}
            >
              {getSubtitle()}
            </motion.p>
          </div>
        </div>

        {/* Center - Mobile Navigation */}
        <div className={`flex lg:hidden items-center gap-1 rounded-xl p-1 ${
          theme === 'dark' ? 'bg-gray-800/50' : 'bg-gray-100'
        }`}>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            
            return (
              <motion.button
                key={item.id}
                whileTap={{ scale: 0.95 }}
                onClick={() => onViewChange(item.id)}
                className={`p-1.5 sm:p-2 rounded-lg transition-all ${
                  isActive
                    ? 'bg-purple-500 text-white'
                    : theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                }`}
              >
                <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
              </motion.button>
            );
          })}
        </div>

        {/* Right Section */}
        <div className="flex items-center gap-1 sm:gap-2">
          {/* Streak Badge - Compact */}
          {overallStreak.currentDayStreak > 0 && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="hidden sm:flex items-center gap-1 px-2 py-1 bg-orange-500/20 border border-orange-500/30 rounded-lg"
            >
              <Flame className="w-4 h-4 text-orange-400" />
              <span className="text-sm font-medium text-orange-400">{overallStreak.currentDayStreak}</span>
            </motion.div>
          )}
          
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={onSearchClick}
            className={`hidden sm:flex p-2 rounded-lg transition-colors ${
              theme === 'dark' ? 'text-gray-400 hover:text-white hover:bg-gray-800' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
            }`}
          >
            <Search className="w-5 h-5" />
          </motion.button>
          
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={onNotificationClick}
            className={`relative p-2 rounded-lg transition-colors ${
              theme === 'dark' ? 'text-gray-400 hover:text-white hover:bg-gray-800' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
            }`}
          >
            <Bell className="w-4 h-4 sm:w-5 sm:h-5" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-purple-500 rounded-full" />
          </motion.button>
          
          {/* User Menu */}
          <UserMenu 
            onLoginClick={onLoginClick}
            onSettingsClick={onSettingsClick}
            onAdminClick={onAdminClick}
          />
        </div>
      </div>
    </header>
  );
};

export default Header;
