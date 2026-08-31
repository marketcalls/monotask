/**
 * Small monochrome charts built from plain views. In a black and white palette
 * series are separated by fill weight rather than hue, so the legend maps each
 * shade to its meaning.
 */

import { Box, HStack, Text, VStack } from '@gluestack-ui/themed';

import { statusStyles } from '@/src/lib/status';
import { weekdayInitial } from '@/src/lib/dates';
import { ramp } from '@/src/theme';
import type { DayCount, TodoStatus } from '@/src/lib/types';

const BAR_AREA = 76;

/** Grouped bars: created (light) against completed (dark) for the last week. */
export function ActivityChart({ data }: { data: DayCount[] }) {
  const peak = Math.max(1, ...data.map((day) => Math.max(day.created, day.completed)));

  return (
    <VStack space="sm">
      <HStack justifyContent="space-between" alignItems="flex-end" h={BAR_AREA + 22}>
        {data.map((day) => (
          <VStack key={day.date} alignItems="center" space="xs" flex={1}>
            <HStack alignItems="flex-end" space="xs" h={BAR_AREA}>
              <Box
                w={9}
                h={Math.max(2, (day.created / peak) * BAR_AREA)}
                bg={ramp[200]}
                borderTopLeftRadius={3}
                borderTopRightRadius={3}
              />
              <Box
                w={9}
                h={Math.max(2, (day.completed / peak) * BAR_AREA)}
                bg={ramp[950]}
                borderTopLeftRadius={3}
                borderTopRightRadius={3}
              />
            </HStack>
            <Text fontSize={10} color={ramp[500]}>
              {weekdayInitial(day.date)}
            </Text>
          </VStack>
        ))}
      </HStack>

      <HStack space="md" justifyContent="center">
        <LegendSwatch color={ramp[200]} label="Created" />
        <LegendSwatch color={ramp[950]} label="Completed" />
      </HStack>
    </VStack>
  );
}

function LegendSwatch({ color, label }: { color: string; label: string }) {
  return (
    <HStack alignItems="center" space="xs">
      <Box w={9} h={9} rounded="$xs" bg={color} borderWidth={1} borderColor={ramp[300]} />
      <Text fontSize={11} color={ramp[500]}>
        {label}
      </Text>
    </HStack>
  );
}

/** A single stacked bar showing how the workload splits across statuses. */
export function StatusBar({ counts }: { counts: { status: TodoStatus; count: number }[] }) {
  const total = counts.reduce((sum, item) => sum + item.count, 0);

  if (total === 0) {
    return (
      <Box h={10} rounded="$full" bg={ramp[100]} borderWidth={1} borderColor={ramp[200]} />
    );
  }

  const visible = counts.filter((item) => item.count > 0);

  return (
    <HStack h={10} rounded="$full" overflow="hidden" borderWidth={1} borderColor={ramp[200]}>
      {visible.map((item, index) => {
        const style = statusStyles[item.status];
        return (
          <Box
            key={item.status}
            flex={item.count}
            bg={style.bg}
            borderLeftWidth={index === 0 ? 0 : 1}
            borderColor={ramp[200]}
          />
        );
      })}
    </HStack>
  );
}
