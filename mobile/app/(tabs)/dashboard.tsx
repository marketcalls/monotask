import { Box, HStack, Pressable, Text, VStack } from '@gluestack-ui/themed';
import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ActivityChart, StatusBar } from '@/src/components/Charts';
import { PriorityMeter } from '@/src/components/PriorityMeter';
import { Card, EmptyState, SectionHeading, StatTile } from '@/src/components/Surface';
import { TodoCard } from '@/src/components/TodoCard';
import { formatRelative } from '@/src/lib/dates';
import { PRIORITIES, STATUSES, priorityLabels, statusStyles } from '@/src/lib/status';
import { useAuth } from '@/src/store/auth';
import { useTodos } from '@/src/store/todos';
import { ramp } from '@/src/theme';

export default function DashboardScreen() {
  const { user } = useAuth();
  const { todos, metrics, loading, refreshing, error, refresh, updateTodo } = useTodos();
  const router = useRouter();

  // The three most recently touched open tasks, as a "pick this up next" list.
  const upNext = useMemo(
    () =>
      todos
        .filter((todo) => todo.status !== 'completed')
        .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())
        .slice(0, 3),
    [todos],
  );

  const firstName = user?.full_name?.split(' ')[0] ?? 'there';

  if (loading && !metrics) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: ramp[0] }} edges={['top']}>
        <Box flex={1} alignItems="center" justifyContent="center">
          <ActivityIndicator color={ramp[950]} />
        </Box>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: ramp[0] }} edges={['top']}>
      <ScrollView
        contentContainerStyle={{ padding: 20, paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => refresh({ silent: true })}
            tintColor={ramp[950]}
            colors={[ramp[950]]}
          />
        }
      >
        <VStack space="xl">
          <VStack space="xs">
            <Text fontSize={12} fontWeight="$bold" letterSpacing={1.2} color={ramp[400]} textTransform="uppercase">
              Dashboard
            </Text>
            <Text fontSize={26} fontWeight="$bold" color={ramp[950]} letterSpacing={-0.5}>
              Hello, {firstName}
            </Text>
            {metrics ? (
              <Text fontSize={14} color={ramp[500]}>
                {metrics.total === 0
                  ? 'Nothing tracked yet. Add your first task.'
                  : `${metrics.completed} of ${metrics.total} tasks complete.`}
              </Text>
            ) : null}
          </VStack>

          {error ? (
            <Box bg={ramp[100]} borderColor={ramp[400]} borderWidth={1} rounded="$lg" px="$3.5" py="$3">
              <Text fontSize={13} color={ramp[900]} lineHeight={18}>
                {error}
              </Text>
            </Box>
          ) : null}

          {metrics ? (
            <>
              <HStack space="sm">
                <StatTile value={metrics.total} label="Total" />
                <StatTile value={metrics.completed} label="Done" emphasis />
                <StatTile value={`${metrics.completion_rate}%`} label="Rate" />
              </HStack>

              <Card>
                <SectionHeading title="Breakdown by status" />
                <VStack space="md">
                  <StatusBar counts={metrics.by_status} />
                  <VStack space="sm">
                    {STATUSES.map((status) => {
                      const entry = metrics.by_status.find((item) => item.status === status);
                      const count = entry?.count ?? 0;
                      const style = statusStyles[status];
                      const share = metrics.total ? Math.round((count / metrics.total) * 100) : 0;

                      return (
                        <HStack key={status} alignItems="center" justifyContent="space-between">
                          <HStack alignItems="center" space="sm" flex={1}>
                            <Box
                              w={11}
                              h={11}
                              rounded="$xs"
                              bg={style.bg}
                              borderWidth={1}
                              borderColor={style.border}
                              borderStyle={style.borderStyle}
                            />
                            <Text fontSize={14} color={ramp[800]}>
                              {style.label}
                            </Text>
                          </HStack>
                          <HStack alignItems="baseline" space="xs">
                            <Text fontSize={15} fontWeight="$bold" color={ramp[950]}>
                              {count}
                            </Text>
                            <Text fontSize={11} color={ramp[400]}>
                              {share}%
                            </Text>
                          </HStack>
                        </HStack>
                      );
                    })}
                  </VStack>
                </VStack>
              </Card>

              <HStack space="sm">
                <StatTile
                  value={metrics.overdue}
                  label="Overdue"
                  hint={metrics.overdue === 0 ? 'All clear' : 'Past the due date'}
                />
                <StatTile
                  value={metrics.due_today}
                  label="Due today"
                  hint={metrics.due_today === 0 ? 'Nothing scheduled' : 'Still open'}
                />
                <StatTile
                  value={metrics.current_streak_days}
                  label="Streak"
                  hint={metrics.current_streak_days === 1 ? 'day' : 'days'}
                />
              </HStack>

              <Card>
                <SectionHeading title="Last 7 days" />
                <ActivityChart data={metrics.last_7_days} />
              </Card>

              <Card>
                <SectionHeading title="By priority" />
                <VStack space="md">
                  {PRIORITIES.slice()
                    .reverse()
                    .map((priority) => {
                      const entry = metrics.by_priority.find((item) => item.priority === priority);
                      const count = entry?.count ?? 0;
                      const share = metrics.total ? count / metrics.total : 0;

                      return (
                        <VStack key={priority} space="xs">
                          <HStack justifyContent="space-between" alignItems="center">
                            <HStack space="sm" alignItems="center">
                              <PriorityMeter priority={priority} showLabel={false} />
                              <Text fontSize={14} color={ramp[800]}>
                                {priorityLabels[priority]}
                              </Text>
                            </HStack>
                            <Text fontSize={14} fontWeight="$semibold" color={ramp[950]}>
                              {count}
                            </Text>
                          </HStack>
                          <Box h={6} bg={ramp[100]} rounded="$full" overflow="hidden">
                            <Box h={6} w={`${Math.round(share * 100)}%`} bg={ramp[950]} rounded="$full" />
                          </Box>
                        </VStack>
                      );
                    })}
                </VStack>
              </Card>
            </>
          ) : null}

          <VStack space="sm">
            <SectionHeading
              title="Up next"
              action={
                <Pressable onPress={() => router.push('/(tabs)/todos')} accessibilityRole="button">
                  <Text fontSize={12} fontWeight="$bold" color={ramp[950]} textDecorationLine="underline">
                    View all
                  </Text>
                </Pressable>
              }
            />

            {upNext.length === 0 ? (
              <Card>
                <EmptyState
                  title="Nothing open"
                  body="Every task is either finished or waiting to be created. Head to the Tasks tab to add one."
                />
              </Card>
            ) : (
              <VStack space="sm">
                {upNext.map((todo) => (
                  <TodoCard
                    key={todo.id}
                    todo={todo}
                    onPress={() => router.push('/(tabs)/todos')}
                    onToggle={() => updateTodo(todo.id, { status: 'completed' })}
                  />
                ))}
              </VStack>
            )}
          </VStack>

          {metrics && metrics.total > 0 ? (
            <Text fontSize={11} color={ramp[400]} textAlign="center">
              Updated {formatRelative(new Date().toISOString())}
            </Text>
          ) : null}
        </VStack>
      </ScrollView>
    </SafeAreaView>
  );
}
