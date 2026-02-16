import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { useTaskStore, Task } from '@/store/taskStore';
import { ThemedText } from './themed-text';

interface CalendarSidebarProps {
  onDateSelect?: (date: string) => void;
}

export function CalendarSidebar({ onDateSelect }: CalendarSidebarProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<string | null>(
    new Date().toISOString().split('T')[0]
  );
  const tasks = useTaskStore((state) => state.tasks);

  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));
  };

  const handleSelectDate = (day: number) => {
    const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    const dateStr = date.toISOString().split('T')[0];
    setSelectedDate(dateStr);
    if (onDateSelect) {
      onDateSelect(dateStr);
    }
  };

  const getTasksForDate = (dateStr: string): Task[] => {
    return tasks.filter((task) => task.dueDate === dateStr && !task.completed);
  };

  const getTasksCountForDate = (dateStr: string): number => {
    return tasks.filter((task) => task.dueDate === dateStr).length;
  };

  const hasTasksOnDate = (day: number) => {
    const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    const dateStr = date.toISOString().split('T')[0];
    return getTasksCountForDate(dateStr) > 0;
  };

  const renderCalendarDays = () => {
    const daysInMonth = getDaysInMonth(currentDate);
    const firstDay = getFirstDayOfMonth(currentDate);
    const days = [];

    for (let i = 0; i < firstDay; i++) {
      days.push(
        <View key={`empty-${i}`} style={styles.emptyDay} />
      );
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
      const dateStr = date.toISOString().split('T')[0];
      const isSelected = selectedDate === dateStr;
      const isToday = new Date().toDateString() === date.toDateString();
      const hasTask = hasTasksOnDate(day);

      days.push(
        <TouchableOpacity
          key={day}
          style={[
            styles.dayButton,
            isSelected && styles.dayButtonSelected,
            isToday && styles.dayButtonToday,
          ]}
          onPress={() => handleSelectDate(day)}>
          <Text style={[styles.dayText, isSelected && styles.dayTextSelected]}>
            {day}
          </Text>
          {hasTask && <View style={styles.taskDot} />}
        </TouchableOpacity>
      );
    }

    return days;
  };

  const selectedDateTasks = selectedDate ? getTasksForDate(selectedDate) : [];
  const monthName = currentDate.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  return (
    <View style={styles.container}>
      {/* Calendar Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handlePrevMonth} style={styles.navButton}>
          <ThemedText style={styles.navButtonText}>←</ThemedText>
        </TouchableOpacity>
        <ThemedText style={styles.monthTitle}>{monthName}</ThemedText>
        <TouchableOpacity onPress={handleNextMonth} style={styles.navButton}>
          <ThemedText style={styles.navButtonText}>→</ThemedText>
        </TouchableOpacity>
      </View>

      {/* Weekday Headers */}
      <View style={styles.weekdayHeader}>
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
          <View key={day} style={styles.weekdayCell}>
            <ThemedText style={styles.weekdayText}>{day}</ThemedText>
          </View>
        ))}
      </View>

      {/* Calendar Grid */}
      <View style={styles.calendarGrid}>{renderCalendarDays()}</View>

      {/* Selected Date Tasks */}
      {selectedDate && (
        <View style={styles.tasksSection}>
          <ThemedText style={styles.tasksTitle}>
            Tasks for {new Date(selectedDate).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
            })}
          </ThemedText>

          {selectedDateTasks.length === 0 ? (
            <ThemedText style={styles.noTasksText}>No tasks scheduled</ThemedText>
          ) : (
            <ScrollView style={styles.tasksList} showsVerticalScrollIndicator={false}>
              {selectedDateTasks.map((task) => (
                <View
                  key={task.id}
                  style={[
                    styles.taskItem,
                    {
                      borderLeftColor:
                        task.priority === 'high'
                          ? '#FF3B30'
                          : task.priority === 'medium'
                            ? '#FF9500'
                            : '#34C759',
                    },
                  ]}>
                  <ThemedText style={styles.taskItemText} numberOfLines={2}>
                    {task.title}
                  </ThemedText>
                  <ThemedText style={styles.taskPriority}>
                    {task.priority === 'high'
                      ? '🔴 High'
                      : task.priority === 'medium'
                        ? '🟠 Medium'
                        : '🟢 Low'}
                  </ThemedText>
                </View>
              ))}
            </ScrollView>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 280,
    backgroundColor: '#ffffff',
    borderRightWidth: 1,
    borderRightColor: '#e0e0e0',
    paddingVertical: 16,
    paddingHorizontal: 12,
    height: '100%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingHorizontal: 4,
  },
  monthTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  navButton: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 6,
    backgroundColor: '#f0f0f0',
  },
  navButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#007AFF',
  },
  weekdayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  weekdayCell: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
  },
  weekdayText: {
    fontSize: 11,
    fontWeight: '600',
    opacity: 0.6,
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16,
    gap: 4,
  },
  emptyDay: {
    width: '14.28%',
    aspectRatio: 1,
  },
  dayButton: {
    width: '14.28%',
    aspectRatio: 1,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 6,
    backgroundColor: '#f9f9f9',
    position: 'relative',
  },
  dayButtonSelected: {
    backgroundColor: '#007AFF',
  },
  dayButtonToday: {
    borderWidth: 2,
    borderColor: '#007AFF',
  },
  dayText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#333',
  },
  dayTextSelected: {
    color: '#ffffff',
    fontWeight: '700',
  },
  taskDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#FF3B30',
    position: 'absolute',
    bottom: 4,
  },
  tasksSection: {
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    paddingTop: 12,
    flex: 1,
  },
  tasksTitle: {
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 8,
    opacity: 0.7,
    textTransform: 'uppercase',
  },
  tasksList: {
    flex: 1,
  },
  taskItem: {
    backgroundColor: '#f9f9f9',
    borderLeftWidth: 3,
    borderRadius: 6,
    padding: 8,
    marginBottom: 8,
  },
  taskItemText: {
    fontSize: 12,
    fontWeight: '500',
    marginBottom: 4,
  },
  taskPriority: {
    fontSize: 10,
    fontWeight: '600',
    opacity: 0.6,
  },
  noTasksText: {
    fontSize: 12,
    opacity: 0.5,
    textAlign: 'center',
    paddingVertical: 20,
  },
});
