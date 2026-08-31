export type TodoStatus = 'pending' | 'inprogress' | 'completed' | 'unattended';
export type TodoPriority = 'low' | 'medium' | 'high';

export interface User {
  id: number;
  email: string;
  full_name: string;
  created_at: string;
}

export interface Todo {
  id: number;
  title: string;
  description: string | null;
  status: TodoStatus;
  priority: TodoPriority;
  due_date: string | null;
  created_at: string;
  updated_at: string;
  completed_at: string | null;
}

export interface TodoInput {
  title: string;
  description?: string | null;
  status?: TodoStatus;
  priority?: TodoPriority;
  due_date?: string | null;
}

export interface DayCount {
  date: string;
  created: number;
  completed: number;
}

export interface Metrics {
  total: number;
  completed: number;
  pending: number;
  inprogress: number;
  unattended: number;
  overdue: number;
  due_today: number;
  completion_rate: number;
  by_status: { status: TodoStatus; count: number }[];
  by_priority: { priority: TodoPriority; count: number }[];
  last_7_days: DayCount[];
  current_streak_days: number;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}
