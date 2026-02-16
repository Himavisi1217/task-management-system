import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import DashboardLayout from '@/components/DashboardLayout';
import { FullCalendarView } from '@/components/FullCalendarView';
import { useTaskStore } from '@/store/taskStore';

export default function CalendarPage() {
  const { loadTasks } = useTaskStore();
  
  useEffect(() => {
    loadTasks();
  }, [loadTasks]);
  return (
    <DashboardLayout headerTitle="Calendar">
      <View style={styles.container}>
        <FullCalendarView visible={true} onClose={() => {}} isFullPage={true} />
      </View>
    </DashboardLayout>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
});
