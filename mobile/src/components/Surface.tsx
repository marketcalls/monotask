import { Box, HStack, Text, VStack } from '@gluestack-ui/themed';
import type { ReactNode } from 'react';

import { ramp } from '@/src/theme';

/** Bordered white panel used for every grouped block on a screen. */
export function Card({ children, ...rest }: { children: ReactNode; [key: string]: unknown }) {
  return (
    <Box bg={ramp[0]} borderWidth={1} borderColor={ramp[200]} rounded="$xl" p="$4" {...rest}>
      {children}
    </Box>
  );
}

export function SectionHeading({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <HStack justifyContent="space-between" alignItems="center" mb="$3">
      <Text fontSize={12} fontWeight="$bold" letterSpacing={1.1} color={ramp[500]} textTransform="uppercase">
        {title}
      </Text>
      {action}
    </HStack>
  );
}

/** Large number with a caption; the hero unit of the dashboard. */
export function StatTile({
  value,
  label,
  hint,
  emphasis = false,
}: {
  value: string | number;
  label: string;
  hint?: string;
  emphasis?: boolean;
}) {
  return (
    <Box
      flex={1}
      bg={emphasis ? ramp[950] : ramp[0]}
      borderWidth={1}
      borderColor={emphasis ? ramp[950] : ramp[200]}
      rounded="$xl"
      px="$3.5"
      py="$3.5"
    >
      <VStack space="xs">
        <Text fontSize={30} fontWeight="$bold" color={emphasis ? ramp[0] : ramp[950]} lineHeight={34}>
          {value}
        </Text>
        <Text
          fontSize={11}
          fontWeight="$semibold"
          letterSpacing={0.7}
          textTransform="uppercase"
          color={emphasis ? ramp[300] : ramp[500]}
        >
          {label}
        </Text>
        {hint ? (
          <Text fontSize={11} color={emphasis ? ramp[400] : ramp[400]}>
            {hint}
          </Text>
        ) : null}
      </VStack>
    </Box>
  );
}

export function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <VStack alignItems="center" space="xs" py="$10" px="$6">
      <Box w={44} h={44} rounded="$full" borderWidth={1} borderColor={ramp[300]} borderStyle="dashed" mb="$2" />
      <Text fontSize={15} fontWeight="$semibold" color={ramp[900]}>
        {title}
      </Text>
      <Text fontSize={13} color={ramp[500]} textAlign="center" lineHeight={19}>
        {body}
      </Text>
    </VStack>
  );
}
