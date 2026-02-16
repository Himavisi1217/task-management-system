import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Alert, ActivityIndicator, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { ThemedText } from '@/components/themed-text';
import { setupAdminAccount } from '@/lib/setupAdmin';

export default function SetupScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleSetupAdmin = async () => {
    setLoading(true);
    try {
      const result = await setupAdminAccount();
      if (result.success) {
        Alert.alert('Success', result.message, [
          {
            text: 'Go to Admin Login',
            onPress: () => router.push('/admin-login'),
          },
        ]);
      } else {
        Alert.alert('Error', result.message || 'Failed to setup admin account');
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: '#ffffff' }]}>
      <View style={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <ThemedText style={[styles.title, { color: '#1a1a1a' }]}>🔧 Setup TaskFlow</ThemedText>
          <ThemedText style={[styles.subtitle, { color: '#666' }]}>
            Initialize your application with default credentials
          </ThemedText>
        </View>

        {/* Admin Setup Card */}
        <View style={[styles.card, { backgroundColor: '#f0f7ff', borderColor: '#007AFF' }]}>
          <ThemedText style={[styles.cardTitle, { color: '#1a1a1a' }]}>👨‍💼 Admin Account</ThemedText>
          <ThemedText style={[styles.cardDescription, { color: '#666' }]}>
            Create the default administrator account for system management
          </ThemedText>

          {/* Credentials Display */}
          <View style={[styles.credentialsBox, { backgroundColor: '#fff', borderColor: '#e0e0e0' }]}>
            <ThemedText style={[styles.credentialLabel, { color: '#1a1a1a' }]}>Email</ThemedText>
            <ThemedText style={[styles.credentialValue, { color: '#007AFF' }]}>
              admin@taskflow.com
            </ThemedText>

            <View style={styles.divider} />

            <ThemedText style={[styles.credentialLabel, { color: '#1a1a1a' }]}>Password</ThemedText>
            <ThemedText style={[styles.credentialValue, { color: '#007AFF' }]}>admin123</ThemedText>
          </View>

          {/* Setup Button */}
          <TouchableOpacity
            style={[styles.setupButton, loading && styles.buttonDisabled]}
            onPress={handleSetupAdmin}
            disabled={loading}
            activeOpacity={0.7}>
            {loading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <ThemedText style={[styles.setupButtonText, { color: '#fff' }]}>
                Create Admin Account
              </ThemedText>
            )}
          </TouchableOpacity>
        </View>

        {/* Regular User Setup Card */}
        <View style={[styles.card, { backgroundColor: '#f0fff0', borderColor: '#34C759' }]}>
          <ThemedText style={[styles.cardTitle, { color: '#1a1a1a' }]}>👤 Regular User</ThemedText>
          <ThemedText style={[styles.cardDescription, { color: '#666' }]}>
            Create a regular user account through the registration page
          </ThemedText>

          <TouchableOpacity
            style={[styles.setupButton, { backgroundColor: '#34C759' }]}
            onPress={() => router.push('/register')}
            activeOpacity={0.7}>
            <ThemedText style={[styles.setupButtonText, { color: '#fff' }]}>
              Go to Register
            </ThemedText>
          </TouchableOpacity>
        </View>

        {/* Instructions */}
        <View style={[styles.instructionsCard, { backgroundColor: '#fff9f0', borderColor: '#FF9500' }]}>
          <ThemedText style={[styles.instructionsTitle, { color: '#1a1a1a' }]}>📋 Instructions</ThemedText>
          <View style={styles.instructionItem}>
            <ThemedText style={[styles.instructionNumber, { color: '#FF9500' }]}>1.</ThemedText>
            <ThemedText style={[styles.instructionText, { color: '#666' }]}>
              Click &quot;Create Admin Account&quot; to set up the administrator
            </ThemedText>
          </View>
          <View style={styles.instructionItem}>
            <ThemedText style={[styles.instructionNumber, { color: '#FF9500' }]}>2.</ThemedText>
            <ThemedText style={[styles.instructionText, { color: '#666' }]}>
              Use the admin credentials to access the admin panel
            </ThemedText>
          </View>
          <View style={styles.instructionItem}>
            <ThemedText style={[styles.instructionNumber, { color: '#FF9500' }]}>3.</ThemedText>
            <ThemedText style={[styles.instructionText, { color: '#666' }]}>
              Create regular user accounts via registration
            </ThemedText>
          </View>
        </View>

        {/* Skip Setup Button */}
        <TouchableOpacity
          style={[styles.skipButton]}
          onPress={() => router.push('/login')}
          activeOpacity={0.7}>
          <ThemedText style={[styles.skipButtonText, { color: '#007AFF' }]}>
            Skip Setup (Go to Login)
          </ThemedText>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  content: {
    padding: 16,
    paddingVertical: 24,
  },
  header: {
    marginBottom: 24,
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    textAlign: 'center',
  },
  card: {
    borderRadius: 12,
    borderWidth: 2,
    padding: 20,
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
  },
  cardDescription: {
    fontSize: 14,
    marginBottom: 16,
    lineHeight: 20,
  },
  credentialsBox: {
    borderRadius: 8,
    borderWidth: 1,
    padding: 16,
    marginBottom: 16,
  },
  credentialLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 4,
  },
  credentialValue: {
    fontSize: 16,
    fontWeight: '700',
    fontFamily: Platform.select({ ios: 'Courier New', android: 'monospace' }),
  },
  divider: {
    height: 1,
    backgroundColor: '#e0e0e0',
    marginVertical: 12,
  },
  setupButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonDisabled: {
    backgroundColor: '#ccc',
  },
  setupButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  skipButton: {
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#007AFF',
    marginTop: 24,
  },
  skipButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  instructionsCard: {
    borderRadius: 12,
    borderWidth: 2,
    padding: 16,
    marginBottom: 16,
  },
  instructionsTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 12,
  },
  instructionItem: {
    flexDirection: 'row',
    marginBottom: 12,
    alignItems: 'flex-start',
  },
  instructionNumber: {
    fontSize: 14,
    fontWeight: '700',
    marginRight: 12,
    width: 24,
  },
  instructionText: {
    fontSize: 13,
    flex: 1,
    lineHeight: 18,
  },
});
