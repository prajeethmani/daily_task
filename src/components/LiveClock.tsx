'use client';

import { useTheme } from '@/context/ThemeContext';
import { motion } from 'framer-motion';
import { Clock } from 'lucide-react';
import React, { useEffect, useState } from 'react';

const LiveClock: React.FC = () => {
  const { theme } = useTheme();
  const [time, setTime] = useState(new Date());
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  if (!mounted) return null;

  const hours = time.getHours();
  const minutes = time.getMinutes();
  const seconds = time.getSeconds();
  const ampm = hours >= 12 ? 'PM' : 'AM';
  const displayHours = hours % 12 || 12;

  // Format with leading zeros
  const formatNumber = (num: number) => num.toString().padStart(2, '0');

  // Calculate rotation for analog clock effect
  const secondRotation = (seconds / 60) * 360;
  const minuteRotation = (minutes / 60) * 360 + (seconds / 60) * 6;
  const hourRotation = (displayHours / 12) * 360 + (minutes / 60) * 30;

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`relative overflow-hidden rounded-2xl p-4 ${
        theme === 'dark'
          ? 'bg-gradient-to-br from-indigo-900/40 to-purple-900/40 border border-indigo-500/20'
          : 'bg-gradient-to-br from-indigo-50 to-purple-50 border border-indigo-200'
      }`}
    >
      {/* Background animated circles */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          animate={{ 
            scale: [1, 1.2, 1],
            opacity: [0.1, 0.2, 0.1]
          }}
          transition={{ duration: 4, repeat: Infinity }}
          className="absolute -top-10 -right-10 w-40 h-40 bg-indigo-400 rounded-full blur-3xl"
        />
        <motion.div
          animate={{ 
            scale: [1, 1.3, 1],
            opacity: [0.1, 0.15, 0.1]
          }}
          transition={{ duration: 5, repeat: Infinity, delay: 1 }}
          className="absolute -bottom-10 -left-10 w-40 h-40 bg-purple-400 rounded-full blur-3xl"
        />
      </div>

      <div className="relative flex items-center justify-center gap-4">
        {/* Mini Analog Clock */}
        <div className={`relative w-16 h-16 rounded-full border-2 hidden sm:flex items-center justify-center ${
          theme === 'dark' ? 'border-indigo-400/30 bg-gray-900/50' : 'border-indigo-300 bg-white/50'
        }`}>
          {/* Clock markers */}
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
            <div
              key={deg}
              className={`absolute w-0.5 h-1.5 ${theme === 'dark' ? 'bg-indigo-400/50' : 'bg-indigo-300'}`}
              style={{
                transform: `rotate(${deg}deg) translateY(-28px)`,
                transformOrigin: 'center center'
              }}
            />
          ))}
          
          {/* Hour hand */}
          <motion.div
            animate={{ rotate: hourRotation }}
            transition={{ type: 'tween', ease: 'linear', duration: 0 }}
            className={`absolute w-1 h-4 rounded-full origin-bottom ${
              theme === 'dark' ? 'bg-purple-400' : 'bg-purple-500'
            }`}
            style={{ bottom: '50%' }}
          />
          
          {/* Minute hand */}
          <motion.div
            animate={{ rotate: minuteRotation }}
            transition={{ type: 'tween', ease: 'linear', duration: 0 }}
            className={`absolute w-0.5 h-5 rounded-full origin-bottom ${
              theme === 'dark' ? 'bg-indigo-400' : 'bg-indigo-500'
            }`}
            style={{ bottom: '50%' }}
          />
          
          {/* Second hand */}
          <motion.div
            animate={{ rotate: secondRotation }}
            transition={{ type: 'tween', ease: 'linear', duration: 0 }}
            className="absolute w-0.5 h-6 bg-red-500 rounded-full origin-bottom"
            style={{ bottom: '50%' }}
          />
          
          {/* Center dot */}
          <div className={`absolute w-2 h-2 rounded-full ${
            theme === 'dark' ? 'bg-white' : 'bg-gray-800'
          }`} />
        </div>

        {/* Digital Time Display */}
        <div className="flex flex-col items-center">
          <div className="flex items-center gap-1">
            <Clock className={`w-4 h-4 mr-1 ${theme === 'dark' ? 'text-indigo-400' : 'text-indigo-500'}`} />
            <span className={`text-xs font-medium ${theme === 'dark' ? 'text-indigo-300' : 'text-indigo-600'}`}>
              Current Time
            </span>
          </div>
          
          <div className="flex items-baseline gap-0.5 mt-1">
            {/* Hours */}
            <motion.span
              key={`hour-${displayHours}`}
              initial={{ y: -10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className={`text-3xl sm:text-4xl font-bold font-mono ${
                theme === 'dark' ? 'text-white' : 'text-gray-900'
              }`}
            >
              {formatNumber(displayHours)}
            </motion.span>
            
            {/* Colon with blinking animation */}
            <motion.span
              animate={{ opacity: [1, 0.3, 1] }}
              transition={{ duration: 1, repeat: Infinity }}
              className={`text-3xl sm:text-4xl font-bold ${
                theme === 'dark' ? 'text-indigo-400' : 'text-indigo-500'
              }`}
            >
              :
            </motion.span>
            
            {/* Minutes */}
            <motion.span
              key={`minute-${minutes}`}
              initial={{ y: -10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className={`text-3xl sm:text-4xl font-bold font-mono ${
                theme === 'dark' ? 'text-white' : 'text-gray-900'
              }`}
            >
              {formatNumber(minutes)}
            </motion.span>
            
            {/* Colon with blinking animation */}
            <motion.span
              animate={{ opacity: [1, 0.3, 1] }}
              transition={{ duration: 1, repeat: Infinity }}
              className={`text-3xl sm:text-4xl font-bold ${
                theme === 'dark' ? 'text-indigo-400' : 'text-indigo-500'
              }`}
            >
              :
            </motion.span>
            
            {/* Seconds with special animation */}
            <motion.span
              key={`second-${seconds}`}
              initial={{ scale: 1.2, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              className={`text-3xl sm:text-4xl font-bold font-mono ${
                theme === 'dark' ? 'text-purple-400' : 'text-purple-500'
              }`}
            >
              {formatNumber(seconds)}
            </motion.span>
            
            {/* AM/PM */}
            <motion.span
              className={`text-sm font-semibold ml-1 self-start mt-1 ${
                theme === 'dark' ? 'text-indigo-400' : 'text-indigo-600'
              }`}
            >
              {ampm}
            </motion.span>
          </div>
          
          {/* Date */}
          <motion.p
            className={`text-xs mt-1 ${theme === 'dark' ? 'text-gray-500' : 'text-gray-500'}`}
          >
            {time.toLocaleDateString('en-US', { 
              weekday: 'long', 
              month: 'short', 
              day: 'numeric',
              year: 'numeric'
            })}
          </motion.p>
        </div>

        {/* Seconds progress ring */}
        <div className="hidden sm:block relative w-12 h-12">
          <svg className="w-12 h-12 transform -rotate-90">
            <circle
              cx="24"
              cy="24"
              r="20"
              stroke={theme === 'dark' ? 'rgba(99, 102, 241, 0.2)' : 'rgba(99, 102, 241, 0.2)'}
              strokeWidth="4"
              fill="none"
            />
            <motion.circle
              cx="24"
              cy="24"
              r="20"
              stroke={theme === 'dark' ? '#818cf8' : '#6366f1'}
              strokeWidth="4"
              fill="none"
              strokeLinecap="round"
              strokeDasharray={125.6}
              strokeDashoffset={125.6 - (seconds / 60) * 125.6}
              transition={{ duration: 0.5, ease: 'linear' }}
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className={`text-xs font-mono font-bold ${
              theme === 'dark' ? 'text-indigo-400' : 'text-indigo-600'
            }`}>
              {formatNumber(seconds)}
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default LiveClock;
