import { Box, Button, ButtonText, HStack, Text, VStack } from '@gluestack-ui/themed';
import { ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { API_BASE_URL } from '@/src/api/client';
import { Card, SectionHeading } from '@/src/components/Surface';
import { parseApiDate } from '@/src/lib/dates';
import { useAuth } from '@/src/store/auth';
import { useTodos } from '@/src/store/todos';
import { ramp } from '@/src/theme';

export default function ProfileScreen() {
  const { user, signOut } = useAuth();
  const { metrics } = useTodos();

  const joined = parseApiDate(user?.created_at);
  const initials = (user?.full_name ?? '?')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: ramp[0] }} edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 32 }} showsVerticalScrollIndicator={false}>
        <VStack space="xl">
          <VStack space="xs">
            <Text fontSize={12} fontWeight="$bold" letterSpacing={1.2} color={ramp[400]} textTransform="uppercase">
              Profile
            </Text>
          </VStack>

          <Card>
            <HStack space="md" alignItems="center">
              <Box w={56} h={56} rounded="$full" bg={ramp[950]} alignItems="center" justifyContent="center">
                <Text color={ramp[0]} fontSize={20} fontWeight="$bold">
                  {initials || '?'}
                </Text>
              </Box>
              <VStack flex={1} space="xs">
                <Text fontSize={18} fontWeight="$bold" color={ramp[950]}>
                  {user?.full_name ?? 'Unknown'}
                </Text>
                <Text fontSize={13} color={ramp[500]}>
                  {user?.email ?? ''}
                </Text>
              </VStack>
            </HStack>
          </Card>

          {metrics ? (
            <Card>
              <SectionHeading title="Lifetime" />
              <VStack space="sm">
                <DetailRow label="Tasks created" value={String(metrics.total)} />
                <DetailRow label="Tasks completed" value={String(metrics.completed)} />
                <DetailRow label="Completion rate" value={`${metrics.completion_rate}%`} />
                <DetailRow
                  label="Current streak"
                  value={`${metrics.current_streak_days} ${metrics.current_streak_days === 1 ? 'day' : 'days'}`}
                />
              </VStack>
            </Card>
          ) : null}

          <Card>
            <SectionHeading title="Account" />
            <VStack space="sm">
              <DetailRow
                label="Member since"
                value={joined ? joined.toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' }) : '-'}
              />
              <DetailRow label="Server" value={API_BASE_URL} />
            </VStack>
          </Card>

          <Button
            variant="outline"
            borderColor={ramp[950]}
            rounded="$lg"
            h={50}
            onPress={() => {
              void signOut();
            }}
          >
            <ButtonText color={ramp[950]} fontWeight="$semibold" fontSize={15}>
              Sign out
            </ButtonText>
          </Button>

          <Text fontSize={11} color={ramp[400]} textAlign="center">
            Monotask 1.0.0
          </Text>
        </VStack>
      </ScrollView>
    </SafeAreaView>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <HStack justifyContent="space-between" alignItems="center" space="md">
      <Text fontSize={14} color={ramp[500]}>
        {label}
      </Text>
      <Text fontSize={14} fontWeight="$semibold" color={ramp[950]} flexShrink={1} textAlign="right">
        {value}
      </Text>
    </HStack>
  );
}
