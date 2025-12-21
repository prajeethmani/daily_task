import { DailyRecord, MonthlyStats, Task, WeeklyStats, YearlyStats } from '@/types';

const TASKS_KEY = 'dailytask_tasks';
const RECORDS_KEY = 'dailytask_records';

// Task CRUD Operations
export const getTasks = (): Task[] => {
  if (typeof window === 'undefined') return [];
  const tasks = localStorage.getItem(TASKS_KEY);
  return tasks ? JSON.parse(tasks) : [];
};

export const saveTasks = (tasks: Task[]): void => {
  if (typeof window === 'undefined') return;
  localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
};

export const addTask = (task: Task): Task[] => {
  const tasks = getTasks();
  tasks.push(task);
  saveTasks(tasks);
  return tasks;
};

export const updateTask = (updatedTask: Task): Task[] => {
  const tasks = getTasks();
  const index = tasks.findIndex(t => t.id === updatedTask.id);
  if (index !== -1) {
    tasks[index] = updatedTask;
    saveTasks(tasks);
  }
  return tasks;
};

export const deleteTask = (taskId: string): Task[] => {
  const tasks = getTasks().filter(t => t.id !== taskId);
  saveTasks(tasks);
  return tasks;
};

export const toggleTaskComplete = (taskId: string): Task[] => {
  const tasks = getTasks();
  const task = tasks.find(t => t.id === taskId);
  if (task) {
    task.completed = !task.completed;
    task.completedAt = task.completed ? new Date().toISOString() : undefined;
    saveTasks(tasks);
  }
  return tasks;
};

// Records Operations
export const getRecords = (): DailyRecord[] => {
  if (typeof window === 'undefined') return [];
  const records = localStorage.getItem(RECORDS_KEY);
  return records ? JSON.parse(records) : [];
};

export const saveRecords = (records: DailyRecord[]): void => {
  if (typeof window === 'undefined') return;
  localStorage.setItem(RECORDS_KEY, JSON.stringify(records));
};

export const saveDailyRecord = (tasks: Task[]): void => {
  const today = new Date().toISOString().split('T')[0];
  const records = getRecords();
  
  const completedCount = tasks.filter(t => t.completed).length;
  const totalCount = tasks.length;
  
  const todayRecord: DailyRecord = {
    date: today,
    tasks: [...tasks],
    completedCount,
    totalCount,
    completionRate: totalCount > 0 ? (completedCount / totalCount) * 100 : 0
  };
  
  const existingIndex = records.findIndex(r => r.date === today);
  if (existingIndex !== -1) {
    records[existingIndex] = todayRecord;
  } else {
    records.push(todayRecord);
  }
  
  saveRecords(records);
};

// Date Utility Functions
export const getStartOfWeek = (date: Date): Date => {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  return new Date(d.setDate(diff));
};

export const getEndOfWeek = (date: Date): Date => {
  const startOfWeek = getStartOfWeek(date);
  return new Date(startOfWeek.getTime() + 6 * 24 * 60 * 60 * 1000);
};

export const formatDate = (date: Date | string): string => {
  const d = new Date(date);
  return d.toLocaleDateString('en-US', { 
    weekday: 'short', 
    month: 'short', 
    day: 'numeric',
    year: 'numeric'
  });
};

// Statistics Calculations
export const getWeeklyStats = (date: Date = new Date()): WeeklyStats => {
  const records = getRecords();
  const weekStart = getStartOfWeek(date);
  const weekEnd = getEndOfWeek(date);
  
  const weekRecords = records.filter(r => {
    const recordDate = new Date(r.date);
    return recordDate >= weekStart && recordDate <= weekEnd;
  });
  
  const totalTasks = weekRecords.reduce((sum, r) => sum + r.totalCount, 0);
  const completedTasks = weekRecords.reduce((sum, r) => sum + r.completedCount, 0);
  
  return {
    weekStart: weekStart.toISOString(),
    weekEnd: weekEnd.toISOString(),
    totalTasks,
    completedTasks,
    completionRate: totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0,
    dailyBreakdown: weekRecords
  };
};

export const getMonthlyStats = (month: number, year: number): MonthlyStats => {
  const records = getRecords();
  
  const monthRecords = records.filter(r => {
    const recordDate = new Date(r.date);
    return recordDate.getMonth() === month && recordDate.getFullYear() === year;
  });
  
  const totalTasks = monthRecords.reduce((sum, r) => sum + r.totalCount, 0);
  const completedTasks = monthRecords.reduce((sum, r) => sum + r.completedCount, 0);
  
  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'];
  
  return {
    month: monthNames[month],
    year,
    totalTasks,
    completedTasks,
    completionRate: totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0,
    weeklyBreakdown: []
  };
};

export const getYearlyStats = (year: number): YearlyStats => {
  const monthlyBreakdown: MonthlyStats[] = [];
  
  for (let month = 0; month < 12; month++) {
    monthlyBreakdown.push(getMonthlyStats(month, year));
  }
  
  const totalTasks = monthlyBreakdown.reduce((sum, m) => sum + m.totalTasks, 0);
  const completedTasks = monthlyBreakdown.reduce((sum, m) => sum + m.completedTasks, 0);
  
  return {
    year,
    totalTasks,
    completedTasks,
    completionRate: totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0,
    monthlyBreakdown
  };
};

export const getTodayRecord = (): DailyRecord | null => {
  const today = new Date().toISOString().split('T')[0];
  const records = getRecords();
  return records.find(r => r.date === today) || null;
};

// Export Functions
export const exportToJSON = (data: unknown, filename: string): void => {
  const jsonString = JSON.stringify(data, null, 2);
  const blob = new Blob([jsonString], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const exportToCSV = (records: DailyRecord[], filename: string): void => {
  const headers = ['Date', 'Total Tasks', 'Completed Tasks', 'Completion Rate'];
  const rows = records.map(r => [
    r.date,
    r.totalCount.toString(),
    r.completedCount.toString(),
    `${r.completionRate.toFixed(1)}%`
  ]);
  
  const csvContent = [headers, ...rows].map(row => row.join(',')).join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
