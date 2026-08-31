/**
 * Create / edit sheet. The same form serves both cases: passing a todo puts it
 * in edit mode and reveals the delete action.
 */

import {
  Box,
  Button,
  ButtonText,
  HStack,
  Input,
  InputField,
  Modal,
  ModalBackdrop,
  ModalBody,
  ModalContent,
  Pressable,
  Text,
  Textarea,
  TextareaInput,
  VStack,
} from '@gluestack-ui/themed';
import { useEffect, useMemo, useState } from 'react';

import { dateKey, isoDaysFromNow, isoForDay, parseApiDate } from '@/src/lib/dates';
import { PRIORITIES, STATUSES, priorityLabels, statusStyles } from '@/src/lib/status';
import { ramp } from '@/src/theme';
import type { Todo, TodoInput, TodoPriority, TodoStatus } from '@/src/lib/types';
import { MonthCalendar } from './MonthCalendar';

interface Props {
  isOpen: boolean;
  todo: Todo | null;
  onClose: () => void;
  onSubmit: (input: TodoInput) => Promise<void>;
  onDelete?: (todo: Todo) => Promise<void>;
  /** Pre-selects a due date when creating (used by the calendar screen). */
  defaultDueDate?: string;
}

export function TodoEditor({ isOpen, todo, onClose, onSubmit, onDelete, defaultDueDate }: Props) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<TodoStatus>('pending');
  const [priority, setPriority] = useState<TodoPriority>('medium');
  const [dueIso, setDueIso] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [cursor, setCursor] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Reload the form whenever a different todo is opened.
  useEffect(() => {
    if (!isOpen) return;

    setTitle(todo?.title ?? '');
    setDescription(todo?.description ?? '');
    setStatus(todo?.status ?? 'pending');
    setPriority(todo?.priority ?? 'medium');

    const initialDue = todo ? todo.due_date : (defaultDueDate ?? null);
    setDueIso(initialDue);

    const anchor = parseApiDate(initialDue) ?? new Date();
    setCursor({ year: anchor.getFullYear(), month: anchor.getMonth() });

    setPickerOpen(false);
    setError(null);
    setSaving(false);
  }, [isOpen, todo, defaultDueDate]);

  const dueDate = useMemo(() => parseApiDate(dueIso), [dueIso]);
  const dueKey = dueDate ? dateKey(dueDate) : null;

  /** True when the stored due date falls on the same day as the preset. */
  function matchesDay(offset: number): boolean {
    if (!dueDate) return false;
    const target = new Date();
    target.setDate(target.getDate() + offset);
    return dateKey(target) === dateKey(dueDate);
  }

  async function handleSubmit() {
    const trimmed = title.trim();
    if (!trimmed) {
      setError('Give the task a title.');
      return;
    }

    setSaving(true);
    setError(null);
    try {
      await onSubmit({
        title: trimmed,
        description: description.trim() || null,
        status,
        priority,
        due_date: dueIso,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save the task.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!todo || !onDelete) return;
    setSaving(true);
    setError(null);
    try {
      await onDelete(todo);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete the task.');
      setSaving(false);
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} avoidKeyboard>
      <ModalBackdrop bg={ramp[950]} />
      <ModalContent bg={ramp[0]} borderColor={ramp[200]} borderWidth={1} rounded="$2xl" maxHeight="88%">
        <ModalBody p="$5" showsVerticalScrollIndicator={false}>
          <VStack space="lg">
            <Text fontSize={19} fontWeight="$bold" color={ramp[950]}>
              {todo ? 'Edit task' : 'New task'}
            </Text>

            <VStack space="xs">
              <FieldLabel>Title</FieldLabel>
              <Input borderColor={ramp[300]} bg={ramp[0]} rounded="$lg" h={46}>
                <InputField
                  value={title}
                  onChangeText={setTitle}
                  placeholder="What needs doing?"
                  placeholderTextColor={ramp[400]}
                  color={ramp[950]}
                  fontSize={15}
                />
              </Input>
            </VStack>

            <VStack space="xs">
              <FieldLabel>Notes</FieldLabel>
              <Textarea borderColor={ramp[300]} bg={ramp[0]} rounded="$lg" h={88}>
                <TextareaInput
                  value={description}
                  onChangeText={setDescription}
                  placeholder="Optional detail"
                  placeholderTextColor={ramp[400]}
                  color={ramp[950]}
                  fontSize={14}
                />
              </Textarea>
            </VStack>

            <VStack space="xs">
              <FieldLabel>Status</FieldLabel>
              <HStack flexWrap="wrap" space="sm">
                {STATUSES.map((option) => (
                  <Chip
                    key={option}
                    label={statusStyles[option].label}
                    selected={status === option}
                    onPress={() => setStatus(option)}
                  />
                ))}
              </HStack>
            </VStack>

            <VStack space="xs">
              <FieldLabel>Priority</FieldLabel>
              <HStack space="sm">
                {PRIORITIES.map((option) => (
                  <Chip
                    key={option}
                    label={priorityLabels[option]}
                    selected={priority === option}
                    onPress={() => setPriority(option)}
                    grow
                  />
                ))}
              </HStack>
            </VStack>

            <VStack space="xs">
              <FieldLabel>Due date</FieldLabel>

              <HStack flexWrap="wrap" space="sm">
                <Chip
                  label="No date"
                  selected={dueIso === null}
                  onPress={() => {
                    setDueIso(null);
                    setPickerOpen(false);
                  }}
                />
                <Chip
                  label="Today"
                  selected={matchesDay(0)}
                  onPress={() => {
                    setDueIso(isoDaysFromNow(0));
                    setPickerOpen(false);
                  }}
                />
                <Chip
                  label="Tomorrow"
                  selected={matchesDay(1)}
                  onPress={() => {
                    setDueIso(isoDaysFromNow(1));
                    setPickerOpen(false);
                  }}
                />
                <Chip
                  label={pickerOpen ? 'Close calendar' : 'Pick a date'}
                  selected={pickerOpen}
                  onPress={() => {
                    if (!pickerOpen) {
                      const anchor = dueDate ?? new Date();
                      setCursor({ year: anchor.getFullYear(), month: anchor.getMonth() });
                    }
                    setPickerOpen((current) => !current);
                  }}
                />
              </HStack>

              <Box
                bg={dueDate ? ramp[950] : ramp[100]}
                borderWidth={1}
                borderColor={dueDate ? ramp[950] : ramp[200]}
                rounded="$lg"
                px="$3.5"
                py="$2.5"
              >
                <Text fontSize={13} fontWeight="$semibold" color={dueDate ? ramp[0] : ramp[500]}>
                  {dueDate
                    ? dueDate.toLocaleDateString(undefined, {
                        weekday: 'long',
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      })
                    : 'No due date set'}
                </Text>
              </Box>

              {pickerOpen ? (
                <Box borderWidth={1} borderColor={ramp[200]} rounded="$xl" p="$3" mt="$2">
                  <MonthCalendar
                    year={cursor.year}
                    month={cursor.month}
                    selectedKey={dueKey}
                    markers={{}}
                    compact
                    onSelect={(date) => {
                      setDueIso(isoForDay(date));
                      if (date.getMonth() !== cursor.month || date.getFullYear() !== cursor.year) {
                        setCursor({ year: date.getFullYear(), month: date.getMonth() });
                      }
                    }}
                    onChangeMonth={(year, month) => setCursor({ year, month })}
                  />
                </Box>
              ) : null}
            </VStack>

            {error ? (
              <Box bg={ramp[100]} borderColor={ramp[300]} borderWidth={1} rounded="$lg" px="$3" py="$2.5">
                <Text fontSize={13} color={ramp[900]}>
                  {error}
                </Text>
              </Box>
            ) : null}

            <VStack space="sm">
              <Button bg={ramp[950]} rounded="$lg" h={48} isDisabled={saving} onPress={handleSubmit}>
                <ButtonText color={ramp[0]} fontWeight="$semibold" fontSize={15}>
                  {saving ? 'Saving...' : todo ? 'Save changes' : 'Add task'}
                </ButtonText>
              </Button>

              <HStack space="sm">
                <Button
                  flex={1}
                  variant="outline"
                  borderColor={ramp[300]}
                  rounded="$lg"
                  h={44}
                  isDisabled={saving}
                  onPress={onClose}
                >
                  <ButtonText color={ramp[700]} fontWeight="$medium" fontSize={14}>
                    Cancel
                  </ButtonText>
                </Button>

                {todo && onDelete ? (
                  <Button
                    flex={1}
                    variant="outline"
                    borderColor={ramp[950]}
                    rounded="$lg"
                    h={44}
                    isDisabled={saving}
                    onPress={handleDelete}
                  >
                    <ButtonText color={ramp[950]} fontWeight="$semibold" fontSize={14}>
                      Delete
                    </ButtonText>
                  </Button>
                ) : null}
              </HStack>
            </VStack>
          </VStack>
        </ModalBody>
      </ModalContent>
    </Modal>
  );
}

function FieldLabel({ children }: { children: string }) {
  return (
    <Text fontSize={11} fontWeight="$bold" letterSpacing={0.9} textTransform="uppercase" color={ramp[500]}>
      {children}
    </Text>
  );
}

function Chip({
  label,
  selected,
  onPress,
  grow = false,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  grow?: boolean;
}) {
  return (
    <Pressable onPress={onPress} flex={grow ? 1 : undefined} mb="$2" accessibilityRole="button">
      <Box
        bg={selected ? ramp[950] : ramp[0]}
        borderColor={selected ? ramp[950] : ramp[300]}
        borderWidth={1}
        rounded="$full"
        px="$3.5"
        py="$2"
        alignItems="center"
      >
        <Text fontSize={13} fontWeight={selected ? '$semibold' : '$normal'} color={selected ? ramp[0] : ramp[700]}>
          {label}
        </Text>
      </Box>
    </Pressable>
  );
}
