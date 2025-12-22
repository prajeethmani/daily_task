'use client';

import { useTask } from '@/context/TaskContext';
import { useTheme } from '@/context/ThemeContext';
import { Task, TaskCategory, TaskPriority } from '@/types';
import { AnimatePresence, motion } from 'framer-motion';
import {
    CheckCircle2,
    Circle,
    Clock,
    Edit3,
    Flame,
    MoreVertical,
    Repeat,
    Star,
    Tag,
    Trash2,
    Trophy
} from 'lucide-react';
import React, { useState } from 'react';

interface TaskItemProps {
  task: Task;
  onEdit: (task: Task) => void;
}

const categoryColors: Record<TaskCategory, string> = {
  work: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  personal: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
  health: 'bg-green-500/20 text-green-400 border-green-500/30',
  learning: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  shopping: 'bg-pink-500/20 text-pink-400 border-pink-500/30',
  other: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
};

const priorityColors: Record<TaskPriority, string> = {
  low: 'text-green-400',
  medium: 'text-yellow-400',
  high: 'text-red-400',
};

const TaskItem: React.FC<TaskItemProps> = ({ task, onEdit }) => {
  const { toggleTaskComplete, deleteTask } = useTask();
  const { theme } = useTheme();
  const [showMenu, setShowMenu] = useState(false);

  const handleToggle = () => {
    toggleTaskComplete(task.id);
  };

  const handleDelete = () => {
    deleteTask(task.id);
    setShowMenu(false);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, x: -100, scale: 0.95 }}
      whileHover={{ scale: 1.02 }}
      className={`relative group rounded-xl border backdrop-blur-sm transition-all duration-300 ${
        task.completed 
          ? theme === 'dark' ? 'bg-gray-800/30 border-gray-700/50' : 'bg-gray-50 border-gray-200'
          : theme === 'dark'
          ? 'bg-gray-800/50 border-gray-700 hover:border-purple-500/50 hover:shadow-lg hover:shadow-purple-500/10'
          : 'bg-white border-gray-200 hover:border-purple-400 hover:shadow-lg hover:shadow-purple-500/10'
      }`}
    >
      <div className="p-4">
        <div className="flex items-start gap-4">
          {/* Checkbox */}
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={handleToggle}
            className="flex-shrink-0 mt-1"
          >
            <AnimatePresence mode="wait">
              {task.completed ? (
                <motion.div
                  key="checked"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                >
                  <CheckCircle2 className="w-6 h-6 text-green-500" />
                </motion.div>
              ) : (
                <motion.div
                  key="unchecked"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                >
                  <Circle className={`w-6 h-6 hover:text-purple-400 transition-colors ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`} />
                </motion.div>
              )}
            </AnimatePresence>
          </motion.button>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h3 className={`font-medium transition-all ${
                task.completed 
                  ? 'text-gray-500 line-through' 
                  : theme === 'dark' ? 'text-white' : 'text-gray-900'
              }`}>
                {task.title}
              </h3>
              {task.recurring && (
                <Repeat className="w-4 h-4 text-purple-400" />
              )}
            </div>
            
            {task.description && (
              <p className={`text-sm mb-3 ${
                task.completed 
                  ? theme === 'dark' ? 'text-gray-600' : 'text-gray-400'
                  : theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
              }`}>
                {task.description}
              </p>
            )}

            {/* Tags */}
            <div className="flex flex-wrap items-center gap-2">
              {/* Streak Badge */}
              {(task.streak?.currentStreak > 0 || task.streak?.longestStreak > 0) && (
                <div className="flex items-center gap-1">
                  {task.streak?.currentStreak > 0 && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="inline-flex items-center gap-1 px-2 py-0.5 bg-orange-500/20 text-orange-400 rounded-full text-xs font-medium border border-orange-500/30"
                    >
                      <Flame className="w-3 h-3" />
                      {task.streak.currentStreak} day{task.streak.currentStreak > 1 ? 's' : ''}
                    </motion.span>
                  )}
                  {task.streak?.longestStreak > task.streak?.currentStreak && task.streak?.longestStreak > 0 && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-yellow-500/20 text-yellow-500 rounded-full text-xs font-medium border border-yellow-500/30">
                      <Trophy className="w-3 h-3" />
                      {task.streak.longestStreak}
                    </span>
                  )}
                </div>
              )}
              
              <span className={`inline-flex items-center gap-1 px-2 py-1 text-xs rounded-full border ${categoryColors[task.category]}`}>
                <Tag className="w-3 h-3" />
                {task.category}
              </span>
              
              <span className={`inline-flex items-center gap-1 text-xs ${priorityColors[task.priority]}`}>
                <Star className="w-3 h-3" fill="currentColor" />
                {task.priority}
              </span>

              <span className={`inline-flex items-center gap-1 text-xs ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`}>
                <Clock className="w-3 h-3" />
                {new Date(task.createdAt).toLocaleDateString()}
              </span>
            </div>
          </div>

          {/* Actions Menu */}
          <div className="relative">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => setShowMenu(!showMenu)}
              className={`p-2 rounded-lg transition-colors ${
                theme === 'dark' 
                  ? 'text-gray-400 hover:text-white hover:bg-gray-700/50' 
                  : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100'
              }`}
            >
              <MoreVertical className="w-5 h-5" />
            </motion.button>

            <AnimatePresence>
              {showMenu && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: -10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: -10 }}
                  className={`absolute right-0 top-full mt-1 border rounded-lg shadow-xl overflow-hidden z-10 ${
                    theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
                  }`}
                >
                  <button
                    onClick={() => {
                      onEdit(task);
                      setShowMenu(false);
                    }}
                    className={`flex items-center gap-2 w-full px-4 py-2 text-sm transition-colors ${
                      theme === 'dark' 
                        ? 'text-gray-300 hover:bg-gray-700 hover:text-white' 
                        : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                    }`}
                  >
                    <Edit3 className="w-4 h-4" />
                    Edit
                  </button>
                  <button
                    onClick={handleDelete}
                    className="flex items-center gap-2 w-full px-4 py-2 text-sm text-red-400 hover:bg-red-500/20 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                    Delete
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Completion Animation Overlay */}
      <AnimatePresence>
        {task.completed && (
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            exit={{ scaleX: 0 }}
            className="absolute inset-0 bg-gradient-to-r from-green-500/5 to-transparent rounded-xl pointer-events-none"
            style={{ originX: 0 }}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default TaskItem;
