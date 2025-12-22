'use client';

import { useTask } from '@/context/TaskContext';
import { useTheme } from '@/context/ThemeContext';
import { Task } from '@/types';
import { motion } from 'framer-motion';
import { Flame, Sparkles, TrendingUp, Trophy, Zap } from 'lucide-react';
import React from 'react';

interface StreakDisplayProps {
  compact?: boolean;
}

const StreakDisplay: React.FC<StreakDisplayProps> = ({ compact = false }) => {
  const { overallStreak, tasks } = useTask();
  const { theme } = useTheme();

  // Find task with highest current streak
  const topStreakTask = tasks.reduce<Task | null>((top, task) => {
    if (!top) return task;
    return (task.streak?.currentStreak || 0) > (top.streak?.currentStreak || 0) ? task : top;
  }, null);

  // Count tasks with active streaks
  const activeStreaks = tasks.filter(t => (t.streak?.currentStreak || 0) > 0).length;

  // Get streak emoji based on count
  const getStreakEmoji = (count: number) => {
    if (count >= 100) return '💎';
    if (count >= 50) return '🔥';
    if (count >= 30) return '⚡';
    if (count >= 14) return '🌟';
    if (count >= 7) return '✨';
    if (count >= 3) return '🔥';
    return '🔥';
  };

  if (compact) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-orange-500/20 to-yellow-500/20 border border-orange-500/30 rounded-xl"
      >
        <Flame className="w-5 h-5 text-orange-400" />
        <span className="font-bold text-orange-400">{overallStreak.currentDayStreak}</span>
        <span className="text-gray-400 text-sm hidden sm:inline">day streak</span>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`relative overflow-hidden rounded-2xl p-4 sm:p-6 ${
        theme === 'dark'
          ? 'bg-gradient-to-br from-orange-900/40 via-red-900/30 to-yellow-900/40 border border-orange-500/30'
          : 'bg-gradient-to-br from-orange-100 via-red-50 to-yellow-100 border border-orange-300'
      }`}
    >
      {/* Animated Background Effects */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          animate={{ 
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.5, 0.3]
          }}
          transition={{ duration: 3, repeat: Infinity }}
          className="absolute -top-10 -right-10 w-40 h-40 bg-orange-500/20 rounded-full blur-3xl"
        />
        <motion.div
          animate={{ 
            scale: [1, 1.3, 1],
            opacity: [0.2, 0.4, 0.2]
          }}
          transition={{ duration: 4, repeat: Infinity, delay: 1 }}
          className="absolute -bottom-10 -left-10 w-40 h-40 bg-yellow-500/20 rounded-full blur-3xl"
        />
      </div>

      <div className="relative z-10">
        {/* Main Streak Display - Snapchat Style */}
        <div className="flex flex-col items-center justify-center mb-6">
          <motion.div
            animate={{ 
              scale: [1, 1.1, 1],
              rotate: [0, 5, -5, 0]
            }}
            transition={{ 
              duration: 1.5, 
              repeat: Infinity,
              repeatType: 'reverse'
            }}
            className="relative"
          >
            <div className={`w-24 h-24 sm:w-32 sm:h-32 rounded-full flex items-center justify-center ${
              theme === 'dark'
                ? 'bg-gradient-to-br from-orange-500 via-red-500 to-yellow-500'
                : 'bg-gradient-to-br from-orange-400 via-red-400 to-yellow-400'
            } shadow-lg shadow-orange-500/50`}>
              <Flame className="w-12 h-12 sm:w-16 sm:h-16 text-white" />
            </div>
            {/* Sparkle effects */}
            <motion.div
              animate={{ scale: [0, 1, 0], opacity: [0, 1, 0] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: 0 }}
              className="absolute -top-2 -right-2"
            >
              <Sparkles className="w-6 h-6 text-yellow-400" />
            </motion.div>
            <motion.div
              animate={{ scale: [0, 1, 0], opacity: [0, 1, 0] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: 0.5 }}
              className="absolute -bottom-1 -left-2"
            >
              <Sparkles className="w-5 h-5 text-orange-400" />
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', delay: 0.2 }}
            className="text-center mt-4"
          >
            <div className="flex items-center justify-center gap-2">
              <span className="text-4xl sm:text-6xl lg:text-7xl font-black bg-gradient-to-r from-orange-400 via-red-400 to-yellow-400 bg-clip-text text-transparent">
                {overallStreak.currentDayStreak}
              </span>
              <span className="text-3xl sm:text-4xl">{getStreakEmoji(overallStreak.currentDayStreak)}</span>
            </div>
            <p className={`text-sm sm:text-base font-semibold mt-1 ${theme === 'dark' ? 'text-orange-300' : 'text-orange-600'}`}>
              {overallStreak.currentDayStreak === 1 ? 'Day Streak' : 'Days Streak'}
            </p>
          </motion.div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-3 gap-2 sm:gap-4">
          {/* Longest Streak */}
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className={`rounded-xl p-3 sm:p-4 text-center ${
              theme === 'dark' ? 'bg-gray-800/60 border border-gray-700/50' : 'bg-white/60 border border-gray-200'
            }`}
          >
            <Trophy className={`w-5 h-5 sm:w-6 sm:h-6 mx-auto mb-1 ${theme === 'dark' ? 'text-yellow-400' : 'text-yellow-500'}`} />
            <p className={`text-xl sm:text-2xl font-bold ${theme === 'dark' ? 'text-yellow-400' : 'text-yellow-600'}`}>
              {overallStreak.longestDayStreak}
            </p>
            <p className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>Best</p>
          </motion.div>

          {/* Active Streaks */}
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className={`rounded-xl p-3 sm:p-4 text-center ${
              theme === 'dark' ? 'bg-gray-800/60 border border-gray-700/50' : 'bg-white/60 border border-gray-200'
            }`}
          >
            <TrendingUp className={`w-5 h-5 sm:w-6 sm:h-6 mx-auto mb-1 ${theme === 'dark' ? 'text-green-400' : 'text-green-500'}`} />
            <p className={`text-xl sm:text-2xl font-bold ${theme === 'dark' ? 'text-green-400' : 'text-green-600'}`}>
              {activeStreaks}
            </p>
            <p className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>Active</p>
          </motion.div>

          {/* Top Streak Task */}
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className={`rounded-xl p-3 sm:p-4 text-center ${
              theme === 'dark' ? 'bg-gray-800/60 border border-gray-700/50' : 'bg-white/60 border border-gray-200'
            }`}
          >
            <Zap className={`w-5 h-5 sm:w-6 sm:h-6 mx-auto mb-1 ${theme === 'dark' ? 'text-purple-400' : 'text-purple-500'}`} />
            <p className={`text-xl sm:text-2xl font-bold ${theme === 'dark' ? 'text-purple-400' : 'text-purple-600'}`}>
              {topStreakTask?.streak?.currentStreak || 0}
            </p>
            <p className={`text-xs truncate ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
              Top Task
            </p>
          </motion.div>
        </div>

        {/* Motivational Message */}
        {overallStreak.currentDayStreak > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className={`mt-4 p-3 rounded-xl text-center ${
              theme === 'dark' ? 'bg-orange-500/20 border border-orange-500/30' : 'bg-orange-100 border border-orange-200'
            }`}
          >
            <p className={`text-sm font-medium ${theme === 'dark' ? 'text-orange-300' : 'text-orange-700'}`}>
              {overallStreak.currentDayStreak >= 100 
                ? "💎 LEGENDARY! 100+ day streak! You're absolutely incredible!"
                : overallStreak.currentDayStreak >= 50
                ? "🏆 AMAZING! 50+ day streak! You're on fire!"
                : overallStreak.currentDayStreak >= 30 
                ? "🔥 UNSTOPPABLE! A month-long streak! Keep dominating!"
                : overallStreak.currentDayStreak >= 14
                ? "⚡ INCREDIBLE! Two weeks strong! You're building greatness!"
                : overallStreak.currentDayStreak >= 7
                ? "✨ FANTASTIC! A week-long streak! Keep pushing forward!"
                : overallStreak.currentDayStreak >= 3
                ? "🌟 GREAT START! 3+ days and counting. You're building a habit!"
                : "💪 LET'S GO! Day 1 starts now. Keep the momentum!"}
            </p>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};

// Individual Task Streak Badge Component - Snapchat Style
export const TaskStreakBadge: React.FC<{ task: Task }> = ({ task }) => {
  const streak = task.streak?.currentStreak || 0;
  const longestStreak = task.streak?.longestStreak || 0;

  if (streak === 0 && longestStreak === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex items-center gap-1"
    >
      {streak > 0 && (
        <div className="flex items-center gap-1 px-2 py-0.5 bg-orange-500/20 text-orange-400 rounded-full text-xs font-medium">
          <Flame className="w-3 h-3" />
          <span>{streak}</span>
        </div>
      )}
      {longestStreak > streak && longestStreak > 0 && (
        <div className="flex items-center gap-1 px-2 py-0.5 bg-yellow-500/20 text-yellow-400 rounded-full text-xs font-medium">
          <Trophy className="w-3 h-3" />
          <span>{longestStreak}</span>
        </div>
      )}
    </motion.div>
  );
};

export default StreakDisplay;
