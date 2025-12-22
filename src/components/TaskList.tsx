'use client';

import { useTask } from '@/context/TaskContext';
import { useTheme } from '@/context/ThemeContext';
import { Task, TaskCategory } from '@/types';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCheck, Filter, ListTodo, Plus, Search } from 'lucide-react';
import React, { useState } from 'react';
import TaskForm from './TaskForm';
import TaskItem from './TaskItem';

const categories: (TaskCategory | 'all')[] = ['all', 'work', 'personal', 'health', 'learning', 'shopping', 'other'];

const TaskList: React.FC = () => {
  const { getFilteredTasks, searchQuery, setSearchQuery, selectedCategory, setSelectedCategory, isLoading } = useTask();
  const { theme } = useTheme();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editTask, setEditTask] = useState<Task | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  const tasks = getFilteredTasks();
  const completedTasks = tasks.filter(t => t.completed);
  const pendingTasks = tasks.filter(t => !t.completed);

  const handleEdit = (task: Task) => {
    setEditTask(task);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditTask(null);
  };

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05
      }
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full"
        />
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header Actions */}
      <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
        {/* Search Bar */}
        <div className="relative flex-1">
          <Search className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search tasks..."
            className={`w-full pl-10 sm:pl-12 pr-4 py-2.5 sm:py-3 border rounded-xl focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all text-sm sm:text-base ${
              theme === 'dark' 
                ? 'bg-gray-800/50 border-gray-700 text-white placeholder-gray-500' 
                : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400'
            }`}
          />
        </div>

        <div className="flex gap-2 sm:gap-3">
          {/* Filter Toggle */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowFilters(!showFilters)}
            className={`flex-1 sm:flex-none px-3 sm:px-4 py-2.5 sm:py-3 rounded-xl border transition-all flex items-center justify-center gap-2 ${
              showFilters 
                ? 'bg-purple-500/20 border-purple-500 text-purple-400' 
                : theme === 'dark'
                ? 'bg-gray-800/50 border-gray-700 text-gray-400 hover:border-gray-600'
                : 'bg-white border-gray-300 text-gray-600 hover:border-gray-400'
            }`}
          >
            <Filter className="w-4 h-4 sm:w-5 sm:h-5" />
            <span className="text-sm sm:text-base">Filters</span>
          </motion.button>

          {/* Add Task Button */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsFormOpen(true)}
            className="flex-1 sm:flex-none px-4 sm:px-6 py-2.5 sm:py-3 bg-gradient-to-r from-purple-600 to-pink-500 text-white font-medium rounded-xl hover:from-purple-500 hover:to-pink-400 transition-all shadow-lg shadow-purple-500/25 flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4 sm:w-5 sm:h-5" />
            <span className="text-sm sm:text-base">Add Task</span>
          </motion.button>
        </div>
      </div>

      {/* Category Filters */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="flex flex-wrap gap-2"
          >
            {categories.map((cat) => (
              <motion.button
                key={cat}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setSelectedCategory(cat === 'all' ? null : cat)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all capitalize ${
                  (cat === 'all' && !selectedCategory) || cat === selectedCategory
                    ? 'bg-purple-500 text-white'
                    : theme === 'dark'
                    ? 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {cat}
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Task Stats */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className={`rounded-xl p-3 sm:p-4 flex items-center gap-2 sm:gap-3 ${
            theme === 'dark' ? 'bg-gray-800/30 border border-gray-700/50' : 'bg-white border border-gray-200'
          }`}
        >
          <div className="p-2 sm:p-3 bg-orange-500/20 rounded-lg flex-shrink-0">
            <ListTodo className="w-5 h-5 sm:w-6 sm:h-6 text-orange-400" />
          </div>
          <div className="min-w-0">
            <p className={`text-xl sm:text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>{pendingTasks.length}</p>
            <p className={`text-xs sm:text-sm truncate ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>Pending</p>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className={`rounded-xl p-3 sm:p-4 flex items-center gap-2 sm:gap-3 ${
            theme === 'dark' ? 'bg-gray-800/30 border border-gray-700/50' : 'bg-white border border-gray-200'
          }`}
        >
          <div className="p-2 sm:p-3 bg-green-500/20 rounded-lg flex-shrink-0">
            <CheckCheck className="w-5 h-5 sm:w-6 sm:h-6 text-green-400" />
          </div>
          <div className="min-w-0">
            <p className={`text-xl sm:text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>{completedTasks.length}</p>
            <p className={`text-xs sm:text-sm truncate ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>Completed</p>
          </div>
        </motion.div>
      </div>

      {/* Pending Tasks */}
      {pendingTasks.length > 0 && (
        <div className="space-y-3">
          <h3 className={`text-sm font-medium uppercase tracking-wider ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
            To Do ({pendingTasks.length})
          </h3>
          <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="space-y-3"
          >
            <AnimatePresence mode="popLayout">
              {pendingTasks.map((task) => (
                <TaskItem key={task.id} task={task} onEdit={handleEdit} />
              ))}
            </AnimatePresence>
          </motion.div>
        </div>
      )}

      {/* Completed Tasks */}
      {completedTasks.length > 0 && (
        <div className="space-y-3">
          <h3 className={`text-sm font-medium uppercase tracking-wider ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
            Completed ({completedTasks.length})
          </h3>
          <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="space-y-3"
          >
            <AnimatePresence mode="popLayout">
              {completedTasks.map((task) => (
                <TaskItem key={task.id} task={task} onEdit={handleEdit} />
              ))}
            </AnimatePresence>
          </motion.div>
        </div>
      )}

      {/* Empty State */}
      {tasks.length === 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center py-16"
        >
          <motion.div
            animate={{ 
              y: [0, -10, 0],
            }}
            transition={{ 
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut"
            }}
            className="inline-block mb-4"
          >
            <ListTodo className={`w-16 h-16 ${theme === 'dark' ? 'text-gray-600' : 'text-gray-400'}`} />
          </motion.div>
          <h3 className={`text-xl font-medium mb-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>No tasks yet</h3>
          <p className={`mb-6 ${theme === 'dark' ? 'text-gray-500' : 'text-gray-500'}`}>Start by adding your first task!</p>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsFormOpen(true)}
            className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-500 text-white font-medium rounded-xl hover:from-purple-500 hover:to-pink-400 transition-all shadow-lg shadow-purple-500/25 inline-flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Add Your First Task
          </motion.button>
        </motion.div>
      )}

      {/* Task Form Modal */}
      <TaskForm 
        isOpen={isFormOpen} 
        onClose={handleCloseForm} 
        editTask={editTask}
      />
    </div>
  );
};

export default TaskList;
