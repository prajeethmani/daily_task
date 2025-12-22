'use client';

import { getDailyQuote, getRandomQuote } from '@/data/quotes';
import { OverallStreak, Quote, Task, TimeFilter, ViewMode } from '@/types';
import {
    addTask as addTaskToStorage,
    deleteTask as deleteTaskFromStorage,
    getTasks,
    saveDailyRecord,
    toggleTaskComplete as toggleTaskInStorage,
    updateTask as updateTaskInStorage
} from '@/utils/storage';
import { createDefaultStreak, getOverallStreak, sendStreakAlert } from '@/utils/streaks';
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
  overallStreak: OverallStreak;
  userId?: string;
  
  // Actions
  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'completed' | 'streak'>) => void;
  updateTask: (task: Task) => void;
  deleteTask: (taskId: string) => void;
  toggleTaskComplete: (taskId: string) => void;
  setViewMode: (mode: ViewMode) => void;
  setTimeFilter: (filter: TimeFilter) => void;
  refreshQuote: () => void;
  setSearchQuery: (query: string) => void;
  setSelectedCategory: (category: string | null) => void;
  getFilteredTasks: () => Task[];
  setUserId: (userId?: string) => void;
  refreshStreak: () => void;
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
  const [userId, setUserId] = useState<string | undefined>(undefined);
  const [overallStreak, setOverallStreak] = useState<OverallStreak>(getOverallStreak());

  // Load tasks from localStorage on mount or when userId changes
  useEffect(() => {
    const loadedTasks = getTasks(userId);
    setTasks(loadedTasks);
    setOverallStreak(getOverallStreak());
    setIsLoading(false);
  }, [userId]);

  // Save daily record when tasks change
  useEffect(() => {
    if (!isLoading && tasks.length > 0) {
      saveDailyRecord(tasks, userId);
    }
  }, [tasks, isLoading, userId]);

  const refreshStreak = () => {
    setOverallStreak(getOverallStreak());
  };

  const addTask = (taskData: Omit<Task, 'id' | 'createdAt' | 'completed' | 'streak'>) => {
    const newTask: Task = {
      ...taskData,
      id: uuidv4(),
      createdAt: new Date().toISOString(),
      completed: false,
      streak: createDefaultStreak()
    };
    const updatedTasks = addTaskToStorage(newTask, userId);
    setTasks(updatedTasks);
  };

  const updateTask = (task: Task) => {
    const updatedTasks = updateTaskInStorage(task, userId);
    setTasks(updatedTasks);
  };

  const deleteTask = (taskId: string) => {
    const updatedTasks = deleteTaskFromStorage(taskId, userId);
    setTasks(updatedTasks);
  };

  const toggleTaskComplete = (taskId: string) => {
    const task = tasks.find(t => t.id === taskId);
    const wasCompleted = task?.completed;
    
    const updatedTasks = toggleTaskInStorage(taskId, userId);
    setTasks(updatedTasks);
    
    // Check for streak milestones and send alerts
    const updatedTask = updatedTasks.find(t => t.id === taskId);
    if (updatedTask && !wasCompleted && updatedTask.completed) {
      const streak = updatedTask.streak.currentStreak;
      if (streak > 0 && (streak === 7 || streak === 30 || streak % 50 === 0)) {
        sendStreakAlert(streak, updatedTask.title);
      }
    }
    
    refreshStreak();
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
    overallStreak,
    userId,
    addTask,
    updateTask,
    deleteTask,
    toggleTaskComplete,
    setViewMode,
    setTimeFilter,
    refreshQuote,
    setSearchQuery,
    setSelectedCategory,
    getFilteredTasks,
    setUserId,
    refreshStreak
  };

  return (
    <TaskContext.Provider value={value}>
      {children}
    </TaskContext.Provider>
  );
};
