import { Button, ButtonText, HStack, Pressable, Text, VStack } from '@gluestack-ui/themed';
import { Link } from 'expo-router';
import { useState } from 'react';

import { API_BASE_URL } from '@/src/api/client';
import { AuthShell } from '@/src/components/AuthShell';
import { ErrorNotice, FormField } from '@/src/components/FormField';
import { useAuth } from '@/src/store/auth';
import { ramp } from '@/src/theme';

export default function LoginScreen() {
  const { signIn } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit() {
    if (!email.trim() || !password) {
      setError('Enter your email and password.');
      return;
    }

    setBusy(true);
    setError(null);
    try {
      await signIn(email, password);
      // The auth gate handles navigation once the token lands.
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not sign in.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to pick up where you left off."
      footer={
        <VStack space="lg">
          <HStack justifyContent="center" space="xs">
            <Text fontSize={14} color={ramp[500]}>
              No account yet?
            </Text>
            <Link href="/(auth)/register" asChild>
              <Pressable accessibilityRole="link">
                <Text fontSize={14} fontWeight="$bold" color={ramp[950]} textDecorationLine="underline">
                  Create one
                </Text>
              </Pressable>
            </Link>
          </HStack>

          <Text fontSize={11} color={ramp[400]} textAlign="center">
            API {API_BASE_URL}
          </Text>
        </VStack>
      }
    >
      <VStack space="lg">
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
          placeholder="Your password"
          secureTextEntry={!showPassword}
          autoComplete="password"
          onToggleSecure={() => setShowPassword((current) => !current)}
          secureVisible={showPassword}
        />

        {error ? <ErrorNotice message={error} /> : null}

        <Button bg={ramp[950]} rounded="$lg" h={52} isDisabled={busy} onPress={handleSubmit}>
          <ButtonText color={ramp[0]} fontWeight="$semibold" fontSize={15}>
            {busy ? 'Signing in...' : 'Sign in'}
          </ButtonText>
        </Button>
      </VStack>
    </AuthShell>
  );
}
