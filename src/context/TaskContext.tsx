'use client';

import { getDailyQuote, getRandomQuote } from '@/data/quotes';
import { Quote, Task, TimeFilter, ViewMode } from '@/types';
import {
    addTask as addTaskToStorage,
    deleteTask as deleteTaskFromStorage,
    getTasks,
    saveDailyRecord,
    toggleTaskComplete as toggleTaskInStorage,
    updateTask as updateTaskInStorage
} from '@/utils/storage';
import React, { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { v4 as uuidv4 } from 'uuid';

interface TaskContextType {
  tasks: Task[];
  viewMode: ViewMode;
  timeFilter: TimeFilter;
  quote: Quote;
  isLoading: boolean;
  searchQuery: string;
  selectedCategory: string | null;
  
  // Actions
  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'completed'>) => void;
  updateTask: (task: Task) => void;
  deleteTask: (taskId: string) => void;
  toggleTaskComplete: (taskId: string) => void;
  setViewMode: (mode: ViewMode) => void;
  setTimeFilter: (filter: TimeFilter) => void;
  refreshQuote: () => void;
  setSearchQuery: (query: string) => void;
  setSelectedCategory: (category: string | null) => void;
  getFilteredTasks: () => Task[];
}

const TaskContext = createContext<TaskContextType | undefined>(undefined);

export const useTask = () => {
  const context = useContext(TaskContext);
  if (!context) {
    throw new Error('useTask must be used within a TaskProvider');
  }
  return context;
};

interface TaskProviderProps {
  children: ReactNode;
}

export const TaskProvider: React.FC<TaskProviderProps> = ({ children }) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [viewMode, setViewMode] = useState<ViewMode>('tasks');
  const [timeFilter, setTimeFilter] = useState<TimeFilter>('day');
  const [quote, setQuote] = useState<Quote>(getDailyQuote());
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  // Load tasks from localStorage on mount
  useEffect(() => {
    const loadedTasks = getTasks();
    setTasks(loadedTasks);
    setIsLoading(false);
  }, []);

  // Save daily record when tasks change
  useEffect(() => {
    if (!isLoading && tasks.length > 0) {
      saveDailyRecord(tasks);
    }
  }, [tasks, isLoading]);

  const addTask = (taskData: Omit<Task, 'id' | 'createdAt' | 'completed'>) => {
    const newTask: Task = {
      ...taskData,
      id: uuidv4(),
      createdAt: new Date().toISOString(),
      completed: false
    };
    const updatedTasks = addTaskToStorage(newTask);
    setTasks(updatedTasks);
  };

  const updateTask = (task: Task) => {
    const updatedTasks = updateTaskInStorage(task);
    setTasks(updatedTasks);
  };

  const deleteTask = (taskId: string) => {
    const updatedTasks = deleteTaskFromStorage(taskId);
    setTasks(updatedTasks);
  };

  const toggleTaskComplete = (taskId: string) => {
    const updatedTasks = toggleTaskInStorage(taskId);
    setTasks(updatedTasks);
  };

  const refreshQuote = () => {
    setQuote(getRandomQuote());
  };

  const getFilteredTasks = () => {
    let filtered = tasks;

    if (searchQuery) {
      filtered = filtered.filter(task =>
        task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        task.description?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (selectedCategory) {
      filtered = filtered.filter(task => task.category === selectedCategory);
    }

    return filtered;
  };

  const value: TaskContextType = {
    tasks,
    viewMode,
    timeFilter,
    quote,
    isLoading,
    searchQuery,
    selectedCategory,
    addTask,
    updateTask,
    deleteTask,
    toggleTaskComplete,
    setViewMode,
    setTimeFilter,
    refreshQuote,
    setSearchQuery,
    setSelectedCategory,
    getFilteredTasks
  };

  return (
    <TaskContext.Provider value={value}>
      {children}
    </TaskContext.Provider>
  );
};
