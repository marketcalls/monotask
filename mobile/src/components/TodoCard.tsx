import { Box, HStack, Pressable, Text, VStack } from '@gluestack-ui/themed';

import { formatDueDate, isOverdue } from '@/src/lib/dates';
import { ramp } from '@/src/theme';
import type { Todo } from '@/src/lib/types';
import { PriorityMeter } from './PriorityMeter';
import { StatusPill } from './StatusPill';

interface Props {
  todo: Todo;
  onPress: () => void;
  onToggle: () => void;
}

export function TodoCard({ todo, onPress, onToggle }: Props) {
  const done = todo.status === 'completed';
  const due = formatDueDate(todo.due_date);
  const overdue = !done && isOverdue(todo.due_date);

  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`Open ${todo.title}`}>
      {({ pressed }: { pressed: boolean }) => (
        <Box
          bg={pressed ? ramp[50] : ramp[0]}
          borderWidth={1}
          borderColor={ramp[200]}
          rounded="$xl"
          p="$3.5"
        >
          <HStack space="md" alignItems="flex-start">
            <Pressable
              onPress={onToggle}
              hitSlop={10}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: done }}
              accessibilityLabel={done ? 'Mark as pending' : 'Mark as completed'}
            >
              <Box
                w={22}
                h={22}
                rounded="$md"
                mt="$0.5"
                borderWidth={1.5}
                borderColor={done ? ramp[950] : ramp[300]}
                bg={done ? ramp[950] : 'transparent'}
                alignItems="center"
                justifyContent="center"
              >
                {done ? (
                  <Text color={ramp[0]} fontSize={12} lineHeight={14} fontWeight="$bold">
                    {'\u2713'}
                  </Text>
                ) : null}
              </Box>
            </Pressable>

            <VStack flex={1} space="xs">
              <Text
                fontSize={15}
                fontWeight="$semibold"
                color={done ? ramp[400] : ramp[950]}
                textDecorationLine={done ? 'line-through' : 'none'}
                numberOfLines={2}
              >
                {todo.title}
              </Text>

              {todo.description ? (
                <Text fontSize={13} color={ramp[500]} numberOfLines={2} lineHeight={18}>
                  {todo.description}
                </Text>
              ) : null}

              <HStack alignItems="center" space="sm" flexWrap="wrap" mt="$1">
                <StatusPill status={todo.status} size="sm" />
                <PriorityMeter priority={todo.priority} showLabel={false} />
                {due ? (
                  <HStack alignItems="center" space="xs">
                    {overdue ? <Box w={5} h={5} rounded="$full" bg={ramp[950]} /> : null}
                    <Text
                      fontSize={11}
                      color={overdue ? ramp[950] : ramp[500]}
                      fontWeight={overdue ? '$bold' : '$normal'}
                    >
                      {due}
                    </Text>
                  </HStack>
                ) : null}
              </HStack>
            </VStack>
          </HStack>
        </Box>
      )}
    </Pressable>
  );
}
