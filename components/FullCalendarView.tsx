import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Text,
  ScrollView,
  Modal,
} from 'react-native';
import { ThemedText } from './themed-text';
import { useTaskStore } from '@/store/taskStore';

interface FullCalendarViewProps {
  visible: boolean;
  onClose: () => void;
  isFullPage?: boolean;
}

export function FullCalendarView({ visible, onClose, isFullPage = false }: FullCalendarViewProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const tasks = useTaskStore((state) => state.tasks);

  const daysInMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  const firstDayOfMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth(), 1).getDay();

  const monthName = currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));
  };

  const getTasksForDate = (dateStr: string) => {
    return tasks.filter((task) => task.dueDate === dateStr && !task.completed);
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return '#FF3B30';
      case 'medium':
        return '#FF9500';
      case 'low':
        return '#34C759';
      default:
        return '#007AFF';
    }
  };

  const renderCalendar = () => {
    const days = [];
    const totalDays = daysInMonth(currentDate);
    const firstDay = firstDayOfMonth(currentDate);

    // Empty cells for days before month starts
    for (let i = 0; i < firstDay; i++) {
      days.push(null);
    }

    // Days of the month
    for (let day = 1; day <= totalDays; day++) {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
      const dateStr = date.toISOString().split('T')[0];
      const dayTasks = getTasksForDate(dateStr);
      const isToday = new Date().toISOString().split('T')[0] === dateStr;

      days.push(
        <TouchableOpacity
          key={`${currentDate.getMonth()}-${day}`}
          style={[
            styles.dayCell,
            selectedDate === dateStr && styles.selectedDay,
            {
              backgroundColor:
                selectedDate === dateStr
                  ? '#007AFF'
                  : '#fff',
              borderColor: isToday ? '#007AFF' : '#e0e0e0',
            },
          ]}
          onPress={() => setSelectedDate(dateStr)}>
          <ThemedText
            style={[
              styles.dayText,
              selectedDate === dateStr && styles.selectedDayText,
              isToday && !selectedDate && styles.todayText,
            ]}>
            {day}
          </ThemedText>
          {dayTasks.length > 0 && (
            <View
              style={[
                styles.taskIndicator,
                { backgroundColor: dayTasks[0].priority === 'high' ? '#FF3B30' : dayTasks[0].priority === 'medium' ? '#FF9500' : '#34C759' },
              ]}
            />
          )}
        </TouchableOpacity>
      );
    }

    return days;
  };

  const selectedDateTasks = getTasksForDate(selectedDate);
  const selectedDateObj = new Date(selectedDate + 'T00:00:00');
  const formattedDate = selectedDateObj.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  const contentView = (
    <View
      style={[
        styles.container,
        {
          backgroundColor: '#f5f5f5',
        },
      ]}>
      {/* Header */}
      <View
        style={[
          styles.header,
          {
            backgroundColor: '#fff',
            borderBottomColor: '#e0e0e0',
          },
        ]}>
        {!isFullPage && (
          <TouchableOpacity onPress={onClose}>
            <Text style={styles.closeBtn}>✕</Text>
          </TouchableOpacity>
        )}
        <ThemedText style={styles.headerTitle}>Full Calendar</ThemedText>
        <View style={styles.spacer} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Calendar Navigation */}
        <View
          style={[
            styles.calendarCard,
            {
              backgroundColor: '#fff',
            },
          ]}>
          <View style={styles.monthNavigation}>
            <TouchableOpacity onPress={handlePrevMonth} style={styles.navBtn}>
              <Text style={styles.navBtnText}>← Prev</Text>
            </TouchableOpacity>
            <ThemedText style={styles.monthTitle}>{monthName}</ThemedText>
            <TouchableOpacity onPress={handleNextMonth} style={styles.navBtn}>
              <Text style={styles.navBtnText}>Next →</Text>
            </TouchableOpacity>
          </View>

          {/* Weekday Headers */}
          <View style={styles.weekdayRow}>
            {weekdays.map((day) => (
              <View key={day} style={styles.weekdayCell}>
                <ThemedText style={styles.weekdayText}>{day}</ThemedText>
              </View>
            ))}
          </View>

          {/* Calendar Grid */}
          <View style={styles.calendarGrid}>{renderCalendar()}</View>
        </View>

        {/* Selected Date Tasks */}
        <View
          style={[
            styles.tasksCard,
            {
              backgroundColor: '#fff',
            },
          ]}>
          <ThemedText style={styles.selectedDateTitle}>{formattedDate}</ThemedText>

          {selectedDateTasks.length === 0 ? (
            <View style={styles.emptyState}>
              <ThemedText style={styles.emptyText}>No tasks scheduled for this day</ThemedText>
            </View>
          ) : (
            <View>
              {selectedDateTasks.map((task) => (
                <View
                  key={task.id}
                  style={[
                    styles.taskCard,
                    {
                      borderLeftColor: getPriorityColor(task.priority),
                      backgroundColor: '#f9f9f9',
                    },
                  ]}>
                  <View style={styles.taskHeader}>
                    <ThemedText style={styles.taskTitle}>{task.title}</ThemedText>
                    <View
                      style={[
                        styles.priorityBadge,
                        { backgroundColor: getPriorityColor(task.priority) },
                      ]}>
                      <Text style={styles.priorityText}>
                        {task.priority === 'high' ? 'High' : task.priority === 'medium' ? 'Med' : 'Low'}
                      </Text>
                    </View>
                  </View>
                  {task.description && (
                    <ThemedText style={styles.taskDescription}>{task.description}</ThemedText>
                  )}
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );

  if (isFullPage) {
    return contentView;
  }

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose} presentationStyle="pageSheet">
      {contentView}
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  closeBtn: {
    fontSize: 28,
    fontWeight: '300',
  },
  spacer: {
    width: 28,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  calendarCard: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
  },
  monthNavigation: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  navBtn: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#007AFF',
  },
  navBtnText: {
    fontWeight: '600',
    fontSize: 12,
    color: '#007AFF',
  },
  monthTitle: {
    fontSize: 18,
    fontWeight: '700',    color: '#1a1a1a',  },
  weekdayRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  weekdayCell: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
  },
  weekdayText: {
    fontWeight: '600',
    fontSize: 12,
    color: '#1a1a1a',
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: '14.28%',
    aspectRatio: 1,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 8,
    position: 'relative',
  },
  dayText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1a1a1a',
  },
  todayText: {
    color: '#007AFF',
  },
  selectedDay: {
    backgroundColor: '#007AFF',
  },
  selectedDayText: {
    color: '#fff',
    fontWeight: '700',
  },
  taskIndicator: {
    width: 6,
    height: 6,
    borderRadius: 3,
    position: 'absolute',
    bottom: 4,
  },
  tasksCard: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
  },
  selectedDateTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 12,
    color: '#1a1a1a',
  },
  emptyState: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: '#1a1a1a',
  },
  taskCard: {
    borderLeftWidth: 4,
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
  },
  taskHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  taskTitle: {
    fontSize: 15,
    fontWeight: '600',
    flex: 1,
    color: '#1a1a1a',
  },
  priorityBadge: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 4,
  },
  priorityText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '700',
  },
  taskDescription: {
    fontSize: 13,
    color: '#1a1a1a',
    lineHeight: 18,
  },
});
