/**
 * Monochrome month grid.
 *
 * Each day can carry markers describing the todos due on it. Because there is
 * no colour to lean on, a day's workload is drawn as up to three dots that
 * reuse the status fill language: solid black for completed, dark grey for in
 * progress, outlined for pending, and a dashed ring for unattended.
 */

import { Box, HStack, Pressable, Text, VStack } from '@gluestack-ui/themed';

import { WEEKDAY_LABELS, buildMonthGrid, dateKey, monthLabel } from '@/src/lib/dates';
import { statusStyles } from '@/src/lib/status';
import { ramp } from '@/src/theme';
import type { TodoStatus } from '@/src/lib/types';

export interface DayMarkers {
  /** Statuses of the todos due that day, in display order. */
  statuses: TodoStatus[];
  total: number;
}

interface Props {
  year: number;
  month: number;
  selectedKey: string | null;
  markers: Record<string, DayMarkers>;
  onSelect: (date: Date) => void;
  onChangeMonth: (year: number, month: number) => void;
  /** Hides the dot markers when the calendar is only used to pick a date. */
  compact?: boolean;
}

export function MonthCalendar({
  year,
  month,
  selectedKey,
  markers,
  onSelect,
  onChangeMonth,
  compact = false,
}: Props) {
  const cells = buildMonthGrid(year, month);

  function step(delta: number) {
    const next = new Date(year, month + delta, 1);
    onChangeMonth(next.getFullYear(), next.getMonth());
  }

  return (
    <VStack space="sm">
      <HStack alignItems="center" justifyContent="space-between">
        <ArrowButton direction="left" onPress={() => step(-1)} />
        <Text fontSize={15} fontWeight="$bold" color={ramp[950]}>
          {monthLabel(year, month)}
        </Text>
        <ArrowButton direction="right" onPress={() => step(1)} />
      </HStack>

      <HStack>
        {WEEKDAY_LABELS.map((label, index) => (
          <Box key={`${label}-${index}`} flex={1} alignItems="center" py="$1">
            <Text fontSize={10} fontWeight="$bold" color={ramp[400]} letterSpacing={0.5}>
              {label}
            </Text>
          </Box>
        ))}
      </HStack>

      <VStack space="xs">
        {[0, 1, 2, 3, 4, 5].map((row) => (
          <HStack key={row}>
            {cells.slice(row * 7, row * 7 + 7).map((cell) => {
              const selected = cell.key === selectedKey;
              const marker = markers[cell.key];

              return (
                <Pressable
                  key={cell.key}
                  flex={1}
                  onPress={() => onSelect(cell.date)}
                  accessibilityRole="button"
                  accessibilityLabel={cell.date.toDateString()}
                  accessibilityState={{ selected }}
                >
                  <VStack alignItems="center" py="$1">
                    <Box
                      w={32}
                      h={32}
                      rounded="$full"
                      alignItems="center"
                      justifyContent="center"
                      bg={selected ? ramp[950] : 'transparent'}
                      borderWidth={!selected && cell.isToday ? 1 : 0}
                      borderColor={ramp[950]}
                    >
                      <Text
                        fontSize={13}
                        fontWeight={selected || cell.isToday ? '$bold' : '$normal'}
                        color={selected ? ramp[0] : cell.inMonth ? ramp[900] : ramp[300]}
                      >
                        {cell.date.getDate()}
                      </Text>
                    </Box>

                    {compact ? (
                      <Box h={6} />
                    ) : (
                      <HStack h={6} space="xs" alignItems="center" justifyContent="center" mt="$0.5">
                        {marker
                          ? marker.statuses.slice(0, 3).map((status, index) => {
                              const style = statusStyles[status];
                              return (
                                <Box
                                  key={`${cell.key}-${index}`}
                                  w={4}
                                  h={4}
                                  rounded="$full"
                                  bg={style.bg}
                                  borderWidth={1}
                                  borderColor={style.border}
                                  borderStyle={style.borderStyle}
                                />
                              );
                            })
                          : null}
                      </HStack>
                    )}
                  </VStack>
                </Pressable>
              );
            })}
          </HStack>
        ))}
      </VStack>
    </VStack>
  );
}

function ArrowButton({ direction, onPress }: { direction: 'left' | 'right'; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={10}
      accessibilityRole="button"
      accessibilityLabel={direction === 'left' ? 'Previous month' : 'Next month'}
    >
      <Box
        w={32}
        h={32}
        rounded="$full"
        borderWidth={1}
        borderColor={ramp[300]}
        alignItems="center"
        justifyContent="center"
      >
        <Text fontSize={14} color={ramp[900]} lineHeight={16}>
          {direction === 'left' ? '‹' : '›'}
        </Text>
      </Box>
    </Pressable>
  );
}

/** Groups todos into per-day markers keyed by local date. */
export function buildMarkers(
  entries: { key: string | null; status: TodoStatus }[],
): Record<string, DayMarkers> {
  const markers: Record<string, DayMarkers> = {};

  for (const entry of entries) {
    if (!entry.key) continue;
    const existing = markers[entry.key] ?? { statuses: [], total: 0 };
    existing.statuses.push(entry.status);
    existing.total += 1;
    markers[entry.key] = existing;
  }

  return markers;
}

export { dateKey };
