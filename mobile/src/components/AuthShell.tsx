import { Box, HStack, Text, VStack } from '@gluestack-ui/themed';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ramp } from '@/src/theme';

/** Shared frame for the sign-in and sign-up screens. */
export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
}) {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: ramp[0] }} edges={['top', 'bottom']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 24 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <VStack space="2xl">
            <VStack space="md">
              <Wordmark />
              <VStack space="xs">
                <Text fontSize={26} fontWeight="$bold" color={ramp[950]} letterSpacing={-0.5}>
                  {title}
                </Text>
                <Text fontSize={14} color={ramp[500]} lineHeight={20}>
                  {subtitle}
                </Text>
              </VStack>
            </VStack>

            {children}

            {footer}
          </VStack>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function Wordmark() {
  return (
    <HStack alignItems="center" space="sm">
      <Box w={30} h={30} rounded="$md" bg={ramp[950]} alignItems="center" justifyContent="center">
        <Text color={ramp[0]} fontWeight="$bold" fontSize={15} lineHeight={18}>
          M
        </Text>
      </Box>
      <Text fontSize={13} fontWeight="$bold" letterSpacing={2.4} color={ramp[950]} textTransform="uppercase">
        Monotask
      </Text>
    </HStack>
  );
}
