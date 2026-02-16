import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { useRouter } from 'expo-router';

import { auth, db } from '@/lib/firebase';
import { useAuthStore, type UserProfile } from '@/store/authStore';
import { AuthInput } from '@/components/AuthInput';
import { AuthButton } from '@/components/AuthButton';
import { ThemedText } from '@/components/themed-text';

export default function RegisterScreen() {
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const setCurrentUser = useAuthStore((state) => state.setCurrentUser);
  const setUserProfile = useAuthStore((state) => state.setUserProfile);

  // Validation helper
  const validateInputs = (): boolean => {
    setError(null);

    if (!email.trim()) {
      setError('Email is required');
      return false;
    }

    if (!/\S+@\S+\.\S+/.test(email)) {
      setError('Please enter a valid email address');
      return false;
    }

    if (!username.trim()) {
      setError('Username is required');
      return false;
    }

    if (username.trim().length < 3) {
      setError('Username must be at least 3 characters');
      return false;
    }

    if (!password) {
      setError('Password is required');
      return false;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return false;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return false;
    }

    return true;
  };

  // Register handler
  const handleRegister = async () => {
    if (!validateInputs()) return;

    setIsLoading(true);
    setError(null);

    try {
      // Create user with email and password
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Save user profile to Firestore
      const userProfile: UserProfile = {
        uid: user.uid,
        email: user.email || email,
        username: username.trim(),
        createdAt: new Date().toISOString(),
        role: 'user',
      };

      await setDoc(doc(db, 'users', user.uid), userProfile);

      // Update auth store
      setCurrentUser(user);
      setUserProfile(userProfile);

      // Navigate to tasks after a small delay
      setTimeout(() => {
        router.replace('/(tabs)');
      }, 100);
      
      setEmail('');
      setPassword('');
      setConfirmPassword('');
      setUsername('');
    } catch (err: any) {
      // Handle Firebase errors
      let errorMessage = 'An error occurred during registration';

      if (err.code === 'auth/email-already-in-use') {
        errorMessage = 'This email is already in use';
      } else if (err.code === 'auth/invalid-email') {
        errorMessage = 'Invalid email address';
      } else if (err.code === 'auth/weak-password') {
        errorMessage = 'Password is too weak';
      } else if (err.message) {
        errorMessage = err.message;
      }

      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={{ flex: 1 }}>
      <ScrollView
        contentContainerStyle={[
          styles.container,
          { backgroundColor: '#ffffff' },
        ]}
        showsVerticalScrollIndicator={false}>
        <View style={styles.headerContainer}>
          <ThemedText style={styles.title}>Create Account</ThemedText>
          <ThemedText style={styles.subtitle}>Sign up to get started</ThemedText>
        </View>

        {error && (
          <View style={[styles.errorContainer, { backgroundColor: '#FFE5E5' }]}>
            <ThemedText style={styles.errorText}>{error}</ThemedText>
          </View>
        )}

        <View style={styles.formContainer}>
          <AuthInput
            label="Email"
            placeholder="your@email.com"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            editable={!isLoading}
          />

          <AuthInput
            label="Username"
            placeholder="Choose a username"
            value={username}
            onChangeText={setUsername}
            editable={!isLoading}
          />

          <AuthInput
            label="Password"
            placeholder="At least 6 characters"
            value={password}
            onChangeText={setPassword}
            secureTextEntry={true}
            editable={!isLoading}
          />

          <AuthInput
            label="Confirm Password"
            placeholder="Re-enter your password"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry={true}
            editable={!isLoading}
          />

          <AuthButton
            title="Register"
            onPress={handleRegister}
            isLoading={isLoading}
            disabled={!email || !password || !username || !confirmPassword}
            variant="primary"
          />
        </View>

        <View style={styles.footerContainer}>
          <ThemedText style={styles.footerText}>
            Already have an account?{' '}
            <ThemedText
              style={styles.footerLink}
              onPress={() => router.push('/login')}>
              Sign in
            </ThemedText>
          </ThemedText>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    paddingHorizontal: 16,
    paddingVertical: 24,
  },
  headerContainer: {
    marginBottom: 32,
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    opacity: 0.6,
  },
  errorContainer: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    marginBottom: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#FF3B30',
  },
  errorText: {
    color: '#D70015',
    fontSize: 13,
    fontWeight: '500',
  },
  formContainer: {
    marginBottom: 24,
  },
  footerContainer: {
    alignItems: 'center',
    paddingTop: 16,
  },
  footerText: {
    fontSize: 13,
    opacity: 0.7,
  },
  footerLink: {
    color: '#007AFF',
    fontWeight: '600',
  },
});
