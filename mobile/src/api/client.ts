/**
 * Thin fetch wrapper around the FastAPI backend.
 *
 * Expo Go runs on a physical phone, so "localhost" means the phone itself.
 * The dev server already knows the developer machine's LAN address, so we
 * reuse it and just swap the port. Set EXPO_PUBLIC_API_URL to override.
 */

import Constants from 'expo-constants';
import { Platform } from 'react-native';

import type { AuthResponse, Metrics, Todo, TodoInput, TodoStatus, User } from '@/src/lib/types';

const API_PORT = 8000;

function resolveBaseUrl(): string {
  const configured = process.env.EXPO_PUBLIC_API_URL;
  if (configured) {
    return configured.replace(/\/+$/, '');
  }

  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    // A production web build is served by the API process itself, so the page
    // origin already is the API. This is what makes a single forwarded port
    // (or a dev tunnel) enough to hand the app to other people.
    if (!__DEV__) {
      return window.location.origin.replace(/\/+$/, '');
    }
    // In development Metro serves the page on 8081 while the API is on 8000.
    return `${window.location.protocol}//${window.location.hostname}:${API_PORT}`;
  }

  // "192.168.1.20:8081" while connected through Expo Go.
  const hostUri =
    Constants.expoConfig?.hostUri ??
    (Constants as unknown as { expoGoConfig?: { debuggerHost?: string } }).expoGoConfig?.debuggerHost;

  const host = hostUri?.split(':')[0];
  if (host && host !== 'localhost' && host !== '127.0.0.1') {
    return `http://${host}:${API_PORT}`;
  }

  // Android emulators reach the host machine through a dedicated alias.
  if (Platform.OS === 'android') {
    return `http://10.0.2.2:${API_PORT}`;
  }
  return `http://127.0.0.1:${API_PORT}`;
}

export const API_BASE_URL = resolveBaseUrl();

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

/** FastAPI returns validation problems as a list of objects; flatten to a line. */
function readErrorDetail(body: unknown, fallback: string): string {
  if (typeof body === 'string' && body.trim()) return body;

  if (body && typeof body === 'object' && 'detail' in body) {
    const detail = (body as { detail: unknown }).detail;
    if (typeof detail === 'string') return detail;

    if (Array.isArray(detail)) {
      const messages = detail
        .map((item) => (item && typeof item === 'object' && 'msg' in item ? String((item as any).msg) : null))
        .filter(Boolean);
      if (messages.length) return messages.join('\n');
    }
  }
  return fallback;
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: unknown;
  token?: string | null;
  signal?: AbortSignal;
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, token, signal } = options;

  const headers: Record<string, string> = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
    });
  } catch (error) {
    if ((error as Error)?.name === 'AbortError') throw error;
    throw new ApiError(
      `Cannot reach the server at ${API_BASE_URL}. Check that the backend is running and that the phone is on the same network.`,
      0,
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const raw = await response.text();
  let parsed: unknown = raw;
  if (raw) {
    try {
      parsed = JSON.parse(raw);
    } catch {
      parsed = raw;
    }
  }

  if (!response.ok) {
    throw new ApiError(readErrorDetail(parsed, `Request failed (${response.status})`), response.status);
  }

  return parsed as T;
}

export interface TodoQuery {
  status?: TodoStatus;
  search?: string;
  sort_by?: 'created_at' | 'updated_at' | 'due_date' | 'title';
  order?: 'asc' | 'desc';
}

function toQueryString(query: TodoQuery): string {
  const params = new URLSearchParams();
  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      params.append(key, String(value));
    }
  });
  const serialised = params.toString();
  return serialised ? `?${serialised}` : '';
}

export const api = {
  register: (payload: { email: string; full_name: string; password: string }) =>
    request<AuthResponse>('/auth/register', { method: 'POST', body: payload }),

  login: (payload: { email: string; password: string }) =>
    request<AuthResponse>('/auth/login', { method: 'POST', body: payload }),

  me: (token: string) => request<User>('/auth/me', { token }),

  listTodos: (token: string, query: TodoQuery = {}) =>
    request<Todo[]>(`/todos${toQueryString(query)}`, { token }),

  createTodo: (token: string, payload: TodoInput) =>
    request<Todo>('/todos', { method: 'POST', body: payload, token }),

  updateTodo: (token: string, id: number, payload: Partial<TodoInput>) =>
    request<Todo>(`/todos/${id}`, { method: 'PATCH', body: payload, token }),

  deleteTodo: (token: string, id: number) =>
    request<void>(`/todos/${id}`, { method: 'DELETE', token }),

  metrics: (token: string) => request<Metrics>('/metrics', { token }),
};
