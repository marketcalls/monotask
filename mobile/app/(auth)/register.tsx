import { Button, ButtonText, HStack, Pressable, Text, VStack } from '@gluestack-ui/themed';
import { Link } from 'expo-router';
import { useState } from 'react';

import { AuthShell } from '@/src/components/AuthShell';
import { ErrorNotice, FormField } from '@/src/components/FormField';
import { useAuth } from '@/src/store/auth';
import { ramp } from '@/src/theme';

export default function RegisterScreen() {
  const { signUp } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit() {
    if (!fullName.trim()) {
      setError('Tell us your name.');
      return;
    }
    if (!email.trim()) {
      setError('Enter an email address.');
      return;
    }
    if (password.length < 6) {
      setError('Use a password of at least 6 characters.');
      return;
    }
    if (password !== confirm) {
      setError('The two passwords do not match.');
      return;
    }

    setBusy(true);
    setError(null);
    try {
      await signUp(fullName, email, password);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create the account.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell
      title="Create your account"
      subtitle="One list, four states, and the numbers to keep you honest."
      footer={
        <HStack justifyContent="center" space="xs">
          <Text fontSize={14} color={ramp[500]}>
            Already registered?
          </Text>
          <Link href="/(auth)/login" asChild>
            <Pressable accessibilityRole="link">
              <Text fontSize={14} fontWeight="$bold" color={ramp[950]} textDecorationLine="underline">
                Sign in
              </Text>
            </Pressable>
          </Link>
        </HStack>
      }
    >
      <VStack space="lg">
        <FormField
          label="Name"
          value={fullName}
          onChangeText={setFullName}
          placeholder="Ada Lovelace"
          autoCapitalize="words"
          autoComplete="name"
        />

        <FormField
          label="Email"
          value={email}
          onChangeText={setEmail}
          placeholder="you@example.com"
          keyboardType="email-address"
          autoComplete="email"
        />

        <FormField
          label="Password"
          value={password}
          onChangeText={setPassword}
          placeholder="At least 6 characters"
          secureTextEntry={!showPassword}
          autoComplete="new-password"
          onToggleSecure={() => setShowPassword((current) => !current)}
          secureVisible={showPassword}
        />

        <FormField
          label="Confirm password"
          value={confirm}
          onChangeText={setConfirm}
          placeholder="Repeat the password"
          secureTextEntry={!showPassword}
          autoComplete="new-password"
        />

        {error ? <ErrorNotice message={error} /> : null}

        <Button bg={ramp[950]} rounded="$lg" h={52} isDisabled={busy} onPress={handleSubmit}>
          <ButtonText color={ramp[0]} fontWeight="$semibold" fontSize={15}>
            {busy ? 'Creating account...' : 'Create account'}
          </ButtonText>
        </Button>
      </VStack>
    </AuthShell>
  );
}
