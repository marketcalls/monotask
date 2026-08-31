import { Box, Text } from '@gluestack-ui/themed';

import { statusStyles } from '@/src/lib/status';
import type { TodoStatus } from '@/src/lib/types';

interface Props {
  status: TodoStatus;
  size?: 'sm' | 'md';
}

export function StatusPill({ status, size = 'md' }: Props) {
  const style = statusStyles[status];
  const small = size === 'sm';

  return (
    <Box
      bg={style.bg}
      borderColor={style.border}
      borderWidth={1}
      borderStyle={style.borderStyle}
      rounded="$full"
      px={small ? '$2' : '$2.5'}
      py={small ? '$0.5' : '$1'}
      alignSelf="flex-start"
    >
      <Text
        color={style.fg}
        fontSize={small ? 10 : 11}
        fontWeight="$semibold"
        letterSpacing={0.6}
        textTransform="uppercase"
        lineHeight={small ? 14 : 16}
      >
        {small ? style.short : style.label}
      </Text>
    </Box>
  );
}
