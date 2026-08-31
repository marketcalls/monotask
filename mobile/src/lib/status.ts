/**
 * A monochrome palette cannot lean on hue to separate the four statuses, so
 * each one gets a distinct fill weight and border treatment instead.
 */

import { ramp } from '@/src/theme';
import type { TodoPriority, TodoStatus } from './types';

export const STATUSES: TodoStatus[] = ['pending', 'inprogress', 'completed', 'unattended'];

export interface StatusStyle {
  label: string;
  short: string;
  bg: string;
  fg: string;
  border: string;
  borderStyle: 'solid' | 'dashed';
}

export const statusStyles: Record<TodoStatus, StatusStyle> = {
  completed: {
    label: 'Completed',
    short: 'Done',
    bg: ramp[950],
    fg: ramp[0],
    border: ramp[950],
    borderStyle: 'solid',
  },
  inprogress: {
    label: 'In progress',
    short: 'Active',
    bg: ramp[600],
    fg: ramp[0],
    border: ramp[600],
    borderStyle: 'solid',
  },
  pending: {
    label: 'Pending',
    short: 'Pending',
    bg: ramp[0],
    fg: ramp[950],
    border: ramp[950],
    borderStyle: 'solid',
  },
  unattended: {
    label: 'Unattended',
    short: 'Stalled',
    bg: ramp[100],
    fg: ramp[500],
    border: ramp[400],
    borderStyle: 'dashed',
  },
};

export const priorityLabels: Record<TodoPriority, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
};

/** Priority reads as a filled-dot meter: high = 3 filled, low = 1. */
export const priorityWeight: Record<TodoPriority, number> = {
  low: 1,
  medium: 2,
  high: 3,
};

export const PRIORITIES: TodoPriority[] = ['low', 'medium', 'high'];
