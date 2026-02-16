import React, { useEffect } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import DashboardLayout from '@/components/DashboardLayout';
import { ThemedText } from '@/components/themed-text';
import { useTaskStore } from '@/store/taskStore';
import { useAuthStore } from '@/store/authStore';

export default function Home() {
  const router = useRouter();
  const { tasks, loadTasks } = useTaskStore();
  const { userProfile } = useAuthStore();

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  // Calculate stats
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.completed).length;
  const pendingTasks = totalTasks - completedTasks;
  const highPriorityTasks = tasks.filter((t) => t.priority === 'high' && !t.completed).length;
  
  // Calculate expiring tasks (due within 3 days)
  const today = new Date();
  const threeDaysLater = new Date(today.getTime() + 3 * 24 * 60 * 60 * 1000);
  const expiringTasks = tasks.filter((t) => {
    if (!t.dueDate || t.completed) return false;
    const dueDate = new Date(t.dueDate);
    return dueDate >= today && dueDate <= threeDaysLater;
  }).length;

  const completionPercentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  return (
    <DashboardLayout headerTitle="Dashboard">
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {/* Welcome Header */}
        <View style={styles.header}>
          <ThemedText style={styles.welcomeText}>
            Welcome, {userProfile?.username || 'User'}!
          </ThemedText>
          <ThemedText style={styles.subtitle}>Here&apos;s your task overview</ThemedText>
        </View>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          {/* Total Tasks */}
          <TouchableOpacity
            style={[styles.statTile, styles.tileBlue]}
            onPress={() => router.push('/(tabs)')}
            activeOpacity={0.7}>
            <ThemedText style={styles.statNumber}>{totalTasks}</ThemedText>
            <ThemedText style={styles.statLabel}>Total Tasks</ThemedText>
            <ThemedText style={styles.statDescription}>All your tasks</ThemedText>
          </TouchableOpacity>

          {/* Completed Tasks */}
          <TouchableOpacity
            style={[styles.statTile, styles.tileGreen]}
            onPress={() => router.push('/(tabs)')}
            activeOpacity={0.7}>
            <ThemedText style={styles.statNumber}>{completedTasks}</ThemedText>
            <ThemedText style={styles.statLabel}>Completed</ThemedText>
            <ThemedText style={styles.statDescription}>{completionPercentage}% done</ThemedText>
          </TouchableOpacity>

          {/* Pending Tasks */}
          <TouchableOpacity
            style={[styles.statTile, styles.tileOrange]}
            onPress={() => router.push('/(tabs)')}
            activeOpacity={0.7}>
            <ThemedText style={styles.statNumber}>{pendingTasks}</ThemedText>
            <ThemedText style={styles.statLabel}>Pending</ThemedText>
            <ThemedText style={styles.statDescription}>In progress</ThemedText>
          </TouchableOpacity>

          {/* High Priority */}
          <TouchableOpacity
            style={[styles.statTile, styles.tileRed]}
            onPress={() => router.push('/(tabs)')}
            activeOpacity={0.7}>
            <ThemedText style={styles.statNumber}>{highPriorityTasks}</ThemedText>
            <ThemedText style={styles.statLabel}>High Priority</ThemedText>
            <ThemedText style={styles.statDescription}>Need attention</ThemedText>
          </TouchableOpacity>

          {/* Expiring Soon */}
          <TouchableOpacity
            style={[styles.statTile, styles.tilePurple]}
            onPress={() => router.push('/(tabs)')}
            activeOpacity={0.7}>
            <ThemedText style={styles.statNumber}>{expiringTasks}</ThemedText>
            <ThemedText style={styles.statLabel}>Expiring</ThemedText>
            <ThemedText style={styles.statDescription}>Due within 3 days</ThemedText>
          </TouchableOpacity>

          {/* Quick Actions */}
          <TouchableOpacity
            style={[styles.statTile, styles.tileAction]}
            onPress={() => router.push('/(tabs)')}
            activeOpacity={0.7}>
            <ThemedText style={styles.actionEmoji}>➕</ThemedText>
            <ThemedText style={styles.statLabel}>Add Task</ThemedText>
            <ThemedText style={styles.statDescription}>Create new task</ThemedText>
          </TouchableOpacity>
        </View>

        {/* Quick Action Buttons */}
        <View style={styles.quickActions}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => router.push('/(tabs)')}
            activeOpacity={0.7}>
            <ThemedText style={styles.actionButtonText}>📋 View All Tasks</ThemedText>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => router.push('/(tabs)/calendar')}
            activeOpacity={0.7}>
            <ThemedText style={styles.actionButtonText}>📅 View Calendar</ThemedText>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </DashboardLayout>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
    padding: 20,
  },
  header: {
    marginBottom: 32,
  },
  welcomeText: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    marginBottom: 24,
  },
  statTile: {
    width: '48%',
    borderRadius: 16,
    padding: 20,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
  },
  tileBlue: {
    backgroundColor: '#E8F4F8',
  },
  tileGreen: {
    backgroundColor: '#E8F5E9',
  },
  tileOrange: {
    backgroundColor: '#FFF3E0',
  },
  tileRed: {
    backgroundColor: '#FFEBEE',
  },
  tilePurple: {
    backgroundColor: '#F3E5F5',
  },
  tileAction: {
    backgroundColor: '#E3F2FD',
  },
  statNumber: {
    fontSize: 36,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 8,
  },
  statLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 4,
  },
  statDescription: {
    fontSize: 12,
    color: '#666',
    fontWeight: '400',
  },
  actionEmoji: {
    fontSize: 32,
    marginBottom: 8,
  },
  quickActions: {
    gap: 12,
    marginBottom: 20,
  },
  actionButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
  },
  actionButtonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '600',
  },
});
