import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { ThemedText } from '@/components/themed-text';
import { useAuthStore } from '@/store/authStore';
import { auth, db } from '@/lib/firebase';

export default function AdminLogin() {
  const [email, setEmail] = useState('admin@taskflow.com');
  const [password, setPassword] = useState('admin123');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { setCurrentUser, setUserProfile } = useAuthStore();

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    setLoading(true);
    try {
      // DEMO MODE: Allow test admin login
      if (email === 'admin@taskflow.com' && password === 'admin123') {
        // Demo admin user
        const testUser = {
          uid: 'admin-user-123',
          email: 'admin@taskflow.com',
        };
        const testProfile = {
          uid: 'admin-user-123',
          email: 'admin@taskflow.com',
          username: 'Administrator',
          createdAt: new Date().toISOString(),
          role: 'admin' as const,
        };
        setCurrentUser(testUser as any);
        setUserProfile(testProfile);
        router.replace('/admin-dashboard');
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

        // Check if user is admin
        if (userProfile.role !== 'admin') {
          Alert.alert('Access Denied', 'This account does not have admin privileges');
          setLoading(false);
          return;
        }

        setCurrentUser(user);
        setUserProfile({
          uid: userProfile.uid,
          email: userProfile.email,
          username: userProfile.username,
          createdAt: userProfile.createdAt,
          role: userProfile.role || 'admin',
        });

        router.replace('/admin-dashboard');
      } else {
        Alert.alert('Error', 'User profile not found');
      }
    } catch (err: any) {
      let errorMessage = 'Login failed';
      if (err.code === 'auth/user-not-found') {
        errorMessage = 'No account found with this email';
      } else if (err.code === 'auth/wrong-password') {
        errorMessage = 'Incorrect password';
      } else if (err.code === 'auth/invalid-email') {
        errorMessage = 'Invalid email address';
      } else if (err.message) {
        errorMessage = err.message;
      }
      Alert.alert('Login Failed', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      {/* Header */}
      <View style={styles.header}>
        <ThemedText style={styles.appName}>📝 TaskFlow</ThemedText>
        <ThemedText style={styles.title}>Admin Login</ThemedText>
        <ThemedText style={styles.subtitle}>Access your task management dashboard</ThemedText>
      </View>

      {/* Login Form */}
      <View style={styles.form}>
        {/* Email Input */}
        <View style={styles.inputGroup}>
          <ThemedText style={styles.label}>Email</ThemedText>
          <TextInput
            style={styles.input}
            placeholder="Enter email"
            placeholderTextColor="#999"
            value={email}
            onChangeText={setEmail}
            editable={!loading}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
          />
        </View>

        {/* Password Input */}
        <View style={styles.inputGroup}>
          <ThemedText style={styles.label}>Password</ThemedText>
          <TextInput
            style={styles.input}
            placeholder="Enter password"
            placeholderTextColor="#999"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            editable={!loading}
            autoCapitalize="none"
            autoCorrect={false}
          />
        </View>

        {/* Demo Credentials Info */}
        <View style={styles.infoBox}>
          <ThemedText style={styles.infoTitle}>Demo Admin Account</ThemedText>
          <ThemedText style={styles.infoText}>Email: admin@taskflow.com</ThemedText>
          <ThemedText style={styles.infoText}>Password: admin123</ThemedText>
        </View>

        {/* Login Button */}
        <TouchableOpacity
          style={[styles.loginButton, loading && styles.buttonDisabled]}
          onPress={handleLogin}
          disabled={loading}
          activeOpacity={0.7}>
          {loading ? (
            <ActivityIndicator color="#ffffff" size="small" />
          ) : (
            <ThemedText style={styles.loginButtonText}>Login</ThemedText>
          )}
        </TouchableOpacity>

        {/* Setup Button */}
        <TouchableOpacity
          style={styles.setupLink}
          onPress={() => router.push('/setup')}
          activeOpacity={0.7}>
          <ThemedText style={styles.setupLinkText}>Setup Admin Account</ThemedText>
        </TouchableOpacity>

        {/* Back to Login Button */}
        <TouchableOpacity
          style={styles.backLink}
          onPress={() => router.push('/login')}
          activeOpacity={0.7}>
          <ThemedText style={styles.backLinkText}>← Back to Login</ThemedText>
        </TouchableOpacity>
      </View>

      {/* Features */}
      <View style={styles.features}>
        <ThemedText style={styles.featuresTitle}>Features</ThemedText>
        <View style={styles.featureItem}>
          <ThemedText style={styles.featureBullet}>✓</ThemedText>
          <ThemedText style={styles.featureText}>Create and manage tasks</ThemedText>
        </View>
        <View style={styles.featureItem}>
          <ThemedText style={styles.featureBullet}>✓</ThemedText>
          <ThemedText style={styles.featureText}>Set priorities and due dates</ThemedText>
        </View>
        <View style={styles.featureItem}>
          <ThemedText style={styles.featureBullet}>✓</ThemedText>
          <ThemedText style={styles.featureText}>Track completion status</ThemedText>
        </View>
        <View style={styles.featureItem}>
          <ThemedText style={styles.featureBullet}>✓</ThemedText>
          <ThemedText style={styles.featureText}>View calendar and statistics</ThemedText>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  contentContainer: {
    flexGrow: 1,
    padding: 20,
    justifyContent: 'space-between',
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
    marginTop: 20,
  },
  appName: {
    fontSize: 32,
    fontWeight: '700',
    color: '#007AFF',
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  form: {
    marginBottom: 32,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: '#1a1a1a',
    backgroundColor: '#f9f9f9',
  },
  infoBox: {
    backgroundColor: '#E3F2FD',
    borderRadius: 10,
    padding: 14,
    marginBottom: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#007AFF',
  },
  infoTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#007AFF',
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  infoText: {
    fontSize: 13,
    color: '#1a1a1a',
    marginBottom: 4,
    fontFamily: 'monospace',
  },
  loginButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  loginButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  setupLink: {
    marginTop: 12,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#007AFF',
  },
  setupLinkText: {
    color: '#007AFF',
    fontSize: 14,
    fontWeight: '600',
  },
  backLink: {
    marginTop: 8,
    paddingVertical: 10,
    alignItems: 'center',
  },
  backLinkText: {
    color: '#666',
    fontSize: 14,
    fontWeight: '500',
  },
  features: {
    marginTop: 20,
  },
  featuresTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 12,
  },
  featureItem: {
    flexDirection: 'row',
    marginBottom: 12,
    alignItems: 'center',
  },
  featureBullet: {
    fontSize: 18,
    color: '#34C759',
    marginRight: 10,
    fontWeight: '700',
  },
  featureText: {
    fontSize: 13,
    color: '#666',
    flex: 1,
  },
});
