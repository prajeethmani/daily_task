'use client';

import { ViewMode } from '@/types';
import { motion } from 'framer-motion';
import {
    BarChart3,
    Bell,
    ListTodo,
    Menu,
    Search,
    Settings
} from 'lucide-react';
import React from 'react';

interface HeaderProps {
  currentView: ViewMode;
  onViewChange: (view: ViewMode) => void;
  onMenuClick: () => void;
}

const Header: React.FC<HeaderProps> = ({ currentView, onViewChange, onMenuClick }) => {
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
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
    return today;
  };

  const navItems = [
    { id: 'tasks' as ViewMode, icon: ListTodo },
    { id: 'analytics' as ViewMode, icon: BarChart3 },
    { id: 'settings' as ViewMode, icon: Settings },
  ];

  return (
    <header className="sticky top-0 z-30 bg-gray-950/80 backdrop-blur-xl border-b border-gray-800">
      <div className="flex items-center justify-between px-4 lg:px-8 py-4">
        {/* Left Section */}
        <div className="flex items-center gap-4">
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={onMenuClick}
            className="lg:hidden p-2 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
          >
            <Menu className="w-6 h-6" />
          </motion.button>
          
          <div>
            <motion.h1
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-xl lg:text-2xl font-bold text-white"
            >
              {getTitle()}
            </motion.h1>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.1 }}
              className="text-sm text-gray-500"
            >
              {getSubtitle()}
            </motion.p>
          </div>
        </div>

        {/* Center - Mobile Navigation */}
        <div className="flex lg:hidden items-center gap-1 bg-gray-800/50 rounded-xl p-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            
            return (
              <motion.button
                key={item.id}
                whileTap={{ scale: 0.95 }}
                onClick={() => onViewChange(item.id)}
                className={`p-2 rounded-lg transition-all ${
                  isActive
                    ? 'bg-purple-500 text-white'
                    : 'text-gray-400'
                }`}
              >
                <Icon className="w-5 h-5" />
              </motion.button>
            );
          })}
        </div>

        {/* Right Section */}
        <div className="flex items-center gap-2">
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            className="hidden sm:flex p-2 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
          >
            <Search className="w-5 h-5" />
          </motion.button>
          
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            className="relative p-2 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
          >
            <Bell className="w-5 h-5" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-purple-500 rounded-full" />
          </motion.button>
          
          <motion.div
            whileHover={{ scale: 1.05 }}
            className="w-9 h-9 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center cursor-pointer"
          >
            <span className="text-white font-medium text-sm">U</span>
          </motion.div>
        </div>
      </div>
    </header>
  );
};

export default Header;
