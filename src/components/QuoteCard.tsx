'use client';

import { useTask } from '@/context/TaskContext';
import { useTheme } from '@/context/ThemeContext';
import { motion } from 'framer-motion';
import { RefreshCw, Sparkles } from 'lucide-react';
import React, { useEffect } from 'react';

const QuoteCard: React.FC = () => {
  const { quote, refreshQuote } = useTask();
  const { theme } = useTheme();

  // Auto refresh quote every 20 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      refreshQuote();
    }, 20000); // 20 seconds

    return () => clearInterval(interval);
  }, [refreshQuote]);

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-purple-600 via-pink-500 to-orange-400 p-1"
    >
      <div className={`relative backdrop-blur-sm rounded-xl p-6 ${theme === 'dark' ? 'bg-gray-900/90' : 'bg-white/90'}`}>
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
          <motion.div
            animate={{
              x: [0, 100, 0],
              y: [0, -50, 0],
            }}
            transition={{
              duration: 10,
              repeat: Infinity,
              ease: "linear"
            }}
            className="absolute -top-10 -left-10 w-40 h-40 bg-purple-500/20 rounded-full blur-3xl"
          />
          <motion.div
            animate={{
              x: [0, -100, 0],
              y: [0, 50, 0],
            }}
            transition={{
              duration: 12,
              repeat: Infinity,
              ease: "linear"
            }}
            className="absolute -bottom-10 -right-10 w-40 h-40 bg-orange-500/20 rounded-full blur-3xl"
          />
        </div>

        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="w-5 h-5 text-yellow-400" />
            <span className="text-sm font-medium text-yellow-400">Daily Motivation</span>
          </div>
          
          <motion.blockquote
            key={quote.text}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className={`text-xl md:text-2xl font-medium mb-4 leading-relaxed ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}
          >
            &ldquo;{quote.text}&rdquo;
          </motion.blockquote>
          
          <div className="flex items-center justify-between">
            <motion.p
              key={quote.author}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className={`italic ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}
            >
              — {quote.author}
            </motion.p>
            
            <motion.button
              whileHover={{ scale: 1.1, rotate: 180 }}
              whileTap={{ scale: 0.9 }}
              onClick={refreshQuote}
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
              title="Get new quote"
            >
              <RefreshCw className="w-5 h-5 text-white" />
            </motion.button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default QuoteCard;
