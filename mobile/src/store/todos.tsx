/**
 * Todo + metrics state shared by the dashboard and the list, so that editing a
 * task on one screen immediately corrects the numbers on the other.
 */

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

import { api } from '@/src/api/client';
import type { Metrics, Todo, TodoInput } from '@/src/lib/types';
import { useAuth } from './auth';

interface TodosState {
  todos: Todo[];
  metrics: Metrics | null;
  loading: boolean;
  refreshing: boolean;
  error: string | null;
  refresh: (options?: { silent?: boolean }) => Promise<void>;
  createTodo: (input: TodoInput) => Promise<void>;
  updateTodo: (id: number, input: Partial<TodoInput>) => Promise<void>;
  deleteTodo: (id: number) => Promise<void>;
}

const TodosContext = createContext<TodosState | undefined>(undefined);

export function TodosProvider({ children }: { children: React.ReactNode }) {
  const { token } = useAuth();

  const [todos, setTodos] = useState<Todo[]>([]);
  const [metrics, setMetrics] = useState<Metrics | null>(null);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Guards against a slow response from a previous account overwriting newer data.
  const requestId = useRef(0);

  const refresh = useCallback(
    async ({ silent = false }: { silent?: boolean } = {}) => {
      if (!token) {
        setTodos([]);
        setMetrics(null);
        return;
      }

      const id = ++requestId.current;
      if (silent) setRefreshing(true);
      else setLoading(true);

      try {
        const [nextTodos, nextMetrics] = await Promise.all([api.listTodos(token), api.metrics(token)]);
        if (id !== requestId.current) return;
        setTodos(nextTodos);
        setMetrics(nextMetrics);
        setError(null);
      } catch (err) {
        if (id !== requestId.current) return;
        setError(err instanceof Error ? err.message : 'Something went wrong');
      } finally {
        if (id === requestId.current) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    [token],
  );

  useEffect(() => {
    if (token) {
      void refresh();
    } else {
      setTodos([]);
      setMetrics(null);
      setError(null);
    }
  }, [token, refresh]);

  /**
   * After a write, only the metrics need re-fetching: the mutation response
   * already carries the authoritative todo. Re-listing every todo as well
   * doubled the round trips for no new information, which is invisible on
   * localhost and painful over a tunnel.
   *
   * Rapid taps coalesce into one request rather than queueing up.
   */
  const metricsTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const scheduleMetricsRefresh = useCallback(() => {
    if (!token) return;
    if (metricsTimer.current) clearTimeout(metricsTimer.current);

    metricsTimer.current = setTimeout(() => {
      metricsTimer.current = null;
      api
        .metrics(token)
        .then(setMetrics)
        .catch(() => {
          // A stale counter is not worth interrupting the user for.
        });
    }, 400);
  }, [token]);

  useEffect(() => () => {
    if (metricsTimer.current) clearTimeout(metricsTimer.current);
  }, []);

  const createTodo = useCallback(
    async (input: TodoInput) => {
      if (!token) return;
      const created = await api.createTodo(token, input);
      setTodos((current) => [created, ...current]);
      scheduleMetricsRefresh();
    },
    [token, scheduleMetricsRefresh],
  );

  const updateTodo = useCallback(
    async (id: number, input: Partial<TodoInput>) => {
      if (!token) return;

      // Paint the change straight away, then reconcile with the server. Over a
      // high-latency link this is the difference between a tap that feels
      // instant and one that appears to hang for a second.
      let previous: Todo | undefined;
      setTodos((current) =>
        current.map((todo) => {
          if (todo.id !== id) return todo;
          previous = todo;
          return { ...todo, ...input } as Todo;
        }),
      );

      try {
        const updated = await api.updateTodo(token, id, input);
        setTodos((current) => current.map((todo) => (todo.id === id ? updated : todo)));
        scheduleMetricsRefresh();
      } catch (err) {
        if (previous) {
          const restored = previous;
          setTodos((current) => current.map((todo) => (todo.id === id ? restored : todo)));
        }
        throw err;
      }
    },
    [token, scheduleMetricsRefresh],
  );

  const deleteTodo = useCallback(
    async (id: number) => {
      if (!token) return;
      const previous = todos;
      setTodos((current) => current.filter((todo) => todo.id !== id));
      try {
        await api.deleteTodo(token, id);
        scheduleMetricsRefresh();
      } catch (err) {
        setTodos(previous);
        throw err;
      }
    },
    [token, todos, scheduleMetricsRefresh],
  );

  const value = useMemo<TodosState>(
    () => ({ todos, metrics, loading, refreshing, error, refresh, createTodo, updateTodo, deleteTodo }),
    [todos, metrics, loading, refreshing, error, refresh, createTodo, updateTodo, deleteTodo],
  );

  return <TodosContext.Provider value={value}>{children}</TodosContext.Provider>;
}

export function useTodos(): TodosState {
  const context = useContext(TodosContext);
  if (!context) {
    throw new Error('useTodos must be used inside a TodosProvider');
  }
  return context;
}
