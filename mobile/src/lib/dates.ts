/** The API sends naive UTC timestamps; append Z so they parse as UTC. */
export function parseApiDate(value: string | null | undefined): Date | null {
  if (!value) return null;
  const normalised = /(Z|[+-]\d{2}:?\d{2})$/.test(value) ? value : `${value}Z`;
  const date = new Date(normalised);
  return Number.isNaN(date.getTime()) ? null : date;
}

const DAY = 24 * 60 * 60 * 1000;

function startOfDay(date: Date): Date {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

export function formatDueDate(value: string | null | undefined): string | null {
  const date = parseApiDate(value);
  if (!date) return null;

  const days = Math.round((startOfDay(date).getTime() - startOfDay(new Date()).getTime()) / DAY);

  if (days === 0) return 'Due today';
  if (days === 1) return 'Due tomorrow';
  if (days === -1) return 'Due yesterday';
  if (days < 0) return `${Math.abs(days)} days overdue`;
  if (days <= 7) return `Due in ${days} days`;

  return `Due ${date.toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}`;
}

export function isOverdue(value: string | null | undefined): boolean {
  const date = parseApiDate(value);
  return date !== null && date.getTime() < Date.now();
}

export function formatRelative(value: string | null | undefined): string {
  const date = parseApiDate(value);
  if (!date) return '';

  const diff = Date.now() - date.getTime();
  const minutes = Math.round(diff / 60000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;

  const days = Math.round(hours / 24);
  if (days < 7) return `${days}d ago`;

  return date.toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
}

/** Short weekday initial for the activity chart, from a YYYY-MM-DD string. */
export function weekdayInitial(isoDate: string): string {
  const [year, month, day] = isoDate.split('-').map(Number);
  const date = new Date(year, (month ?? 1) - 1, day ?? 1);
  return date.toLocaleDateString(undefined, { weekday: 'short' }).slice(0, 1).toUpperCase();
}

/** Add days to today and return an ISO instant the API accepts. */
export function isoDaysFromNow(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(18, 0, 0, 0);
  return date.toISOString();
}

/** Local YYYY-MM-DD key, used to group todos by the day they are due. */
export function dateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** Day key for a todo's due date, or null when it is unscheduled. */
export function dueDateKey(value: string | null | undefined): string | null {
  const date = parseApiDate(value);
  return date ? dateKey(date) : null;
}

/** An ISO instant for a chosen calendar day, defaulted to 18:00 local time. */
export function isoForDay(date: Date): string {
  const copy = new Date(date);
  copy.setHours(18, 0, 0, 0);
  return copy.toISOString();
}

export interface CalendarCell {
  date: Date;
  key: string;
  inMonth: boolean;
  isToday: boolean;
}

/**
 * Six rows of seven days covering the given month, padded with the trailing and
 * leading days of the neighbouring months so the grid is always rectangular.
 * Weeks start on Monday.
 */
export function buildMonthGrid(year: number, month: number): CalendarCell[] {
  const first = new Date(year, month, 1);
  // getDay() is Sunday-based; shift so Monday is 0.
  const offset = (first.getDay() + 6) % 7;

  const start = new Date(year, month, 1 - offset);
  const todayKey = dateKey(new Date());

  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + index);
    const key = dateKey(date);
    return {
      date,
      key,
      inMonth: date.getMonth() === month,
      isToday: key === todayKey,
    };
  });
}

export const WEEKDAY_LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export function monthLabel(year: number, month: number): string {
  return new Date(year, month, 1).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
}

export function longDayLabel(date: Date): string {
  return date.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' });
}
