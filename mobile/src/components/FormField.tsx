import { Box, Input, InputField, Pressable, Text, VStack } from '@gluestack-ui/themed';

import { ramp } from '@/src/theme';

interface Props {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  secureTextEntry?: boolean;
  autoCapitalize?: 'none' | 'words' | 'sentences';
  keyboardType?: 'default' | 'email-address';
  autoComplete?: 'email' | 'password' | 'name' | 'new-password' | 'off';
  onToggleSecure?: () => void;
  secureVisible?: boolean;
}

export function FormField({
  label,
  value,
  onChangeText,
  placeholder,
  secureTextEntry,
  autoCapitalize = 'none',
  keyboardType = 'default',
  autoComplete = 'off',
  onToggleSecure,
  secureVisible,
}: Props) {
  return (
    <VStack space="xs">
      <Text fontSize={11} fontWeight="$bold" letterSpacing={0.9} textTransform="uppercase" color={ramp[500]}>
        {label}
      </Text>
      <Box position="relative" justifyContent="center">
        <Input borderColor={ramp[300]} bg={ramp[0]} rounded="$lg" h={50}>
          <InputField
            value={value}
            onChangeText={onChangeText}
            placeholder={placeholder}
            placeholderTextColor={ramp[400]}
            color={ramp[950]}
            fontSize={15}
            secureTextEntry={secureTextEntry}
            autoCapitalize={autoCapitalize}
            keyboardType={keyboardType}
            autoComplete={autoComplete}
            autoCorrect={false}
          />
        </Input>
        {onToggleSecure ? (
          <Pressable
            onPress={onToggleSecure}
            position="absolute"
            right={14}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={secureVisible ? 'Hide password' : 'Show password'}
          >
            <Text fontSize={12} fontWeight="$semibold" color={ramp[600]}>
              {secureVisible ? 'Hide' : 'Show'}
            </Text>
          </Pressable>
        ) : null}
      </Box>
    </VStack>
  );
}

export function ErrorNotice({ message }: { message: string }) {
  return (
    <Box bg={ramp[100]} borderColor={ramp[400]} borderWidth={1} rounded="$lg" px="$3.5" py="$3">
      <Text fontSize={13} color={ramp[900]} lineHeight={18}>
        {message}
      </Text>
    </Box>
  );
}
