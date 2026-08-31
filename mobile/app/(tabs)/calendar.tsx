import { Box, HStack, Pressable, Text, VStack } from '@gluestack-ui/themed';
import { useMemo, useState } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { MonthCalendar, buildMarkers } from '@/src/components/MonthCalendar';
import { Card, EmptyState, SectionHeading } from '@/src/components/Surface';
import { TodoCard } from '@/src/components/TodoCard';
import { TodoEditor } from '@/src/components/TodoEditor';
import { dateKey, dueDateKey, isoForDay, longDayLabel } from '@/src/lib/dates';
import { STATUSES, statusStyles } from '@/src/lib/status';
import type { Todo, TodoStatus } from '@/src/lib/types';
import { useTodos } from '@/src/store/todos';
import { ramp } from '@/src/theme';

type Filter = 'all' | TodoStatus;

export default function CalendarScreen() {
  const { todos, loading, refreshing, refresh, createTodo, updateTodo, deleteTodo } = useTodos();

  const today = useMemo(() => new Date(), []);
  const [selected, setSelected] = useState<Date>(today);
  const [cursor, setCursor] = useState({ year: today.getFullYear(), month: today.getMonth() });
  const [filter, setFilter] = useState<Filter>('all');
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<Todo | null>(null);

  const selectedKey = dateKey(selected);

  // Every scheduled todo, bucketed by the local day it is due.
  const byDay = useMemo(() => {
    const map = new Map<string, Todo[]>();
    for (const todo of todos) {
      const key = dueDateKey(todo.due_date);
      if (!key) continue;
      const bucket = map.get(key);
      if (bucket) bucket.push(todo);
      else map.set(key, [todo]);
    }
    return map;
  }, [todos]);

  const markers = useMemo(
    () => buildMarkers(todos.map((todo) => ({ key: dueDateKey(todo.due_date), status: todo.status }))),
    [todos],
  );

  const dayTodos = useMemo(() => byDay.get(selectedKey) ?? [], [byDay, selectedKey]);

  const dayCounts = useMemo(() => {
    const counts: Record<Filter, number> = {
      all: dayTodos.length,
      pending: 0,
      inprogress: 0,
      completed: 0,
      unattended: 0,
    };
    dayTodos.forEach((todo) => {
      counts[todo.status] += 1;
    });
    return counts;
  }, [dayTodos]);

  const visible = useMemo(
    () => (filter === 'all' ? dayTodos : dayTodos.filter((todo) => todo.status === filter)),
    [dayTodos, filter],
  );

  const unscheduled = useMemo(() => todos.filter((todo) => !todo.due_date).length, [todos]);

  function openCreateOnDay() {
    setEditing(null);
    setEditorOpen(true);
  }

  if (loading && todos.length === 0) {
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
        <VStack space="lg">
          <HStack justifyContent="space-between" alignItems="center">
            <VStack>
              <Text fontSize={12} fontWeight="$bold" letterSpacing={1.2} color={ramp[400]} textTransform="uppercase">
                Calendar
              </Text>
              <Text fontSize={24} fontWeight="$bold" color={ramp[950]} letterSpacing={-0.4}>
                Schedule
              </Text>
            </VStack>

            <Pressable
              onPress={() => {
                const now = new Date();
                setSelected(now);
                setCursor({ year: now.getFullYear(), month: now.getMonth() });
              }}
              accessibilityRole="button"
            >
              <Box borderWidth={1} borderColor={ramp[300]} rounded="$full" px="$3.5" py="$2">
                <Text fontSize={13} fontWeight="$semibold" color={ramp[900]}>
                  Today
                </Text>
              </Box>
            </Pressable>
          </HStack>

          <Card>
            <MonthCalendar
              year={cursor.year}
              month={cursor.month}
              selectedKey={selectedKey}
              markers={markers}
              onSelect={(date) => {
                setSelected(date);
                if (date.getMonth() !== cursor.month || date.getFullYear() !== cursor.year) {
                  setCursor({ year: date.getFullYear(), month: date.getMonth() });
                }
              }}
              onChangeMonth={(year, month) => setCursor({ year, month })}
            />

            <Box h={1} bg={ramp[200]} my="$3" />

            <HStack flexWrap="wrap" space="md" justifyContent="center">
              {STATUSES.map((status) => {
                const style = statusStyles[status];
                return (
                  <HStack key={status} alignItems="center" space="xs" mb="$1">
                    <Box
                      w={7}
                      h={7}
                      rounded="$full"
                      bg={style.bg}
                      borderWidth={1}
                      borderColor={style.border}
                      borderStyle={style.borderStyle}
                    />
                    <Text fontSize={10} color={ramp[500]}>
                      {style.label}
                    </Text>
                  </HStack>
                );
              })}
            </HStack>
          </Card>

          <VStack space="sm">
            <HStack justifyContent="space-between" alignItems="flex-end">
              <VStack>
                <Text fontSize={16} fontWeight="$bold" color={ramp[950]}>
                  {longDayLabel(selected)}
                </Text>
                <Text fontSize={13} color={ramp[500]}>
                  {dayCounts.all === 0
                    ? 'Nothing scheduled'
                    : `${dayCounts.all} due, ${dayCounts.completed} complete`}
                </Text>
              </VStack>

              <Pressable onPress={openCreateOnDay} accessibilityRole="button" accessibilityLabel="Add task on this day">
                <Box bg={ramp[950]} rounded="$full" px="$3.5" py="$2">
                  <Text color={ramp[0]} fontSize={13} fontWeight="$semibold">
                    + Add
                  </Text>
                </Box>
              </Pressable>
            </HStack>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
              {(['all', ...STATUSES] as Filter[]).map((item) => {
                const active = filter === item;
                const label = item === 'all' ? 'All' : statusStyles[item].label;

                return (
                  <Pressable key={item} onPress={() => setFilter(item)} accessibilityRole="button">
                    <Box
                      bg={active ? ramp[950] : ramp[0]}
                      borderColor={active ? ramp[950] : ramp[300]}
                      borderWidth={1}
                      rounded="$full"
                      px="$3.5"
                      py="$2"
                      flexDirection="row"
                      alignItems="center"
                    >
                      <Text fontSize={13} fontWeight={active ? '$semibold' : '$normal'} color={active ? ramp[0] : ramp[700]}>
                        {label}
                      </Text>
                      <Text fontSize={12} color={ramp[400]} ml="$1.5">
                        {dayCounts[item]}
                      </Text>
                    </Box>
                  </Pressable>
                );
              })}
            </ScrollView>

            {visible.length === 0 ? (
              <Card>
                <EmptyState
                  title={dayCounts.all === 0 ? 'Free day' : 'No matches'}
                  body={
                    dayCounts.all === 0
                      ? 'Nothing is due on this date. Use Add to schedule something.'
                      : 'No task on this day has that status.'
                  }
                />
              </Card>
            ) : (
              <VStack space="sm">
                {visible.map((todo) => (
                  <TodoCard
                    key={todo.id}
                    todo={todo}
                    onPress={() => {
                      setEditing(todo);
                      setEditorOpen(true);
                    }}
                    onToggle={() =>
                      updateTodo(todo.id, { status: todo.status === 'completed' ? 'pending' : 'completed' })
                    }
                  />
                ))}
              </VStack>
            )}
          </VStack>

          {unscheduled > 0 ? (
            <Card>
              <SectionHeading title="Unscheduled" />
              <Text fontSize={13} color={ramp[500]} lineHeight={19}>
                {unscheduled} {unscheduled === 1 ? 'task has' : 'tasks have'} no due date, so they do not appear on the
                calendar. Open one from the Tasks tab to give it a date.
              </Text>
            </Card>
          ) : null}
        </VStack>
      </ScrollView>

      <TodoEditor
        isOpen={editorOpen}
        todo={editing}
        // A task added from the calendar defaults to the day being viewed.
        defaultDueDate={editing ? undefined : isoForDay(selected)}
        onClose={() => setEditorOpen(false)}
        onSubmit={async (input) => {
          if (editing) {
            await updateTodo(editing.id, input);
          } else {
            await createTodo(input);
          }
        }}
        onDelete={async (todo) => {
          await deleteTodo(todo.id);
        }}
      />
    </SafeAreaView>
  );
}
