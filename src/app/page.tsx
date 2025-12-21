'use client';

import Analytics from '@/components/Analytics';
import Header from '@/components/Header';
import MobileMenu from '@/components/MobileMenu';
import QuoteCard from '@/components/QuoteCard';
import Settings from '@/components/Settings';
import Sidebar from '@/components/Sidebar';
import TaskList from '@/components/TaskList';
import { ViewMode } from '@/types';
import { motion } from 'framer-motion';
import { useState } from 'react';

export default function Home() {
  const [currentView, setCurrentView] = useState<ViewMode>('tasks');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const renderContent = () => {
    switch (currentView) {
      case 'tasks':
        return (
          <div className="space-y-6">
            <QuoteCard />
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
    <div className="flex min-h-screen bg-gray-950">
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

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-h-screen">
        <Header 
          currentView={currentView}
          onViewChange={setCurrentView}
          onMenuClick={() => setIsMobileMenuOpen(true)}
        />

        <motion.div
          key={currentView}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
          className="flex-1 p-4 lg:p-8"
        >
          {renderContent()}
        </motion.div>
      </main>

      {/* Background Decorations */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-pink-500/5 rounded-full blur-3xl" />
      </div>
    </div>
  );
}
