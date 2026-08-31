import { Box, HStack, Text } from '@gluestack-ui/themed';

import { priorityLabels, priorityWeight } from '@/src/lib/status';
import { ramp } from '@/src/theme';
import type { TodoPriority } from '@/src/lib/types';

/** Three dots, filled to match the priority. Reads clearly without colour. */
export function PriorityMeter({ priority, showLabel = true }: { priority: TodoPriority; showLabel?: boolean }) {
  const filled = priorityWeight[priority];

  return (
    <HStack alignItems="center" space="xs">
      <HStack space="xs" alignItems="center">
        {[1, 2, 3].map((step) => (
          <Box
            key={step}
            w={6}
            h={6}
            rounded="$full"
            bg={step <= filled ? ramp[950] : 'transparent'}
            borderWidth={1}
            borderColor={step <= filled ? ramp[950] : ramp[300]}
          />
        ))}
      </HStack>
      {showLabel ? (
        <Text fontSize={11} color={ramp[500]} fontWeight="$medium">
          {priorityLabels[priority]}
        </Text>
      ) : null}
    </HStack>
  );
}
