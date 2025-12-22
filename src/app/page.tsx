'use client';

import AdminPanel from '@/components/AdminPanel';
import Analytics from '@/components/Analytics';
import Header from '@/components/Header';
import LiveClock from '@/components/LiveClock';
import Login from '@/components/Login';
import MobileMenu from '@/components/MobileMenu';
import NotificationPanel from '@/components/NotificationPanel';
import QuoteCard from '@/components/QuoteCard';
import SearchModal from '@/components/SearchModal';
import Settings from '@/components/Settings';
import Sidebar from '@/components/Sidebar';
import StreakDisplay from '@/components/StreakDisplay';
import TaskList from '@/components/TaskList';
import { useAuth } from '@/context/AuthContext';
import { useTask } from '@/context/TaskContext';
import { useTheme } from '@/context/ThemeContext';
import { ViewMode } from '@/types';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function Home() {
  const { isAuthenticated, user, isLoading: authLoading } = useAuth();
  const { setUserId } = useTask();
  const { theme } = useTheme();
  const [currentView, setCurrentView] = useState<ViewMode>('tasks');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [isGuestMode, setIsGuestMode] = useState(false);
  const [showAdminPanel, setShowAdminPanel] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showSearch, setShowSearch] = useState(false);

  // Check if current user is admin
  const isAdmin = user?.email === 'admin@dailytask.com';

  // Check for existing guest mode on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const guestMode = localStorage.getItem('dailytask_guest_mode');
      if (guestMode === 'true') {
        setIsGuestMode(true);
      }
    }
  }, []);

  // Update userId when auth changes
  useEffect(() => {
    if (isAuthenticated && user) {
      setUserId(user.id);
    } else {
      setUserId(undefined);
    }
  }, [isAuthenticated, user, setUserId]);

  const handleLoginSuccess = () => {
    setShowLogin(false);
  };

  const handleGuestMode = () => {
    setIsGuestMode(true);
    localStorage.setItem('dailytask_guest_mode', 'true');
    setShowLogin(false);
  };

  const handleLoginClick = () => {
    setShowLogin(true);
  };

  const handleSettingsClick = () => {
    setCurrentView('settings');
  };

  const handleAdminClick = () => {
    if (isAdmin) {
      setShowAdminPanel(true);
    }
  };

  const handleSearchClick = () => {
    setShowSearch(true);
  };

  const handleNotificationClick = () => {
    setShowNotifications(true);
  };

  // Show loading state
  if (authLoading) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${theme === 'dark' ? 'bg-gray-950' : 'bg-gray-50'}`}>
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          className="w-12 h-12 border-4 border-purple-500/30 border-t-purple-500 rounded-full"
        />
      </div>
    );
  }

  // Show login if not authenticated and not in guest mode
  if (!isAuthenticated && !isGuestMode) {
    return (
      <Login 
        onSuccess={() => {
          handleLoginSuccess();
          handleGuestMode();
        }} 
      />
    );
  }

  const renderContent = () => {
    switch (currentView) {
      case 'tasks':
        return (
          <div className="space-y-4 sm:space-y-6">
            {/* Live Clock - Always visible at top */}
            <LiveClock />
            
            {/* Welcome Banner with User Name - Blinking Animation */}
            {isAuthenticated && user && (
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className={`relative overflow-hidden rounded-2xl p-4 sm:p-6 ${
                  theme === 'dark' 
                    ? 'bg-gradient-to-r from-purple-900/40 to-pink-900/40 border border-purple-500/20' 
                    : 'bg-gradient-to-r from-purple-100 to-pink-100 border border-purple-200'
                }`}
              >
                <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />
                {/* Animated sparkles */}
                <motion.div
                  animate={{ 
                    scale: [1, 1.2, 1],
                    opacity: [0.5, 1, 0.5]
                  }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="absolute top-4 left-4 w-20 h-20 bg-yellow-400/20 rounded-full blur-2xl"
                />
                <motion.div
                  animate={{ 
                    scale: [1, 1.3, 1],
                    opacity: [0.3, 0.8, 0.3]
                  }}
                  transition={{ duration: 2.5, repeat: Infinity, delay: 0.5 }}
                  className="absolute bottom-4 right-4 w-24 h-24 bg-pink-400/20 rounded-full blur-2xl"
                />
                <div className="relative flex flex-col items-center text-center">
                  <motion.div 
                    animate={{ 
                      opacity: [1, 0.5, 1],
                      scale: [1, 1.05, 1]
                    }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                    className="flex items-center gap-2 mb-2"
                  >
                    <motion.div
                      animate={{ rotate: [0, 15, -15, 0] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    >
                      <Sparkles className="w-5 h-5 text-yellow-400" />
                    </motion.div>
                    <span className={`text-sm font-medium ${theme === 'dark' ? 'text-purple-300' : 'text-purple-600'}`}>
                      Welcome back!
                    </span>
                    <motion.div
                      animate={{ rotate: [0, -15, 15, 0] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    >
                      <Sparkles className="w-5 h-5 text-yellow-400" />
                    </motion.div>
                  </motion.div>
                  <motion.h2 
                    animate={{ 
                      textShadow: [
                        "0 0 10px rgba(168, 85, 247, 0.5)",
                        "0 0 20px rgba(236, 72, 153, 0.8)",
                        "0 0 10px rgba(168, 85, 247, 0.5)"
                      ]
                    }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="text-2xl sm:text-3xl lg:text-4xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400 bg-clip-text text-transparent"
                  >
                    {user.name}
                  </motion.h2>
                  <motion.p 
                    animate={{ opacity: [0.6, 1, 0.6] }}
                    transition={{ duration: 3, repeat: Infinity }}
                    className={`mt-2 text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}
                  >
                    Let&apos;s make today productive! 🚀
                  </motion.p>
                </div>
              </motion.div>
            )}
            <QuoteCard />
            <StreakDisplay />
            <TaskList />
          </div>
        );
      case 'analytics':
        return <Analytics />;
      case 'settings':
        return <Settings />;
      default:
        return <TaskList />;
    }
  };

  return (
    <div className={`flex min-h-screen ${theme === 'dark' ? 'bg-gray-950' : 'bg-gray-50'}`}>
      {/* Sidebar - Desktop */}
      <Sidebar 
        currentView={currentView} 
        onViewChange={setCurrentView}
      />

      {/* Mobile Menu */}
      <MobileMenu
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
        currentView={currentView}
        onViewChange={setCurrentView}
      />

      {/* Admin Panel */}
      <AdminPanel 
        isOpen={showAdminPanel}
        onClose={() => setShowAdminPanel(false)}
      />

      {/* Notification Panel */}
      <NotificationPanel 
        isOpen={showNotifications}
        onClose={() => setShowNotifications(false)}
      />

      {/* Search Modal */}
      <SearchModal 
        isOpen={showSearch}
        onClose={() => setShowSearch(false)}
      />

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-h-screen w-full overflow-x-hidden">
        <Header 
          currentView={currentView}
          onViewChange={setCurrentView}
          onMenuClick={() => setIsMobileMenuOpen(true)}
          onLoginClick={handleLoginClick}
          onSettingsClick={handleSettingsClick}
          onAdminClick={handleAdminClick}
          onSearchClick={handleSearchClick}
          onNotificationClick={handleNotificationClick}
        />

        <motion.div
          key={currentView}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
          className="flex-1 p-3 sm:p-4 lg:p-8 max-w-full"
        >
          {renderContent()}
        </motion.div>
      </main>

      {/* Background Decorations */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10">
        <div className={`absolute top-0 left-1/4 w-64 sm:w-96 h-64 sm:h-96 rounded-full blur-3xl ${
          theme === 'dark' ? 'bg-purple-500/5' : 'bg-purple-500/10'
        }`} />
        <div className={`absolute bottom-0 right-1/4 w-64 sm:w-96 h-64 sm:h-96 rounded-full blur-3xl ${
          theme === 'dark' ? 'bg-pink-500/5' : 'bg-pink-500/10'
        }`} />
      </div>
    </div>
  );
}
