'use client';

import { useTask } from '@/context/TaskContext';
import { useTheme } from '@/context/ThemeContext';
import { AnimatePresence, motion } from 'framer-motion';
import { Calendar, CheckCircle2, Circle, Search, X } from 'lucide-react';
import React, { useMemo, useState } from 'react';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onTaskClick?: (taskId: string) => void;
}

const SearchModal: React.FC<SearchModalProps> = ({ isOpen, onClose, onTaskClick }) => {
  const { tasks, toggleTaskComplete } = useTask();
  const { theme } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');

  // Filter tasks based on search query
  const filteredTasks = useMemo(() => {
    if (!searchQuery.trim()) return tasks.slice(0, 10); // Show recent tasks when no query
    
    const query = searchQuery.toLowerCase();
    return tasks.filter(task => 
      task.title.toLowerCase().includes(query) ||
      (task.category && task.category.toLowerCase().includes(query)) ||
      (task.priority && task.priority.toLowerCase().includes(query))
    );
  }, [tasks, searchQuery]);

  const handleTaskClick = (taskId: string) => {
    if (onTaskClick) {
      onTaskClick(taskId);
    }
    toggleTaskComplete(taskId);
    onClose();
  };

  const getPriorityColor = (priority?: string) => {
    switch (priority) {
      case 'high':
        return 'text-red-400';
      case 'medium':
        return 'text-yellow-400';
      case 'low':
        return 'text-green-400';
      default:
        return theme === 'dark' ? 'text-gray-400' : 'text-gray-500';
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className={`fixed top-20 left-1/2 -translate-x-1/2 w-full max-w-xl z-50 rounded-2xl shadow-2xl overflow-hidden ${
              theme === 'dark' ? 'bg-gray-900 border border-gray-800' : 'bg-white border border-gray-200'
            }`}
          >
            {/* Search Input */}
            <div className={`flex items-center gap-3 p-4 border-b ${
              theme === 'dark' ? 'border-gray-800' : 'border-gray-200'
            }`}>
              <Search className={`w-5 h-5 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`} />
              <input
                type="text"
                placeholder="Search tasks by title, category, or priority..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                autoFocus
                className={`flex-1 bg-transparent outline-none text-lg ${
                  theme === 'dark' ? 'text-white placeholder-gray-500' : 'text-gray-900 placeholder-gray-400'
                }`}
              />
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={onClose}
                className={`p-2 rounded-lg transition-colors ${
                  theme === 'dark' ? 'hover:bg-gray-800 text-gray-400' : 'hover:bg-gray-100 text-gray-600'
                }`}
              >
                <X className="w-5 h-5" />
              </motion.button>
            </div>

            {/* Results */}
            <div className="max-h-[400px] overflow-y-auto">
              {filteredTasks.length === 0 ? (
                <div className="p-8 text-center">
                  <Search className={`w-12 h-12 mx-auto mb-3 ${theme === 'dark' ? 'text-gray-700' : 'text-gray-300'}`} />
                  <p className={theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}>
                    {searchQuery ? 'No tasks found' : 'Start typing to search tasks'}
                  </p>
                </div>
              ) : (
                <div className="p-2">
                  {!searchQuery && (
                    <p className={`px-3 py-2 text-xs uppercase tracking-wider ${
                      theme === 'dark' ? 'text-gray-500' : 'text-gray-400'
                    }`}>
                      Recent Tasks
                    </p>
                  )}
                  {filteredTasks.map((task) => (
                    <motion.button
                      key={task.id}
                      whileHover={{ backgroundColor: theme === 'dark' ? 'rgba(55, 65, 81, 0.5)' : 'rgba(243, 244, 246, 1)' }}
                      onClick={() => handleTaskClick(task.id)}
                      className={`w-full flex items-center gap-3 p-3 rounded-xl text-left transition-colors`}
                    >
                      {task.completed ? (
                        <CheckCircle2 className="w-5 h-5 text-green-400 flex-shrink-0" />
                      ) : (
                        <Circle className={`w-5 h-5 flex-shrink-0 ${getPriorityColor(task.priority)}`} />
                      )}
                      <div className="flex-1 min-w-0">
                        <p className={`font-medium truncate ${
                          task.completed
                            ? theme === 'dark' ? 'text-gray-500 line-through' : 'text-gray-400 line-through'
                            : theme === 'dark' ? 'text-white' : 'text-gray-900'
                        }`}>
                          {task.title}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          {task.category && (
                            <span className={`text-xs px-2 py-0.5 rounded-full ${
                              theme === 'dark' ? 'bg-purple-500/20 text-purple-400' : 'bg-purple-100 text-purple-600'
                            }`}>
                              {task.category}
                            </span>
                          )}
                          {task.priority && (
                            <span className={`text-xs capitalize ${getPriorityColor(task.priority)}`}>
                              {task.priority}
                            </span>
                          )}
                        </div>
                      </div>
                      {task.createdAt && (
                        <div className={`flex items-center gap-1 text-xs ${
                          theme === 'dark' ? 'text-gray-500' : 'text-gray-400'
                        }`}>
                          <Calendar className="w-3 h-3" />
                          <span>{new Date(task.createdAt).toLocaleDateString()}</span>
                        </div>
                      )}
                    </motion.button>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className={`p-3 border-t text-center ${
              theme === 'dark' ? 'border-gray-800 bg-gray-800/50' : 'border-gray-200 bg-gray-50'
            }`}>
              <p className={`text-xs ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`}>
                Press <kbd className={`px-1.5 py-0.5 rounded text-xs ${
                  theme === 'dark' ? 'bg-gray-700' : 'bg-gray-200'
                }`}>ESC</kbd> to close
              </p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default SearchModal;
