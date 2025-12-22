'use client';

import { DailyRecord, TimeFilter } from '@/types';
import {
  exportToCSV,
  exportToJSON,
  formatDate,
  getMonthlyStats,
  getRecords,
  getWeeklyStats,
  getYearlyStats
} from '@/utils/storage';
import { motion } from 'framer-motion';
import { jsPDF } from 'jspdf';
import {
  Award,
  BarChart3,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Download,
  Flame,
  Target,
  TrendingUp
} from 'lucide-react';
import React, { useEffect, useState } from 'react';

const Analytics: React.FC = () => {
  const [timeFilter, setTimeFilter] = useState<TimeFilter>('week');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [records, setRecords] = useState<DailyRecord[]>([]);

  useEffect(() => {
    setRecords(getRecords());
  }, []);

  const weeklyStats = getWeeklyStats(currentDate);
  const monthlyStats = getMonthlyStats(currentDate.getMonth(), currentDate.getFullYear());
  const yearlyStats = getYearlyStats(currentDate.getFullYear());

  const getCurrentStats = () => {
    switch (timeFilter) {
      case 'day':
        const today = currentDate.toISOString().split('T')[0];
        const dayRecord = records.find(r => r.date === today);
        return {
          totalTasks: dayRecord?.totalCount || 0,
          completedTasks: dayRecord?.completedCount || 0,
          completionRate: dayRecord?.completionRate || 0,
        };
      case 'week':
        return weeklyStats;
      case 'month':
        return monthlyStats;
      case 'year':
        return yearlyStats;
      default:
        return weeklyStats;
    }
  };

  const stats = getCurrentStats();

  const navigatePeriod = (direction: 'prev' | 'next') => {
    const newDate = new Date(currentDate);
    switch (timeFilter) {
      case 'day':
        newDate.setDate(newDate.getDate() + (direction === 'next' ? 1 : -1));
        break;
      case 'week':
        newDate.setDate(newDate.getDate() + (direction === 'next' ? 7 : -7));
        break;
      case 'month':
        newDate.setMonth(newDate.getMonth() + (direction === 'next' ? 1 : -1));
        break;
      case 'year':
        newDate.setFullYear(newDate.getFullYear() + (direction === 'next' ? 1 : -1));
        break;
    }
    setCurrentDate(newDate);
  };

  const getPeriodLabel = () => {
    switch (timeFilter) {
      case 'day':
        return formatDate(currentDate);
      case 'week':
        return `${formatDate(weeklyStats.weekStart)} - ${formatDate(weeklyStats.weekEnd)}`;
      case 'month':
        return `${monthlyStats.month} ${monthlyStats.year}`;
      case 'year':
        return yearlyStats.year.toString();
      default:
        return '';
    }
  };

  const handleExportJSON = () => {
    exportToJSON(records, `dailytask-records-${new Date().toISOString().split('T')[0]}.json`);
  };

  const handleExportCSV = () => {
    exportToCSV(records, `dailytask-records-${new Date().toISOString().split('T')[0]}.csv`);
  };

  const handleExportPDF = () => {
    // Create proper PDF using jsPDF
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    
    // Title
    doc.setFontSize(24);
    doc.setTextColor(128, 0, 128);
    doc.text('DailyTask', pageWidth / 2, 20, { align: 'center' });
    
    doc.setFontSize(14);
    doc.setTextColor(100, 100, 100);
    doc.text('Analytics Report', pageWidth / 2, 30, { align: 'center' });
    
    // Report info
    doc.setFontSize(10);
    doc.setTextColor(150, 150, 150);
    doc.text(`Generated: ${new Date().toLocaleString()}`, pageWidth / 2, 38, { align: 'center' });
    doc.text(`Period: ${getPeriodLabel()}`, pageWidth / 2, 44, { align: 'center' });
    
    // Divider line
    doc.setDrawColor(200, 200, 200);
    doc.line(20, 50, pageWidth - 20, 50);
    
    // Summary Statistics Section
    doc.setFontSize(16);
    doc.setTextColor(60, 60, 60);
    doc.text('Summary Statistics', 20, 62);
    
    // Stats boxes
    const boxY = 68;
    const boxHeight = 25;
    const boxWidth = (pageWidth - 50) / 4;
    
    // Total Tasks
    doc.setFillColor(240, 240, 255);
    doc.roundedRect(20, boxY, boxWidth, boxHeight, 3, 3, 'F');
    doc.setFontSize(8);
    doc.setTextColor(100, 100, 100);
    doc.text('Total Tasks', 20 + boxWidth/2, boxY + 8, { align: 'center' });
    doc.setFontSize(16);
    doc.setTextColor(80, 80, 200);
    doc.text(stats.totalTasks.toString(), 20 + boxWidth/2, boxY + 19, { align: 'center' });
    
    // Completed
    doc.setFillColor(240, 255, 240);
    doc.roundedRect(25 + boxWidth, boxY, boxWidth, boxHeight, 3, 3, 'F');
    doc.setFontSize(8);
    doc.setTextColor(100, 100, 100);
    doc.text('Completed', 25 + boxWidth + boxWidth/2, boxY + 8, { align: 'center' });
    doc.setFontSize(16);
    doc.setTextColor(80, 200, 80);
    doc.text(stats.completedTasks.toString(), 25 + boxWidth + boxWidth/2, boxY + 19, { align: 'center' });
    
    // Completion Rate
    doc.setFillColor(255, 250, 240);
    doc.roundedRect(30 + boxWidth*2, boxY, boxWidth, boxHeight, 3, 3, 'F');
    doc.setFontSize(8);
    doc.setTextColor(100, 100, 100);
    doc.text('Completion Rate', 30 + boxWidth*2 + boxWidth/2, boxY + 8, { align: 'center' });
    doc.setFontSize(16);
    doc.setTextColor(200, 150, 80);
    doc.text(`${stats.completionRate.toFixed(1)}%`, 30 + boxWidth*2 + boxWidth/2, boxY + 19, { align: 'center' });
    
    // Streak
    doc.setFillColor(255, 240, 240);
    doc.roundedRect(35 + boxWidth*3, boxY, boxWidth, boxHeight, 3, 3, 'F');
    doc.setFontSize(8);
    doc.setTextColor(100, 100, 100);
    doc.text('Current Streak', 35 + boxWidth*3 + boxWidth/2, boxY + 8, { align: 'center' });
    doc.setFontSize(16);
    doc.setTextColor(200, 100, 80);
    doc.text(`${streak} days`, 35 + boxWidth*3 + boxWidth/2, boxY + 19, { align: 'center' });
    
    // Recent Activity Section
    doc.setFontSize(16);
    doc.setTextColor(60, 60, 60);
    doc.text('Recent Activity', 20, 110);
    
    // Table header
    doc.setFillColor(245, 245, 250);
    doc.rect(20, 115, pageWidth - 40, 10, 'F');
    doc.setFontSize(10);
    doc.setTextColor(80, 80, 80);
    doc.text('Date', 25, 122);
    doc.text('Completed', 80, 122);
    doc.text('Total', 120, 122);
    doc.text('Rate', 155, 122);
    
    // Table rows
    const recentRecords = records.slice(-10).reverse();
    let rowY = 130;
    doc.setFontSize(9);
    
    recentRecords.forEach((record, index) => {
      if (index % 2 === 0) {
        doc.setFillColor(250, 250, 255);
        doc.rect(20, rowY - 5, pageWidth - 40, 10, 'F');
      }
      doc.setTextColor(60, 60, 60);
      doc.text(formatDate(record.date), 25, rowY);
      doc.setTextColor(80, 200, 80);
      doc.text(record.completedCount.toString(), 80, rowY);
      doc.setTextColor(80, 80, 200);
      doc.text(record.totalCount.toString(), 120, rowY);
      doc.setTextColor(record.completionRate >= 70 ? 80 : record.completionRate >= 40 ? 200 : 200, 
                       record.completionRate >= 70 ? 200 : record.completionRate >= 40 ? 150 : 80, 
                       80);
      doc.text(`${record.completionRate.toFixed(0)}%`, 155, rowY);
      rowY += 10;
    });
    
    // Footer
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text('Generated by DailyTask App', pageWidth / 2, 285, { align: 'center' });
    
    // Save the PDF
    doc.save(`dailytask-report-${new Date().toISOString().split('T')[0]}.pdf`);
  };

  // Calculate streak
  const calculateStreak = () => {
    const sortedRecords = [...records].sort((a, b) => 
      new Date(b.date).getTime() - new Date(a.date).getTime()
    );
    
    let streak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    for (let i = 0; i < sortedRecords.length; i++) {
      const recordDate = new Date(sortedRecords[i].date);
      recordDate.setHours(0, 0, 0, 0);
      
      const expectedDate = new Date(today);
      expectedDate.setDate(expectedDate.getDate() - i);
      
      if (recordDate.getTime() === expectedDate.getTime() && sortedRecords[i].completionRate >= 50) {
        streak++;
      } else if (i === 0 && recordDate.getTime() !== expectedDate.getTime()) {
        // Check yesterday if today has no record
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);
        if (recordDate.getTime() === yesterday.getTime() && sortedRecords[i].completionRate >= 50) {
          streak++;
          continue;
        }
        break;
      } else {
        break;
      }
    }
    
    return streak;
  };

  const streak = calculateStreak();

  // Get bar chart data
  const getChartData = () => {
    switch (timeFilter) {
      case 'week':
        return weeklyStats.dailyBreakdown.map(d => ({
          label: new Date(d.date).toLocaleDateString('en-US', { weekday: 'short' }),
          value: d.completionRate,
          completed: d.completedCount,
          total: d.totalCount
        }));
      case 'month':
        return monthlyStats.weeklyBreakdown.length > 0 
          ? monthlyStats.weeklyBreakdown.map((w, i) => ({
              label: `Week ${i + 1}`,
              value: w.completionRate,
              completed: w.completedTasks,
              total: w.totalTasks
            }))
          : [];
      case 'year':
        return yearlyStats.monthlyBreakdown.map(m => ({
          label: m.month.substring(0, 3),
          value: m.completionRate,
          completed: m.completedTasks,
          total: m.totalTasks
        }));
      default:
        return [];
    }
  };

  const chartData = getChartData();

  return (
    <div className="space-y-6">
      {/* Time Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex bg-gray-800/50 rounded-xl p-1">
          {(['day', 'week', 'month', 'year'] as TimeFilter[]).map((filter) => (
            <motion.button
              key={filter}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setTimeFilter(filter)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all capitalize ${
                timeFilter === filter
                  ? 'bg-purple-500 text-white'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              {filter}
            </motion.button>
          ))}
        </div>

        {/* Export Buttons */}
        <div className="flex gap-2">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleExportPDF}
            className="px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-500 rounded-lg text-sm text-white hover:from-purple-500 hover:to-pink-400 transition-all flex items-center gap-2 shadow-lg shadow-purple-500/25"
          >
            <Download className="w-4 h-4" />
            PDF
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleExportJSON}
            className="px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-sm text-gray-300 hover:bg-gray-700 transition-all flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            JSON
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleExportCSV}
            className="px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-sm text-gray-300 hover:bg-gray-700 transition-all flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            CSV
          </motion.button>
        </div>
      </div>

      {/* Period Navigation */}
      <div className="flex items-center justify-center gap-4">
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => navigatePeriod('prev')}
          className="p-2 rounded-lg bg-gray-800 text-gray-400 hover:text-white hover:bg-gray-700 transition-all"
        >
          <ChevronLeft className="w-5 h-5" />
        </motion.button>
        
        <div className="flex items-center gap-2 text-white font-medium">
          <Calendar className="w-5 h-5 text-purple-400" />
          <span>{getPeriodLabel()}</span>
        </div>
        
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => navigatePeriod('next')}
          className="p-2 rounded-lg bg-gray-800 text-gray-400 hover:text-white hover:bg-gray-700 transition-all"
        >
          <ChevronRight className="w-5 h-5" />
        </motion.button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-purple-600/20 to-purple-800/20 border border-purple-500/30 rounded-xl p-5"
        >
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-purple-500/20 rounded-lg">
              <Target className="w-5 h-5 text-purple-400" />
            </div>
            <span className="text-sm text-gray-400">Total Tasks</span>
          </div>
          <p className="text-3xl font-bold text-white">{stats.totalTasks}</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-br from-green-600/20 to-green-800/20 border border-green-500/30 rounded-xl p-5"
        >
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-green-500/20 rounded-lg">
              <Award className="w-5 h-5 text-green-400" />
            </div>
            <span className="text-sm text-gray-400">Completed</span>
          </div>
          <p className="text-3xl font-bold text-white">{stats.completedTasks}</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-gradient-to-br from-blue-600/20 to-blue-800/20 border border-blue-500/30 rounded-xl p-5"
        >
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-blue-500/20 rounded-lg">
              <TrendingUp className="w-5 h-5 text-blue-400" />
            </div>
            <span className="text-sm text-gray-400">Completion Rate</span>
          </div>
          <p className="text-3xl font-bold text-white">{stats.completionRate.toFixed(0)}%</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-gradient-to-br from-orange-600/20 to-orange-800/20 border border-orange-500/30 rounded-xl p-5"
        >
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-orange-500/20 rounded-lg">
              <Flame className="w-5 h-5 text-orange-400" />
            </div>
            <span className="text-sm text-gray-400">Current Streak</span>
          </div>
          <p className="text-3xl font-bold text-white">{streak} days</p>
        </motion.div>
      </div>

      {/* Progress Ring */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-gray-800/30 border border-gray-700/50 rounded-2xl p-6"
      >
        <h3 className="text-lg font-medium text-white mb-6 flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-purple-400" />
          Progress Overview
        </h3>

        <div className="flex flex-col md:flex-row items-center gap-8">
          {/* Circular Progress */}
          <div className="relative">
            <svg className="w-40 h-40 transform -rotate-90">
              <circle
                cx="80"
                cy="80"
                r="70"
                stroke="currentColor"
                strokeWidth="12"
                fill="none"
                className="text-gray-700"
              />
              <motion.circle
                cx="80"
                cy="80"
                r="70"
                stroke="url(#gradient)"
                strokeWidth="12"
                fill="none"
                strokeLinecap="round"
                initial={{ strokeDasharray: '0 440' }}
                animate={{ 
                  strokeDasharray: `${(stats.completionRate / 100) * 440} 440` 
                }}
                transition={{ duration: 1, ease: 'easeOut' }}
              />
              <defs>
                <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#a855f7" />
                  <stop offset="100%" stopColor="#ec4899" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <motion.p
                  key={stats.completionRate}
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="text-3xl font-bold text-white"
                >
                  {stats.completionRate.toFixed(0)}%
                </motion.p>
                <p className="text-sm text-gray-400">Complete</p>
              </div>
            </div>
          </div>

          {/* Bar Chart */}
          {chartData.length > 0 && timeFilter !== 'day' && (
            <div className="flex-1 w-full">
              <div className="flex items-end justify-between gap-2 h-40">
                {chartData.map((item, index) => (
                  <div key={index} className="flex-1 flex flex-col items-center gap-2">
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${Math.max(item.value, 5)}%` }}
                      transition={{ duration: 0.5, delay: index * 0.1 }}
                      className="w-full bg-gradient-to-t from-purple-600 to-pink-500 rounded-t-lg relative group cursor-pointer"
                      style={{ maxHeight: '100%' }}
                    >
                      {/* Tooltip */}
                      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-gray-800 rounded text-xs text-white opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                        {item.completed}/{item.total} tasks
                      </div>
                    </motion.div>
                    <span className="text-xs text-gray-500">{item.label}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </motion.div>

      {/* Recent Records */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gray-800/30 border border-gray-700/50 rounded-2xl p-6"
      >
        <h3 className="text-lg font-medium text-white mb-4">Recent Activity</h3>
        <div className="space-y-3">
          {records.slice(-7).reverse().map((record, index) => (
            <motion.div
              key={record.date}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg"
            >
              <div className="flex items-center gap-3">
                <div className={`w-2 h-2 rounded-full ${
                  record.completionRate >= 80 ? 'bg-green-500' :
                  record.completionRate >= 50 ? 'bg-yellow-500' :
                  'bg-red-500'
                }`} />
                <span className="text-gray-300">{formatDate(record.date)}</span>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-sm text-gray-400">
                  {record.completedCount}/{record.totalCount} tasks
                </span>
                <span className={`text-sm font-medium ${
                  record.completionRate >= 80 ? 'text-green-400' :
                  record.completionRate >= 50 ? 'text-yellow-400' :
                  'text-red-400'
                }`}>
                  {record.completionRate.toFixed(0)}%
                </span>
              </div>
            </motion.div>
          ))}
          
          {records.length === 0 && (
            <p className="text-center text-gray-500 py-8">
              No activity recorded yet. Start completing tasks!
            </p>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default Analytics;
