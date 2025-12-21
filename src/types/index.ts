export interface Task {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  createdAt: string;
  completedAt?: string;
  category: TaskCategory;
  priority: TaskPriority;
  recurring: boolean;
  recurringPattern?: RecurringPattern;
}

export type TaskCategory = 
  | 'work' 
  | 'personal' 
  | 'health' 
  | 'learning' 
  | 'shopping' 
  | 'other';

export type TaskPriority = 'low' | 'medium' | 'high';

export type RecurringPattern = 'daily' | 'weekly' | 'monthly';

export interface DailyRecord {
  date: string;
  tasks: Task[];
  completedCount: number;
  totalCount: number;
  completionRate: number;
}

export interface TaskStats {
  daily: DailyRecord[];
  weekly: WeeklyStats;
  monthly: MonthlyStats;
  yearly: YearlyStats;
}

export interface WeeklyStats {
  weekStart: string;
  weekEnd: string;
  totalTasks: number;
  completedTasks: number;
  completionRate: number;
  dailyBreakdown: DailyRecord[];
}

export interface MonthlyStats {
  month: string;
  year: number;
  totalTasks: number;
  completedTasks: number;
  completionRate: number;
  weeklyBreakdown: WeeklyStats[];
}

export interface YearlyStats {
  year: number;
  totalTasks: number;
  completedTasks: number;
  completionRate: number;
  monthlyBreakdown: MonthlyStats[];
}

export interface Quote {
  text: string;
  author: string;
}

export type ViewMode = 'tasks' | 'analytics' | 'settings';
export type TimeFilter = 'day' | 'week' | 'month' | 'year';
