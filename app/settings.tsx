import React from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { signOut } from 'firebase/auth';

import { ThemedText } from '@/components/themed-text';
import DashboardLayout from '@/components/DashboardLayout';
import { auth } from '@/lib/firebase';
import { useAuthStore } from '@/store/authStore';

interface SettingItem {
  label: string;
  description?: string;
  onPress?: () => void;
  color?: string;
  showDivider?: boolean;
}

interface SettingsSection {
  section: string;
  items: SettingItem[];
}

export default function SettingsScreen() {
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
              await signOut(auth);
              setCurrentUser(null);
              setUserProfile(null);
              router.replace('/login');
            } catch {
              Alert.alert('Error', 'Failed to sign out');
            }
          },
        },
      ]
    );
  };

  const settings: SettingsSection[] = [
    {
      section: 'Appearance',
      items: [
        {
          label: '☀️ Light Mode',
          description: 'Clean, easy-on-eyes white theme',
          showDivider: true,
        },
      ],
    },
    {
      section: 'Account',
      items: [
        {
          label: `📧 ${userProfile?.email || 'Email'}`,
          showDivider: true,
        },
        {
          label: `👤 ${userProfile?.username || 'Username'}`,
          showDivider: true,
        },
        {
          label: '👤 View Profile',
          onPress: () => router.push('/profile'),
          showDivider: true,
        },
      ],
    },
    {
      section: 'App Info',
      items: [
        {
          label: '📱 TaskFlow v1.0.0',
          description: 'Manage your tasks efficiently',
          showDivider: true,
        },
        {
          label: '✨ Features',
          description: 'Tasks, Calendar, Analytics',
          showDivider: true,
        },
      ],
    },
    {
      section: 'Administration',
      items: [
        {
          label: '🔐 Admin Panel',
          description: 'System administration dashboard',
          onPress: () => router.push('/admin-dashboard'),
          showDivider: false,
        },
      ],
    },
    {
      section: 'Actions',
      items: [
        {
          label: '🚪 Sign Out',
          onPress: handleLogout,
          color: '#FF3B30',
        },
      ],
    },
  ];

  return (
    <DashboardLayout headerTitle="Settings">
      <ScrollView style={[styles.container, { backgroundColor: '#ffffff' }]}>
        {settings.map((section, index) => (
          <View key={index} style={styles.section}>
            <ThemedText style={styles.sectionTitle}>{section.section}</ThemedText>
            <View
              style={[
                styles.sectionContent,
                {
                  backgroundColor: '#f9f9f9',
                  borderColor: '#e0e0e0',
                },
              ]}>
              {section.items.map((item, itemIndex) => (
                <View key={itemIndex}>
                  <TouchableOpacity
                    style={styles.settingItem}
                    onPress={item.onPress}
                    disabled={!item.onPress}>
                    <ThemedText
                      style={[
                        styles.settingLabel,
                        item.color && { color: item.color },
                      ]}>
                      {item.label}
                    </ThemedText>
                    {item.description && (
                      <ThemedText style={styles.settingDescription}>
                        {item.description}
                      </ThemedText>
                    )}
                  </TouchableOpacity>
                  {item.showDivider && <View style={styles.divider} />}
                </View>
              ))}
            </View>
          </View>
        ))}

        <View style={styles.infoSection}>
          <ThemedText style={styles.infoText}>TaskFlow v1.0</ThemedText>
          <ThemedText style={styles.infoSubtext}>
            A modern task management app
          </ThemedText>
        </View>
      </ScrollView>
    </DashboardLayout>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingVertical: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    marginLeft: 16,
    color: '#1a1a1a',
    textTransform: 'uppercase',
  },
  sectionContent: {
    marginHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
  },
  settingItem: {
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1a1a1a',
  },
  settingDescription: {
    fontSize: 13,
    color: '#666',
    marginTop: 4,
  },
  divider: {
    height: 1,
    backgroundColor: '#e0e0e0',
    marginLeft: 16,
  },
  infoSection: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  infoText: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
    color: '#1a1a1a',
  },
  infoSubtext: {
    fontSize: 14,
    color: '#666',
  },
});
