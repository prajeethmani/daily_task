'use client';

import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { AnimatePresence, motion } from 'framer-motion';
import { LogIn, LogOut, Moon, Settings, Shield, Sun, User } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';

interface UserMenuProps {
  onLoginClick: () => void;
  onSettingsClick: () => void;
  onAdminClick?: () => void;
}

const UserMenu: React.FC<UserMenuProps> = ({ onLoginClick, onSettingsClick, onAdminClick }) => {
  const { user, isAuthenticated, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    if (confirm('Are you sure you want to logout?')) {
      logout();
      localStorage.removeItem('dailytask_guest_mode');
      window.location.reload();
    }
    setIsOpen(false);
  };

  const getUserInitial = () => {
    if (isAuthenticated && user?.name) {
      return user.name.charAt(0).toUpperCase();
    }
    return 'G';
  };

  const isGuestMode = !isAuthenticated && typeof window !== 'undefined' && localStorage.getItem('dailytask_guest_mode') === 'true';

  return (
    <div className="relative" ref={menuRef}>
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center cursor-pointer shadow-lg shadow-purple-500/30"
      >
        <span className="text-white font-bold text-sm sm:text-base">{getUserInitial()}</span>
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -10 }}
            transition={{ duration: 0.15 }}
            className={`absolute right-0 top-full mt-2 w-64 sm:w-72 rounded-2xl shadow-2xl overflow-hidden z-50 ${
              theme === 'dark' 
                ? 'bg-gray-900 border border-gray-700' 
                : 'bg-white border border-gray-200'
            }`}
          >
            {/* User Info */}
            <div className={`p-4 border-b ${theme === 'dark' ? 'border-gray-700 bg-gray-800/50' : 'border-gray-100 bg-gray-50'}`}>
              {isAuthenticated && user ? (
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                    <span className="text-white font-bold text-lg">{getUserInitial()}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`font-semibold truncate ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                      {user.name}
                    </p>
                    <p className={`text-sm truncate ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                      {user.email}
                    </p>
                  </div>
                </div>
              ) : isGuestMode ? (
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-gray-600 flex items-center justify-center">
                    <User className="w-6 h-6 text-gray-300" />
                  </div>
                  <div>
                    <p className={`font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Guest User</p>
                    <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                      Data stored locally
                    </p>
                  </div>
                </div>
              ) : (
                <div className="text-center py-2">
                  <p className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>Not logged in</p>
                </div>
              )}
            </div>

            {/* Menu Items */}
            <div className="p-2">
              {/* Theme Toggle */}
              <motion.button
                whileHover={{ x: 4 }}
                onClick={() => {
                  toggleTheme();
                }}
                className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl transition-colors ${
                  theme === 'dark' 
                    ? 'hover:bg-gray-800 text-gray-300' 
                    : 'hover:bg-gray-100 text-gray-700'
                }`}
              >
                <div className="flex items-center gap-3">
                  {theme === 'dark' ? (
                    <Moon className="w-5 h-5 text-purple-400" />
                  ) : (
                    <Sun className="w-5 h-5 text-yellow-500" />
                  )}
                  <span className="font-medium">{theme === 'dark' ? 'Dark Mode' : 'Light Mode'}</span>
                </div>
                <div className={`w-10 h-6 rounded-full relative ${theme === 'dark' ? 'bg-purple-500' : 'bg-gray-300'}`}>
                  <motion.div
                    animate={{ x: theme === 'dark' ? 18 : 2 }}
                    className="absolute top-1 w-4 h-4 bg-white rounded-full"
                  />
                </div>
              </motion.button>

              {/* Settings */}
              <motion.button
                whileHover={{ x: 4 }}
                onClick={() => {
                  onSettingsClick();
                  setIsOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${
                  theme === 'dark' 
                    ? 'hover:bg-gray-800 text-gray-300' 
                    : 'hover:bg-gray-100 text-gray-700'
                }`}
              >
                <Settings className="w-5 h-5 text-blue-400" />
                <span className="font-medium">Settings</span>
              </motion.button>

              {/* Admin Panel - Only for admin */}
              {isAuthenticated && user?.email === 'admin@dailytask.com' && (
                <motion.button
                  whileHover={{ x: 4 }}
                  onClick={() => {
                    onAdminClick?.();
                    setIsOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${
                    theme === 'dark' 
                      ? 'hover:bg-gray-800 text-gray-300' 
                      : 'hover:bg-gray-100 text-gray-700'
                  }`}
                >
                  <Shield className="w-5 h-5 text-red-400" />
                  <span className="font-medium">Admin Panel</span>
                </motion.button>
              )}

              <div className={`my-2 border-t ${theme === 'dark' ? 'border-gray-700' : 'border-gray-200'}`} />

              {/* Login/Logout */}
              {isAuthenticated || isGuestMode ? (
                <motion.button
                  whileHover={{ x: 4 }}
                  onClick={handleLogout}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors text-red-400 ${
                    theme === 'dark' ? 'hover:bg-red-500/10' : 'hover:bg-red-50'
                  }`}
                >
                  <LogOut className="w-5 h-5" />
                  <span className="font-medium">{isAuthenticated ? 'Logout' : 'Exit Guest Mode'}</span>
                </motion.button>
              ) : (
                <motion.button
                  whileHover={{ x: 4 }}
                  onClick={() => {
                    onLoginClick();
                    setIsOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${
                    theme === 'dark' 
                      ? 'hover:bg-purple-500/10 text-purple-400' 
                      : 'hover:bg-purple-50 text-purple-600'
                  }`}
                >
                  <LogIn className="w-5 h-5" />
                  <span className="font-medium">Login / Register</span>
                </motion.button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default UserMenu;
