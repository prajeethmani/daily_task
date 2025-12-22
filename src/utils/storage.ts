import { DailyRecord, MonthlyStats, Task, WeeklyStats, YearlyStats } from '@/types';
import { createDefaultStreak, getTodayDateString, updateOverallStreak, updateTaskStreak, validateStreaks } from './streaks';

const TASKS_KEY = 'dailytask_tasks';
const RECORDS_KEY = 'dailytask_records';

// Get user-specific storage key
const getUserKey = (baseKey: string, userId?: string): string => {
  if (userId) {
    return `${baseKey}_${userId}`;
  }
  return baseKey;
};

// Task CRUD Operations
export const getTasks = (userId?: string): Task[] => {
  if (typeof window === 'undefined') return [];
  const key = getUserKey(TASKS_KEY, userId);
  const tasks = localStorage.getItem(key);
  if (tasks) {
    const parsedTasks = JSON.parse(tasks);
    // Ensure all tasks have streak property and validate streaks
    const tasksWithStreaks = parsedTasks.map((task: Task) => ({
      ...task,
      streak: task.streak || createDefaultStreak()
    }));
    return validateStreaks(tasksWithStreaks);
  }
  return [];
};

export const saveTasks = (tasks: Task[], userId?: string): void => {
  if (typeof window === 'undefined') return;
  const key = getUserKey(TASKS_KEY, userId);
  localStorage.setItem(key, JSON.stringify(tasks));
  
  // Update overall streak
  const today = getTodayDateString();
  const hasCompletedToday = tasks.some(t => 
    t.completed && t.completedAt && t.completedAt.startsWith(today)
  );
  updateOverallStreak(hasCompletedToday);
};

export const addTask = (task: Task, userId?: string): Task[] => {
  const tasks = getTasks(userId);
  // Ensure task has streak
  const taskWithStreak = {
    ...task,
    streak: task.streak || createDefaultStreak()
  };
  tasks.push(taskWithStreak);
  saveTasks(tasks, userId);
  return tasks;
};

export const updateTask = (updatedTask: Task, userId?: string): Task[] => {
  const tasks = getTasks(userId);
  const index = tasks.findIndex(t => t.id === updatedTask.id);
  if (index !== -1) {
    tasks[index] = updatedTask;
    saveTasks(tasks, userId);
  }
  return tasks;
};

export const deleteTask = (taskId: string, userId?: string): Task[] => {
  const tasks = getTasks(userId).filter(t => t.id !== taskId);
  saveTasks(tasks, userId);
  return tasks;
};

export const toggleTaskComplete = (taskId: string, userId?: string): Task[] => {
  const tasks = getTasks(userId);
  const task = tasks.find(t => t.id === taskId);
  if (task) {
    const wasCompleted = task.completed;
    task.completed = !wasCompleted;
    task.completedAt = task.completed ? new Date().toISOString() : undefined;
    
    // Update streak
    task.streak = updateTaskStreak(task, task.completed);
    
    saveTasks(tasks, userId);
  }
  return tasks;
};

// Records Operations
export const getRecords = (userId?: string): DailyRecord[] => {
  if (typeof window === 'undefined') return [];
  const key = getUserKey(RECORDS_KEY, userId);
  const records = localStorage.getItem(key);
  return records ? JSON.parse(records) : [];
};

export const saveRecords = (records: DailyRecord[], userId?: string): void => {
  if (typeof window === 'undefined') return;
  const key = getUserKey(RECORDS_KEY, userId);
  localStorage.setItem(key, JSON.stringify(records));
};

export const saveDailyRecord = (tasks: Task[], userId?: string): void => {
  const today = new Date().toISOString().split('T')[0];
  const records = getRecords(userId);
  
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
  
  saveRecords(records, userId);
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

export const exportToPDF = (tasks: Task[], records: DailyRecord[], filename: string): void => {
  const today = new Date().toLocaleDateString('en-US', { 
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' 
  });
  
  const completedTasks = tasks.filter(t => t.completed);
  const pendingTasks = tasks.filter(t => !t.completed);
  const completionRate = tasks.length > 0 ? ((completedTasks.length / tasks.length) * 100).toFixed(1) : '0';

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>DailyTask Report</title>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 40px; background: #fff; color: #333; }
        .header { text-align: center; margin-bottom: 30px; padding-bottom: 20px; border-bottom: 2px solid #8b5cf6; }
        .header h1 { color: #8b5cf6; font-size: 28px; margin-bottom: 5px; }
        .header p { color: #666; font-size: 14px; }
        .stats { display: flex; justify-content: space-around; margin-bottom: 30px; padding: 20px; background: #f8f7ff; border-radius: 10px; }
        .stat { text-align: center; }
        .stat-value { font-size: 32px; font-weight: bold; color: #8b5cf6; }
        .stat-label { font-size: 12px; color: #666; text-transform: uppercase; }
        .section { margin-bottom: 25px; }
        .section-title { font-size: 18px; color: #333; margin-bottom: 15px; padding-bottom: 8px; border-bottom: 1px solid #eee; }
        .task { padding: 12px 15px; margin-bottom: 8px; border-radius: 8px; display: flex; align-items: center; gap: 10px; }
        .task-completed { background: #f0fdf4; border-left: 4px solid #22c55e; }
        .task-pending { background: #fef3c7; border-left: 4px solid #f59e0b; }
        .task-title { font-weight: 500; flex: 1; }
        .task-meta { font-size: 11px; color: #888; }
        .badge { padding: 3px 8px; border-radius: 4px; font-size: 10px; font-weight: 600; text-transform: uppercase; }
        .badge-high { background: #fee2e2; color: #dc2626; }
        .badge-medium { background: #fef3c7; color: #d97706; }
        .badge-low { background: #dcfce7; color: #16a34a; }
        .records { margin-top: 30px; }
        .records table { width: 100%; border-collapse: collapse; }
        .records th, .records td { padding: 12px; text-align: left; border-bottom: 1px solid #eee; }
        .records th { background: #f8f7ff; color: #8b5cf6; font-weight: 600; }
        .footer { margin-top: 40px; text-align: center; font-size: 12px; color: #999; }
        @media print { body { padding: 20px; } }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>📋 DailyTask Report</h1>
        <p>${today}</p>
      </div>
      
      <div class="stats">
        <div class="stat">
          <div class="stat-value">${tasks.length}</div>
          <div class="stat-label">Total Tasks</div>
        </div>
        <div class="stat">
          <div class="stat-value">${completedTasks.length}</div>
          <div class="stat-label">Completed</div>
        </div>
        <div class="stat">
          <div class="stat-value">${pendingTasks.length}</div>
          <div class="stat-label">Pending</div>
        </div>
        <div class="stat">
          <div class="stat-value">${completionRate}%</div>
          <div class="stat-label">Completion Rate</div>
        </div>
      </div>

      ${completedTasks.length > 0 ? `
        <div class="section">
          <h2 class="section-title">✅ Completed Tasks (${completedTasks.length})</h2>
          ${completedTasks.map(task => `
            <div class="task task-completed">
              <span class="task-title">${task.title}</span>
              <span class="badge badge-${task.priority}">${task.priority}</span>
              <span class="task-meta">${task.category}</span>
            </div>
          `).join('')}
        </div>
      ` : ''}

      ${pendingTasks.length > 0 ? `
        <div class="section">
          <h2 class="section-title">⏳ Pending Tasks (${pendingTasks.length})</h2>
          ${pendingTasks.map(task => `
            <div class="task task-pending">
              <span class="task-title">${task.title}</span>
              <span class="badge badge-${task.priority}">${task.priority}</span>
              <span class="task-meta">${task.category}</span>
            </div>
          `).join('')}
        </div>
      ` : ''}

      ${records.length > 0 ? `
        <div class="section records">
          <h2 class="section-title">📊 Historical Records (Last ${Math.min(records.length, 10)} days)</h2>
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Total</th>
                <th>Completed</th>
                <th>Rate</th>
              </tr>
            </thead>
            <tbody>
              ${records.slice(-10).reverse().map(r => `
                <tr>
                  <td>${r.date}</td>
                  <td>${r.totalCount}</td>
                  <td>${r.completedCount}</td>
                  <td>${r.completionRate.toFixed(1)}%</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      ` : ''}

      <div class="footer">
        <p>Generated by DailyTask App • ${today}</p>
      </div>
    </body>
    </html>
  `;

  const printWindow = window.open('', '_blank');
  if (printWindow) {
    printWindow.document.write(htmlContent);
    printWindow.document.close();
    setTimeout(() => {
      printWindow.print();
    }, 250);
  }
};
