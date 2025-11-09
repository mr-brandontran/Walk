import { useState } from 'react';
import { TextInput, StyleSheet, ActivityIndicator } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { signIn, signUp, isValidUCLAEmail } from '@/lib/auth';
import { showToast } from '@/lib/toast';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useRouter } from 'expo-router';

export default function AuthScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const router = useRouter();

  const handleAuth = async () => {
    if (!isValidUCLAEmail(email)) {
      showToast('Please enter a valid @ucla.edu email address', 'error');
      return;
    }

    if (!password || password.length < 6) {
      showToast('Password must be at least 6 characters', 'error');
      return;
    }

    setLoading(true);
    try {
      if (isSignUp) {
        await signUp(email, password);
        showToast('Account created! Please verify your email.', 'success');
      } else {
        await signIn(email, password);
        showToast('Signed in successfully!', 'success');
        router.replace('/(tabs)/walk');
      }
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Authentication failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title" style={styles.title}>
        Welcome to Walkify
      </ThemedText>
      <ThemedText style={styles.subtitle}>
        {isSignUp ? 'Create an account' : 'Sign in'} with your @ucla.edu email
      </ThemedText>

      <TextInput
        style={[
          styles.input,
          { backgroundColor: colors.background, color: colors.text, borderColor: colors.icon },
        ]}
        placeholder="your.email@ucla.edu"
        placeholderTextColor={colors.icon}
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="email-address"
        editable={!loading}
      />

      <TextInput
        style={[
          styles.input,
          { backgroundColor: colors.background, color: colors.text, borderColor: colors.icon },
        ]}
        placeholder="Password"
        placeholderTextColor={colors.icon}
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        editable={!loading}
      />

      <ThemedView style={styles.buttonContainer}>
        {loading ? (
          <ActivityIndicator color={colors.tint} />
        ) : (
          <ThemedText
            style={[styles.button, { color: colors.tint }]}
            onPress={handleAuth}>
            {isSignUp ? 'Sign Up' : 'Sign In'}
          </ThemedText>
        )}
      </ThemedView>

      <ThemedView style={styles.switchContainer}>
        <ThemedText style={styles.switchText}>
          {isSignUp ? 'Already have an account? ' : "Don't have an account? "}
        </ThemedText>
        <ThemedText
          style={[styles.link, { color: colors.tint }]}
          onPress={() => {
            setIsSignUp(!isSignUp);
            setPassword('');
          }}>
          {isSignUp ? 'Sign In' : 'Sign Up'}
        </ThemedText>
      </ThemedView>

      <ThemedView style={styles.privacyNotice}>
        <ThemedText style={styles.privacyText}>
          Privacy: We only use coarse location (~50m) and never store precise GPS coordinates.
        </ThemedText>
      </ThemedView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },
  title: {
    fontSize: 32,
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    marginBottom: 32,
    textAlign: 'center',
    opacity: 0.7,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 16,
    fontSize: 16,
    marginBottom: 16,
  },
  buttonContainer: {
    alignItems: 'center',
    marginTop: 8,
  },
  button: {
    fontSize: 18,
    fontWeight: '600',
    padding: 16,
  },
  switchContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 16,
  },
  switchText: {
    fontSize: 14,
  },
  link: {
    fontSize: 14,
    textDecorationLine: 'underline',
    fontWeight: '600',
  },
  privacyNotice: {
    marginTop: 40,
    padding: 16,
    borderRadius: 8,
    backgroundColor: 'rgba(0,0,0,0.05)',
  },
  privacyText: {
    fontSize: 12,
    textAlign: 'center',
    opacity: 0.7,
  },
});

