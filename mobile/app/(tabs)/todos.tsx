import {
  Box,
  HStack,
  Input,
  InputField,
  Pressable,
  Text,
  VStack,
} from '@gluestack-ui/themed';
import { useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EmptyState } from '@/src/components/Surface';
import { TodoCard } from '@/src/components/TodoCard';
import { TodoEditor } from '@/src/components/TodoEditor';
import { STATUSES, statusStyles } from '@/src/lib/status';
import type { Todo, TodoStatus } from '@/src/lib/types';
import { useTodos } from '@/src/store/todos';
import { ramp } from '@/src/theme';

type Filter = 'all' | TodoStatus;

export default function TodosScreen() {
  const { todos, loading, refreshing, error, refresh, createTodo, updateTodo, deleteTodo } = useTodos();

  const [filter, setFilter] = useState<Filter>('all');
  const [search, setSearch] = useState('');
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<Todo | null>(null);

  const counts = useMemo(() => {
    const result: Record<Filter, number> = {
      all: todos.length,
      pending: 0,
      inprogress: 0,
      completed: 0,
      unattended: 0,
    };
    todos.forEach((todo) => {
      result[todo.status] += 1;
    });
    return result;
  }, [todos]);

  const visible = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return todos.filter((todo) => {
      if (filter !== 'all' && todo.status !== filter) return false;
      if (!needle) return true;
      return (
        todo.title.toLowerCase().includes(needle) ||
        (todo.description ?? '').toLowerCase().includes(needle)
      );
    });
  }, [todos, filter, search]);

  function openCreate() {
    setEditing(null);
    setEditorOpen(true);
  }

  function openEdit(todo: Todo) {
    setEditing(todo);
    setEditorOpen(true);
  }

  /** Tapping the checkbox flips between completed and pending. */
  function toggle(todo: Todo) {
    void updateTodo(todo.id, { status: todo.status === 'completed' ? 'pending' : 'completed' });
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: ramp[0] }} edges={['top']}>
      <VStack flex={1}>
        <VStack px="$5" pt="$2" pb="$3" space="md">
          <HStack justifyContent="space-between" alignItems="center">
            <VStack>
              <Text fontSize={12} fontWeight="$bold" letterSpacing={1.2} color={ramp[400]} textTransform="uppercase">
                Tasks
              </Text>
              <Text fontSize={24} fontWeight="$bold" color={ramp[950]} letterSpacing={-0.4}>
                {counts.all} tracked
              </Text>
            </VStack>

            <Pressable onPress={openCreate} accessibilityRole="button" accessibilityLabel="Add task">
              <Box
                bg={ramp[950]}
                rounded="$full"
                px="$4"
                h={40}
                alignItems="center"
                justifyContent="center"
                flexDirection="row"
              >
                <Text color={ramp[0]} fontSize={18} fontWeight="$bold" lineHeight={20} mr="$1.5">
                  +
                </Text>
                <Text color={ramp[0]} fontSize={14} fontWeight="$semibold">
                  New
                </Text>
              </Box>
            </Pressable>
          </HStack>

          <Input borderColor={ramp[300]} bg={ramp[0]} rounded="$lg" h={44}>
            <InputField
              value={search}
              onChangeText={setSearch}
              placeholder="Search tasks"
              placeholderTextColor={ramp[400]}
              color={ramp[950]}
              fontSize={14}
              autoCorrect={false}
            />
          </Input>

          <FlatList
            data={['all', ...STATUSES] as Filter[]}
            keyExtractor={(item) => item}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 8 }}
            renderItem={({ item }) => {
              const active = filter === item;
              const label = item === 'all' ? 'All' : statusStyles[item].label;

              return (
                <Pressable onPress={() => setFilter(item)} accessibilityRole="button">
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
                    <Text fontSize={12} color={active ? ramp[400] : ramp[400]} ml="$1.5">
                      {counts[item]}
                    </Text>
                  </Box>
                </Pressable>
              );
            }}
          />
        </VStack>

        {error ? (
          <Box mx="$5" mb="$2" bg={ramp[100]} borderColor={ramp[400]} borderWidth={1} rounded="$lg" px="$3.5" py="$3">
            <Text fontSize={13} color={ramp[900]} lineHeight={18}>
              {error}
            </Text>
          </Box>
        ) : null}

        {loading && todos.length === 0 ? (
          <Box flex={1} alignItems="center" justifyContent="center">
            <ActivityIndicator color={ramp[950]} />
          </Box>
        ) : (
          <FlatList
            data={visible}
            keyExtractor={(item) => String(item.id)}
            contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 28, gap: 10 }}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={() => refresh({ silent: true })}
                tintColor={ramp[950]}
                colors={[ramp[950]]}
              />
            }
            renderItem={({ item }) => (
              <TodoCard todo={item} onPress={() => openEdit(item)} onToggle={() => toggle(item)} />
            )}
            ListEmptyComponent={
              <EmptyState
                title={search || filter !== 'all' ? 'No matches' : 'Your list is empty'}
                body={
                  search || filter !== 'all'
                    ? 'Try a different filter or clear the search.'
                    : 'Tap New to add the first task and start tracking progress.'
                }
              />
            }
          />
        )}
      </VStack>

      <TodoEditor
        isOpen={editorOpen}
        todo={editing}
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
