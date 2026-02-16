import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
} from 'react-native';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { useRouter } from 'expo-router';

import { auth, db } from '@/lib/firebase';
import { useAuthStore, type UserProfile } from '@/store/authStore';
import { AuthInput } from '@/components/AuthInput';
import { AuthButton } from '@/components/AuthButton';
import { ThemedText } from '@/components/themed-text';

export default function LoginScreen() {
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const setCurrentUser = useAuthStore((state) => state.setCurrentUser);
  const setUserProfile = useAuthStore((state) => state.setUserProfile);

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

    if (!password) {
      setError('Password is required');
      return false;
    }

    return true;
  };

  const handleLogin = async () => {
    if (!validateInputs()) return;

    setIsLoading(true);
    setError(null);

    try {
      // DEMO MODE: Allow test login
      if (email === 'test@test.com' && password === 'test123') {
        // Demo user
        const testUser = {
          uid: 'test-user-123',
          email: 'test@test.com',
        };
        const testProfile = {
          uid: 'test-user-123',
          email: 'test@test.com',
          username: 'TestUser',
          createdAt: new Date().toISOString(),
          role: 'user' as const,
        };
        setCurrentUser(testUser as any);
        setUserProfile(testProfile);

        setTimeout(() => {
          router.replace('/(tabs)');
        }, 100);
        return;
      }

      // Real Firebase login
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Fetch user profile from Firestore
      const userDocRef = doc(db, 'users', user.uid);
      const userDocSnap = await getDoc(userDocRef);

      if (userDocSnap.exists()) {
        const userProfile = userDocSnap.data() as any;
        setCurrentUser(user);
        setUserProfile({
          uid: userProfile.uid,
          email: userProfile.email,
          username: userProfile.username,
          createdAt: userProfile.createdAt,
          role: userProfile.role || 'user',
        });

        // Navigate after a small delay to ensure state is updated
        setTimeout(() => {
          router.replace('/(tabs)');
        }, 100);
      } else {
        // If profile doesn't exist in Firestore, create a basic one
        const newProfile: UserProfile = {
          uid: user.uid,
          email: user.email || email,
          username: email.split('@')[0],
          createdAt: new Date().toISOString(),
          role: 'user',
        };
        await setDoc(doc(db, 'users', user.uid), newProfile);
        setCurrentUser(user);
        setUserProfile(newProfile);

        setTimeout(() => {
          router.replace('/(tabs)');
        }, 100);
      }
    } catch (err: any) {
      let errorMessage = 'An error occurred during login';

      if (err.code === 'auth/user-not-found') {
        errorMessage = 'No account found with this email';
      } else if (err.code === 'auth/wrong-password') {
        errorMessage = 'Incorrect password';
      } else if (err.code === 'auth/invalid-email') {
        errorMessage = 'Invalid email address';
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
          <ThemedText style={styles.title}>Welcome Back</ThemedText>
          <ThemedText style={styles.subtitle}>Sign in to your account</ThemedText>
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
            label="Password"
            placeholder="Enter your password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry={true}
            editable={!isLoading}
          />

          <AuthButton
            title="Sign In"
            onPress={handleLogin}
            isLoading={isLoading}
            disabled={!email || !password}
            variant="primary"
          />
        </View>

        <View style={styles.footerContainer}>
          <ThemedText style={styles.footerText}>
            Don{"'"}t have an account?{' '}
            <ThemedText
              style={styles.footerLink}
              onPress={() => router.push('/register')}>
              Create one
            </ThemedText>
          </ThemedText>
        </View>

        {/* Admin Login Option */}
        <View style={styles.divider} />
        
        <ThemedText style={styles.adminText}>Admin Access</ThemedText>
        <AuthButton
          title="Admin Login"
          onPress={() => router.push('/admin-login')}
          variant="secondary"
        />

        {/* Setup Option */}
        <TouchableOpacity 
          style={styles.setupLink}
          onPress={() => router.push('/setup')}
          activeOpacity={0.7}>
          <ThemedText style={styles.setupLinkText}>🔧 First Time? Setup Admin Account</ThemedText>
        </TouchableOpacity>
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
  divider: {
    height: 1,
    backgroundColor: '#e0e0e0',
    marginVertical: 20,
  },
  adminText: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    color: '#666',
    marginBottom: 12,
    textAlign: 'center',
  },
  setupLink: {
    marginTop: 16,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#FF9500',
  },
  setupLinkText: {
    color: '#FF9500',
    fontSize: 14,
    fontWeight: '600',
  },
});
