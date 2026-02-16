import React from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { signOut } from 'firebase/auth';
import { ThemedText } from '@/components/themed-text';
import DashboardLayout from '@/components/DashboardLayout';
import { auth } from '@/lib/firebase';
import { useAuthStore } from '@/store/authStore';

export default function ProfileScreen() {
  const router = useRouter();
  const setCurrentUser = useAuthStore((state) => state.setCurrentUser);
  const setUserProfile = useAuthStore((state) => state.setUserProfile);
  const userProfile = useAuthStore((state) => state.userProfile);

  const handleLogout = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            try {
              // Sign out from Firebase if user is authenticated
              const currentFirebaseUser = auth.currentUser;
              if (currentFirebaseUser) {
                await signOut(auth);
              }
              
              // Clear auth store
              setCurrentUser(null);
              setUserProfile(null);
              
              // Navigate back to login
              setTimeout(() => {
                router.replace('/login');
              }, 100);
            } catch (err) {
              console.error('Logout error:', err);
              // Even if signOut fails, clear local state
              setCurrentUser(null);
              setUserProfile(null);
              setTimeout(() => {
                router.replace('/login');
              }, 100);
            }
          },
        },
      ]
    );
  };

  return (
    <DashboardLayout headerTitle="Profile">
      <ScrollView style={[styles.container, { backgroundColor: '#ffffff' }]}>
        {/* Profile Header Card */}
        <View style={[styles.profileCard, { backgroundColor: '#f0f7ff', borderColor: '#007AFF' }]}>
          <View style={styles.avatarContainer}>
            <View style={[styles.avatar, { backgroundColor: '#007AFF' }]}>
              <ThemedText style={styles.avatarText}>
                {userProfile?.username?.charAt(0).toUpperCase() || 'U'}
              </ThemedText>
            </View>
            {userProfile?.role === 'admin' && (
              <View style={[styles.adminBadge, { backgroundColor: '#FF9500' }]}>
                <ThemedText style={styles.adminBadgeText}>👑</ThemedText>
              </View>
            )}
          </View>
          <ThemedText style={[styles.username, { color: '#1a1a1a' }]}>
            {userProfile?.username || 'User'}
          </ThemedText>
          <ThemedText style={[styles.email, { color: '#666' }]}>
            {userProfile?.email || 'No email'}
          </ThemedText>
          <View style={[styles.accessBadge, { backgroundColor: userProfile?.role === 'admin' ? '#FF9500' : '#34C759' }]}>
            <ThemedText style={[styles.accessBadgeText, { color: '#fff' }]}>
              {userProfile?.role === 'admin' ? '👨‍💼 Administrator' : '👤 Regular User'}
            </ThemedText>
          </View>
        </View>

        {/* Account Info Section */}
        <View style={styles.section}>
          <ThemedText style={[styles.sectionTitle, { color: '#1a1a1a' }]}>Account Information</ThemedText>
          <View style={[styles.infoCard, { backgroundColor: '#f9f9f9', borderColor: '#e0e0e0' }]}>
            <View style={styles.infoRow}>
              <ThemedText style={[styles.infoLabel, { color: '#666' }]}>Username</ThemedText>
              <ThemedText style={[styles.infoValue, { color: '#1a1a1a' }]}>
                {userProfile?.username || 'Not set'}
              </ThemedText>
            </View>
            <View style={styles.divider} />
            <View style={styles.infoRow}>
              <ThemedText style={[styles.infoLabel, { color: '#666' }]}>Email</ThemedText>
              <ThemedText style={[styles.infoValue, { color: '#1a1a1a' }]}>
                {userProfile?.email || 'Not set'}
              </ThemedText>
            </View>
            <View style={styles.divider} />
            <View style={styles.infoRow}>
              <ThemedText style={[styles.infoLabel, { color: '#666' }]}>Account Type</ThemedText>
              <ThemedText style={[styles.infoValue, { color: '#1a1a1a' }]}>
                {userProfile?.role === 'admin' ? 'Administrator' : 'Regular User'}
              </ThemedText>
            </View>
          </View>
        </View>

        {/* App Stats */}
        <View style={styles.section}>
          <ThemedText style={[styles.sectionTitle, { color: '#1a1a1a' }]}>About TaskFlow</ThemedText>
          <View style={[styles.infoCard, { backgroundColor: '#f9f9f9', borderColor: '#e0e0e0' }]}>
            <View style={styles.infoRow}>
              <ThemedText style={[styles.infoLabel, { color: '#666' }]}>Version</ThemedText>
              <ThemedText style={[styles.infoValue, { color: '#1a1a1a' }]}>1.0.0</ThemedText>
            </View>
            <View style={styles.divider} />
            <View style={styles.infoRow}>
              <ThemedText style={[styles.infoLabel, { color: '#666' }]}>Features</ThemedText>
              <ThemedText style={[styles.infoValue, { color: '#1a1a1a' }]}>Task Management, Calendar, Analytics</ThemedText>
            </View>
            <View style={styles.divider} />
            <View style={styles.infoRow}>
              <ThemedText style={[styles.infoLabel, { color: '#666' }]}>Theme</ThemedText>
              <ThemedText style={[styles.infoValue, { color: '#1a1a1a' }]}>Light Mode</ThemedText>
            </View>
          </View>
        </View>

        {/* Sign Out Button */}
        <TouchableOpacity
          style={[styles.signOutButton, { backgroundColor: '#FF3B30' }]}
          onPress={handleLogout}>
          <ThemedText style={[styles.signOutButtonText, { color: '#fff' }]}>🚪 Sign Out</ThemedText>
        </TouchableOpacity>
      </ScrollView>
    </DashboardLayout>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  profileCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 24,
    alignItems: 'center',
    marginBottom: 24,
  },
  avatarContainer: {
    marginBottom: 16,
    position: 'relative',
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 36,
    fontWeight: '700',
    color: '#fff',
  },
  adminBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  adminBadgeText: {
    fontSize: 16,
  },
  username: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 4,
  },
  email: {
    fontSize: 14,
    marginBottom: 12,
  },
  accessBadge: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
  },
  accessBadgeText: {
    fontWeight: '600',
    fontSize: 13,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 12,
  },
  infoCard: {
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  infoLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'right',
    flex: 1,
    marginLeft: 8,
  },
  divider: {
    height: 1,
    backgroundColor: '#e0e0e0',
  },
  signOutButton: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 24,
  },
  signOutButtonText: {
    fontSize: 16,
    fontWeight: '700',
  },
});
