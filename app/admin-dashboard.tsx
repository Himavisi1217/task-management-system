import React, { useMemo } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Alert, Modal, TextInput } from 'react-native';
import { useRouter } from 'expo-router';
import { ThemedText } from '@/components/themed-text';
import DashboardLayout from '@/components/DashboardLayout';
import { useTaskStore, TaskPriority } from '@/store/taskStore';
import { useAuthStore } from '@/store/authStore';

interface TaskStats {
  total: number;
  completed: number;
  pending: number;
  highPriority: number;
  mediumPriority: number;
  lowPriority: number;
  completionRate: number;
  overdue: number;
}

export default function AdminDashboardScreen() {
  const router = useRouter();
  const { tasks, updateTask, deleteTask } = useTaskStore();
  const userProfile = useAuthStore((state) => state.userProfile);
  const [editingTask, setEditingTask] = React.useState<any>(null);
  const [showEditModal, setShowEditModal] = React.useState(false);
  const [editTitle, setEditTitle] = React.useState('');
  const [editDescription, setEditDescription] = React.useState('');
  const [editPriority, setEditPriority] = React.useState('medium');

  // Check if user is admin
  React.useEffect(() => {
    if (userProfile?.role !== 'admin') {
      Alert.alert('Access Denied', 'Only administrators can access this page');
      router.back();
    }
  }, [userProfile, router]);

  // Calculate statistics
  const stats: TaskStats = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return {
      total: tasks.length,
      completed: tasks.filter((t) => t.completed).length,
      pending: tasks.filter((t) => !t.completed).length,
      highPriority: tasks.filter((t) => t.priority === 'high' && !t.completed).length,
      mediumPriority: tasks.filter((t) => t.priority === 'medium' && !t.completed).length,
      lowPriority: tasks.filter((t) => t.priority === 'low' && !t.completed).length,
      completionRate: Math.round((tasks.filter((t) => t.completed).length / Math.max(tasks.length, 1)) * 100),
      overdue: tasks.filter((t) => {
        if (t.completed || !t.dueDate) return false;
        const dueDate = new Date(t.dueDate);
        dueDate.setHours(0, 0, 0, 0);
        return dueDate < today;
      }).length,
    };
  }, [tasks]);

  const handleEditTask = (task: any) => {
    setEditingTask(task);
    setEditTitle(task.title);
    setEditDescription(task.description || '');
    setEditPriority(task.priority);
    setShowEditModal(true);
  };

  const handleSaveEdit = async () => {
    if (!editTitle.trim()) {
      Alert.alert('Error', 'Task title is required');
      return;
    }

    try {
      await updateTask(editingTask.id, editTitle, editPriority as TaskPriority, editingTask.dueDate, editDescription);
      setShowEditModal(false);
      Alert.alert('Success', 'Task updated successfully');
    } catch {
      Alert.alert('Error', 'Failed to update task');
    }
  };

  const handleDeleteTask = (taskId: string, title: string) => {
    Alert.alert(
      'Delete Task',
      `Are you sure you want to delete "${title}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            try {
              deleteTask(taskId);
              Alert.alert('Success', 'Task deleted successfully');
            } catch {
              Alert.alert('Error', 'Failed to delete task');
            }
          },
        },
      ]
    );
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

  const SimpleChart = ({ label, value, max, color }: any) => {
    const percentage = (value / Math.max(max, 1)) * 100;
    return (
      <View style={styles.chartItem}>
        <View style={styles.chartLabelRow}>
          <ThemedText style={[styles.chartLabel, { color: '#1a1a1a' }]}>{label}</ThemedText>
          <ThemedText style={[styles.chartValue, { color: '#1a1a1a' }]}>
            {value}
          </ThemedText>
        </View>
        <View style={[styles.chartBar, { backgroundColor: '#e0e0e0' }]}>
          <View
            style={[
              styles.chartBarFill,
              {
                width: `${percentage}%`,
                backgroundColor: color,
              },
            ]}>
            {percentage > 10 && (
              <ThemedText style={styles.chartPercent}>{Math.round(percentage)}%</ThemedText>
            )}
          </View>
        </View>
      </View>
    );
  };

  return (
    <DashboardLayout headerTitle="Admin Dashboard">
      <ScrollView style={[styles.container, { backgroundColor: '#ffffff' }]}>
        {/* Welcome Section */}
        <View style={[styles.welcomeCard, { backgroundColor: '#f0f7ff', borderColor: '#007AFF' }]}>
          <ThemedText style={[styles.welcomeTitle, { color: '#1a1a1a' }]}>
            👨‍💼 Admin Panel
          </ThemedText>
          <ThemedText style={[styles.welcomeSubtitle, { color: '#666' }]}>
            Full system control and monitoring
          </ThemedText>
        </View>

        {/* Key Metrics */}
        <View style={styles.section}>
          <ThemedText style={[styles.sectionTitle, { color: '#1a1a1a' }]}>📊 Key Metrics</ThemedText>
          <View style={[styles.metricsGrid, { backgroundColor: '#f9f9f9', borderColor: '#e0e0e0' }]}>
            <View style={styles.metricCard}>
              <ThemedText style={[styles.metricLabel, { color: '#666' }]}>Total Tasks</ThemedText>
              <ThemedText style={[styles.metricValue, { color: '#007AFF' }]}>{stats.total}</ThemedText>
            </View>
            <View style={styles.metricCard}>
              <ThemedText style={[styles.metricLabel, { color: '#666' }]}>Completed</ThemedText>
              <ThemedText style={[styles.metricValue, { color: '#34C759' }]}>{stats.completed}</ThemedText>
            </View>
            <View style={styles.metricCard}>
              <ThemedText style={[styles.metricLabel, { color: '#666' }]}>Pending</ThemedText>
              <ThemedText style={[styles.metricValue, { color: '#FF9500' }]}>{stats.pending}</ThemedText>
            </View>
            <View style={styles.metricCard}>
              <ThemedText style={[styles.metricLabel, { color: '#666' }]}>Completion %</ThemedText>
              <ThemedText style={[styles.metricValue, { color: '#5AC8FA' }]}>{stats.completionRate}%</ThemedText>
            </View>
            <View style={styles.metricCard}>
              <ThemedText style={[styles.metricLabel, { color: '#666' }]}>Overdue</ThemedText>
              <ThemedText style={[styles.metricValue, { color: '#FF3B30' }]}>{stats.overdue}</ThemedText>
            </View>
            <View style={styles.metricCard}>
              <ThemedText style={[styles.metricLabel, { color: '#666' }]}>High Priority</ThemedText>
              <ThemedText style={[styles.metricValue, { color: '#FF3B30' }]}>{stats.highPriority}</ThemedText>
            </View>
          </View>
        </View>

        {/* Priority Distribution */}
        <View style={styles.section}>
          <ThemedText style={[styles.sectionTitle, { color: '#1a1a1a' }]}>📈 Task Distribution by Priority</ThemedText>
          <View style={[styles.chartContainer, { backgroundColor: '#f9f9f9', borderColor: '#e0e0e0' }]}>
            <SimpleChart label="High Priority" value={stats.highPriority} max={stats.pending} color="#FF3B30" />
            <View style={styles.chartDivider} />
            <SimpleChart label="Medium Priority" value={stats.mediumPriority} max={stats.pending} color="#FF9500" />
            <View style={styles.chartDivider} />
            <SimpleChart label="Low Priority" value={stats.lowPriority} max={stats.pending} color="#34C759" />
          </View>
        </View>

        {/* Task Management */}
        <View style={styles.section}>
          <ThemedText style={[styles.sectionTitle, { color: '#1a1a1a' }]}>🛠️ Manage All Tasks</ThemedText>
          <View style={styles.tasksListContainer}>
            {tasks.length === 0 ? (
              <View style={styles.emptyState}>
                <ThemedText style={[styles.emptyStateText, { color: '#1a1a1a' }]}>
                  No tasks in the system
                </ThemedText>
              </View>
            ) : (
              tasks.map((task) => (
                <View
                  key={task.id}
                  style={[
                    styles.taskCard,
                    {
                      backgroundColor: task.completed ? '#f5f5f5' : '#ffffff',
                      borderLeftColor: getPriorityColor(task.priority),
                      borderColor: '#e0e0e0',
                    },
                  ]}>
                  <View style={styles.taskHeader}>
                    <View style={styles.taskInfo}>
                      <ThemedText
                        style={[
                          styles.taskTitle,
                          {
                            color: task.completed ? '#999' : '#1a1a1a',
                            textDecorationLine: task.completed ? 'line-through' : 'none',
                          },
                        ]}>
                        {task.title}
                      </ThemedText>
                      {task.description && (
                        <ThemedText style={[styles.taskDesc, { color: '#666' }]}>
                          {task.description}
                        </ThemedText>
                      )}
                    </View>
                    <View
                      style={[
                        styles.priorityBadge,
                        { backgroundColor: getPriorityColor(task.priority) },
                      ]}>
                      <ThemedText style={styles.priorityText}>
                        {task.priority[0].toUpperCase()}
                      </ThemedText>
                    </View>
                  </View>

                  <View style={styles.taskMeta}>
                    <ThemedText style={[styles.metaText, { color: '#666' }]}>
                      📅 {task.dueDate || 'No due date'}
                    </ThemedText>
                    <View style={styles.taskActions}>
                      <TouchableOpacity
                        style={[styles.actionBtn, { backgroundColor: '#007AFF' }]}
                        onPress={() => handleEditTask(task)}>
                        <ThemedText style={[styles.actionBtnText, { color: '#fff' }]}>✎ Edit</ThemedText>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.actionBtn, { backgroundColor: '#FF3B30' }]}
                        onPress={() => handleDeleteTask(task.id, task.title)}>
                        <ThemedText style={[styles.actionBtnText, { color: '#fff' }]}>🗑️ Delete</ThemedText>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              ))
            )}
          </View>
        </View>
      </ScrollView>

      {/* Edit Modal */}
      <Modal visible={showEditModal} animationType="slide" transparent={true}>
        <View style={[styles.modalOverlay, { backgroundColor: 'rgba(0, 0, 0, 0.5)' }]}>
          <View style={[styles.modalContent, { backgroundColor: '#ffffff' }]}>
            <ThemedText style={[styles.modalTitle, { color: '#1a1a1a' }]}>Edit Task</ThemedText>

            <ThemedText style={[styles.inputLabel, { color: '#1a1a1a' }]}>Title</ThemedText>
            <TextInput
              style={[styles.textInput, { borderColor: '#e0e0e0', color: '#1a1a1a' }]}
              placeholder="Task title"
              placeholderTextColor="#999"
              value={editTitle}
              onChangeText={setEditTitle}
            />

            <ThemedText style={[styles.inputLabel, { color: '#1a1a1a' }]}>Description</ThemedText>
            <TextInput
              style={[styles.textInputMulti, { borderColor: '#e0e0e0', color: '#1a1a1a' }]}
              placeholder="Task description"
              placeholderTextColor="#999"
              value={editDescription}
              onChangeText={setEditDescription}
              multiline
              numberOfLines={3}
            />

            <ThemedText style={[styles.inputLabel, { color: '#1a1a1a' }]}>Priority</ThemedText>
            <View style={styles.priorityButtonsRow}>
              {['low', 'medium', 'high'].map((priority) => (
                <TouchableOpacity
                  key={priority}
                  style={[
                    styles.priorityBtn,
                    {
                      backgroundColor: editPriority === priority ? getPriorityColor(priority) : '#f0f0f0',
                      borderColor: getPriorityColor(priority),
                    },
                  ]}
                  onPress={() => setEditPriority(priority)}>
                  <ThemedText
                    style={[
                      styles.priorityBtnText,
                      { color: editPriority === priority ? '#fff' : '#1a1a1a' },
                    ]}>
                    {priority.charAt(0).toUpperCase() + priority.slice(1)}
                  </ThemedText>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.modalButtonsRow}>
              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: '#e0e0e0' }]}
                onPress={() => setShowEditModal(false)}>
                <ThemedText style={[styles.modalBtnText, { color: '#1a1a1a' }]}>Cancel</ThemedText>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: '#007AFF' }]}
                onPress={handleSaveEdit}>
                <ThemedText style={[styles.modalBtnText, { color: '#fff' }]}>Save</ThemedText>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </DashboardLayout>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingVertical: 16,
  },
  welcomeCard: {
    marginHorizontal: 16,
    marginBottom: 24,
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
  },
  welcomeTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 4,
  },
  welcomeSubtitle: {
    fontSize: 14,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 12,
    marginLeft: 16,
  },
  metricsGrid: {
    marginHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  metricCard: {
    width: '48%',
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: 'center',
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#e0e0e0',
  },
  metricLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 4,
  },
  metricValue: {
    fontSize: 20,
    fontWeight: '700',
  },
  chartContainer: {
    marginHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
  },
  chartItem: {
    marginBottom: 16,
  },
  chartLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  chartLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  chartValue: {
    fontSize: 14,
    fontWeight: '700',
  },
  chartBar: {
    height: 24,
    borderRadius: 4,
    overflow: 'hidden',
  },
  chartBarFill: {
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  chartPercent: {
    fontSize: 11,
    fontWeight: '700',
    color: '#fff',
  },
  chartDivider: {
    height: 1,
    backgroundColor: '#e0e0e0',
    marginVertical: 12,
  },
  tasksListContainer: {
    marginHorizontal: 16,
  },
  emptyState: {
    paddingVertical: 32,
    alignItems: 'center',
  },
  emptyStateText: {
    fontSize: 14,
  },
  taskCard: {
    borderRadius: 10,
    borderLeftWidth: 4,
    borderWidth: 1,
    padding: 12,
    marginBottom: 12,
  },
  taskHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  taskInfo: {
    flex: 1,
    marginRight: 8,
  },
  taskTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  taskDesc: {
    fontSize: 12,
  },
  priorityBadge: {
    width: 28,
    height: 28,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  priorityText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
  },
  taskMeta: {
    gap: 8,
  },
  metaText: {
    fontSize: 12,
  },
  taskActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionBtn: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
    flex: 1,
    alignItems: 'center',
  },
  actionBtnText: {
    fontSize: 12,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '90%',
    maxHeight: '80%',
    borderRadius: 12,
    padding: 20,
    elevation: 5,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 6,
  },
  textInput: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
    fontSize: 14,
  },
  textInputMulti: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
    fontSize: 14,
    textAlignVertical: 'top',
  },
  priorityButtonsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  priorityBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 6,
    borderWidth: 1,
    alignItems: 'center',
  },
  priorityBtnText: {
    fontWeight: '600',
    fontSize: 12,
  },
  modalButtonsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  modalBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  modalBtnText: {
    fontWeight: '600',
    fontSize: 14,
  },
});
