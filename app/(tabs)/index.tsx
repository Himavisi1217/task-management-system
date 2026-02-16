import React, { useState } from 'react';
import { FlatList, StyleSheet, View, TouchableOpacity, Alert, ScrollView } from 'react-native';
import { signOut } from 'firebase/auth';
import { useRouter } from 'expo-router';

import { TaskInput } from '@/components/TaskInput';
import { TaskItem } from '@/components/TaskItem';
import { ThemedText } from '@/components/themed-text';
import DashboardLayout from '@/components/DashboardLayout';
import { FullCalendarView } from '@/components/FullCalendarView';
import { useTaskStore } from '@/store/taskStore';
import { useAuthStore } from '@/store/authStore';
import { auth } from '@/lib/firebase';

export default function TaskManagerScreen() {
  const router = useRouter();
  const { tasks, loadTasks } = useTaskStore();
  const userProfile = useAuthStore((state) => state.userProfile);
  const setCurrentUser = useAuthStore((state) => state.setCurrentUser);
  const setUserProfile = useAuthStore((state) => state.setUserProfile);
  const [showCalendar, setShowCalendar] = useState(false);

  React.useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const completedCount = tasks.filter((task) => task.completed).length;
  const totalCount = tasks.length;

  // Get tasks for this week
  const getThisWeekTasks = () => {
    const today = new Date();
    const weekStart = new Date(today);
    weekStart.setDate(today.getDate() - today.getDay());
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 6);

    return tasks.filter((task) => {
      if (!task.dueDate || task.completed) return false;
      const taskDate = new Date(task.dueDate);
      return taskDate >= weekStart && taskDate <= weekEnd;
    });
  };

  const thisWeekTasks = getThisWeekTasks();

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

  return (
    <DashboardLayout headerTitle={`My Tasks - @${userProfile?.username || 'User'}`}>
      <View style={[styles.content, { backgroundColor: '#ffffff' }]}>
        {tasks.length === 0 ? (
          <ScrollView contentContainerStyle={styles.emptyContainer}>
            {/* User Info and Logout */}
            <View style={styles.userSection}>
              <View>
                <ThemedText style={styles.greeting}>Welcome back!</ThemedText>
                {userProfile && (
                  <ThemedText style={styles.username}>@{userProfile.username}</ThemedText>
                )}
              </View>
              <TouchableOpacity style={styles.logoutButton} onPress={handleLogout} activeOpacity={0.7}>
                <ThemedText style={styles.logoutButtonText}>Sign Out</ThemedText>
              </TouchableOpacity>
            </View>

            <TaskInput />

            <View style={styles.noTasksContainer}>
              <ThemedText style={styles.emptyTitle}>No tasks yet</ThemedText>
              <ThemedText style={styles.emptySubtitle}>
                Add your first task to get started!
              </ThemedText>
            </View>
          </ScrollView>
        ) : (
          <FlatList
            ListHeaderComponent={
              <>
                {/* User Info and Logout */}
                <View style={styles.userSection}>
                  <View>
                    <ThemedText style={styles.greeting}>Welcome back!</ThemedText>
                    {userProfile && (
                      <ThemedText style={styles.username}>@{userProfile.username}</ThemedText>
                    )}
                  </View>
                  <TouchableOpacity style={styles.logoutButton} onPress={handleLogout} activeOpacity={0.7}>
                    <ThemedText style={styles.logoutButtonText}>Sign Out</ThemedText>
                  </TouchableOpacity>
                </View>

                <TaskInput />

                {/* This Week My Tasks Section */}
                {thisWeekTasks.length > 0 && (
                  <View style={[styles.weekSection, { backgroundColor: '#f9f9f9', borderColor: '#e0e0e0' }]}>
                    <View style={styles.weekHeader}>
                      <ThemedText style={styles.weekTitle}>This Week&apos;s Tasks</ThemedText>
                      <TouchableOpacity
                        style={styles.calendarBtn}
                        onPress={() => setShowCalendar(true)}>
                        <ThemedText style={styles.calendarBtnText}>📅 View Calendar</ThemedText>
                      </TouchableOpacity>
                    </View>
                    <FlatList
                      data={thisWeekTasks}
                      keyExtractor={(item) => item.id}
                      renderItem={({ item }) => <TaskItem task={item} />}
                      scrollEnabled={false}
                      contentContainerStyle={styles.weekTasksContent}
                    />
                  </View>
                )}

                {/* All Tasks Section Header */}
                <View style={styles.statsContainer}>
                  <ThemedText style={styles.statsText}>
                    {completedCount} of {totalCount} completed
                  </ThemedText>
                </View>
                <View style={styles.allTasksLabel}>
                  <ThemedText style={styles.allTasksTitle}>All Tasks</ThemedText>
                </View>
              </>
            }
            data={tasks}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => <TaskItem task={item} />}
            scrollEnabled={true}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={true}
          />
        )}
      </View>

      <FullCalendarView visible={showCalendar} onClose={() => setShowCalendar(false)} />
    </DashboardLayout>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
  },
  userSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    paddingTop: 16,
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  greeting: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1a1a1a',
    marginBottom: 4,
  },
  username: {
    fontSize: 16,
    fontWeight: '600',
  },
  logoutButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#FF3B30',
    borderRadius: 6,
  },
  logoutButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 12,
  },
  statsContainer: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  statsDivisor: {
    paddingVertical: 12,
    marginBottom: 8,
  },
  statsText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1a1a1a',
  },
  weekSection: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
    marginBottom: 20,
    marginHorizontal: 16,
  },
  weekHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  weekTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  calendarBtn: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#007AFF',
    borderRadius: 6,
  },
  calendarBtnText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 12,
  },
  weekTasksContent: {
    paddingBottom: 8,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  noTasksContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 32,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#1a1a1a',
    textAlign: 'center',
  },
  allTasksLabel: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    marginBottom: 8,
  },
  allTasksTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1a1a1a',
  },
  listContent: {
    paddingBottom: 16,
    paddingHorizontal: 16,
  },
});

