'use client';

import { useTask } from '@/context/TaskContext';
import { Task, TaskCategory, TaskPriority } from '@/types';
import { AnimatePresence, motion } from 'framer-motion';
import {
    CheckCircle2,
    Circle,
    Clock,
    Edit3,
    MoreVertical,
    Repeat,
    Star,
    Tag,
    Trash2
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
          ? 'bg-gray-800/30 border-gray-700/50' 
          : 'bg-gray-800/50 border-gray-700 hover:border-purple-500/50 hover:shadow-lg hover:shadow-purple-500/10'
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
                  <Circle className="w-6 h-6 text-gray-500 hover:text-purple-400 transition-colors" />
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
                  : 'text-white'
              }`}>
                {task.title}
              </h3>
              {task.recurring && (
                <Repeat className="w-4 h-4 text-purple-400" />
              )}
            </div>
            
            {task.description && (
              <p className={`text-sm mb-3 ${
                task.completed ? 'text-gray-600' : 'text-gray-400'
              }`}>
                {task.description}
              </p>
            )}

            {/* Tags */}
            <div className="flex flex-wrap items-center gap-2">
              <span className={`inline-flex items-center gap-1 px-2 py-1 text-xs rounded-full border ${categoryColors[task.category]}`}>
                <Tag className="w-3 h-3" />
                {task.category}
              </span>
              
              <span className={`inline-flex items-center gap-1 text-xs ${priorityColors[task.priority]}`}>
                <Star className="w-3 h-3" fill="currentColor" />
                {task.priority}
              </span>

              <span className="inline-flex items-center gap-1 text-xs text-gray-500">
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
              className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-gray-700/50 transition-colors"
            >
              <MoreVertical className="w-5 h-5" />
            </motion.button>

            <AnimatePresence>
              {showMenu && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: -10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: -10 }}
                  className="absolute right-0 top-full mt-1 bg-gray-800 border border-gray-700 rounded-lg shadow-xl overflow-hidden z-10"
                >
                  <button
                    onClick={() => {
                      onEdit(task);
                      setShowMenu(false);
                    }}
                    className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-300 hover:bg-gray-700 hover:text-white transition-colors"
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
