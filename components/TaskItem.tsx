import React from 'react';
import { StyleSheet, TouchableOpacity, View, Modal, TextInput } from 'react-native';

import { useTaskStore, Task, TaskPriority } from '@/store/taskStore';
import { ThemedText } from './themed-text';

interface TaskItemProps {
  task: Task;
}

export function TaskItem({ task }: TaskItemProps) {
  const [isEditingOpen, setIsEditingOpen] = React.useState(false);
  const [editTitle, setEditTitle] = React.useState(task.title);
  const [editDescription, setEditDescription] = React.useState(task.description || '');
  const [editPriority, setEditPriority] = React.useState<TaskPriority>(task.priority);

  // Light theme only - no dark mode
  const toggleTask = useTaskStore((state) => state.toggleTask);
  const deleteTask = useTaskStore((state) => state.deleteTask);
  const updateTask = useTaskStore((state) => state.updateTask);

  const formatDate = (dateString?: string) => {
    if (!dateString) return null;
    const date = new Date(dateString);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    }
    if (date.toDateString() === tomorrow.toDateString()) {
      return 'Tomorrow';
    }

    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const getPriorityColor = (priority: TaskPriority) => {
    switch (priority) {
      case 'high':
        return '#FF3B30';
      case 'medium':
        return '#FF9500';
      case 'low':
        return '#34C759';
      default:
        return '#999';
    }
  };

  const getPriorityLabel = (priority: TaskPriority) => {
    const labels: Record<TaskPriority, string> = {
      high: '🔴 High',
      medium: '🟠 Medium',
      low: '🟢 Low',
    };
    return labels[priority];
  };

  const dueDateDisplay = formatDate(task.dueDate);
  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && !task.completed;

  const handleSaveEdit = () => {
    if (editTitle.trim()) {
      updateTask(task.id, editTitle, editPriority, task.dueDate, editDescription);
      setIsEditingOpen(false);
    }
  };

  return (
    <>
      <View
        style={[
          styles.container,
          {
            backgroundColor: '#f9f9f9',
            borderColor: isOverdue ? '#FF3B30' : '#e0e0e0',
          },
        ]}>
        <TouchableOpacity
          style={styles.checkboxContainer}
          onPress={() => toggleTask(task.id)}
          activeOpacity={0.7}>
          <View
            style={[
              styles.checkbox,
              task.completed && styles.checkboxChecked,
              { borderColor: task.completed ? '#34C759' : '#007AFF' },
            ]}>
            {task.completed && <ThemedText style={styles.checkmark}>✓</ThemedText>}
          </View>
        </TouchableOpacity>

        <View style={styles.titleContainer}>
          <ThemedText
            style={[
              styles.title,
              task.completed && styles.titleCompleted,
            ]}>
            {task.title}
          </ThemedText>
          {task.description && (
            <ThemedText style={[styles.description, { color: '#1a1a1a' }]}>
              {task.description}
            </ThemedText>
          )}
          <View style={styles.metaRow}>
            {dueDateDisplay && (
              <ThemedText
                style={[
                  styles.dueDate,
                  isOverdue && styles.overdueText,
                ]}>
                {isOverdue ? '🔴 ' : '📅 '}{dueDateDisplay}
              </ThemedText>
            )}
            <ThemedText style={[styles.priority, { color: getPriorityColor(task.priority) }]}>
              {getPriorityLabel(task.priority)}
            </ThemedText>
          </View>
        </View>

        <TouchableOpacity
          style={styles.editButton}
          onPress={() => setIsEditingOpen(true)}
          activeOpacity={0.7}>
          <ThemedText style={styles.editText}>✏️</ThemedText>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => deleteTask(task.id)}
          activeOpacity={0.7}>
          <ThemedText style={styles.deleteText}>✕</ThemedText>
        </TouchableOpacity>
      </View>

      {/* Edit Modal */}
      <Modal
        visible={isEditingOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setIsEditingOpen(false)}>
        <View style={styles.editModalOverlay}>
          <View
            style={[
              styles.editModalContent,
              { backgroundColor: '#ffffff' },
            ]}>
            <ThemedText style={styles.editModalTitle}>Edit Task</ThemedText>

            <TextInput
              style={[
                styles.editInput,
                {
                  color: '#000',
                  backgroundColor: '#f5f5f5',
                  borderColor: '#ddd',
                },
              ]}
              value={editTitle}
              onChangeText={setEditTitle}
              placeholder="Task title"
              placeholderTextColor="#999"
            />

            <TextInput
              style={[
                styles.editDescriptionInput,
                {
                  color: '#000',
                  backgroundColor: '#f5f5f5',
                  borderColor: '#ddd',
                },
              ]}
              value={editDescription}
              onChangeText={setEditDescription}
              placeholder="Task description (optional)"
              placeholderTextColor="#999"
              multiline
              numberOfLines={3}
            />

            <ThemedText style={styles.priorityLabel}>Priority</ThemedText>
            <View style={styles.priorityButtons}>
              {(
                ['low', 'medium', 'high'] as const
              ).map((p) => (
                <TouchableOpacity
                  key={p}
                  style={[
                    styles.priorityButton,
                    editPriority === p && styles.priorityButtonActive,
                    { borderColor: getPriorityColor(p) },
                  ]}
                  onPress={() => setEditPriority(p)}>
                  <ThemedText style={[styles.priorityButtonText, { color: getPriorityColor(p) }]}>
                    {getPriorityLabel(p)}
                  </ThemedText>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.editButtonsRow}>
              <TouchableOpacity
                style={styles.editCancelBtn}
                onPress={() => setIsEditingOpen(false)}>
                <ThemedText style={styles.editCancelText}>Cancel</ThemedText>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.editSaveBtn}
                onPress={handleSaveEdit}>
                <ThemedText style={styles.editSaveText}>Save</ThemedText>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginHorizontal: 16,
    marginVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
    elevation: 1,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 2,
  },
  checkboxContainer: {
    marginRight: 12,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    backgroundColor: '#34C759',
  },
  checkmark: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  titleContainer: {
    flex: 1,
  },
  title: {
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '600',
    color: '#1a1a1a',
  },
  description: {
    fontSize: 13,
    lineHeight: 18,
    marginTop: 4,
    color: '#1a1a1a',
  },
  titleCompleted: {
    textDecorationLine: 'line-through',
    color: '#666',
  },
  metaRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
    flexWrap: 'wrap',
  },
  dueDate: {
    fontSize: 12,
    fontWeight: '500',
    color: '#FF9500',
  },
  overdueText: {
    color: '#FF3B30',
    fontWeight: '700',
  },
  priority: {
    fontSize: 12,
    fontWeight: '600',
  },
  editButton: {
    marginHorizontal: 6,
    padding: 8,
  },
  editText: {
    fontSize: 14,
  },
  deleteButton: {
    marginLeft: 6,
    padding: 8,
  },
  deleteText: {
    color: '#FF3B30',
    fontSize: 16,
    fontWeight: '600',
  },
  editModalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  editModalContent: {
    width: '90%',
    borderRadius: 12,
    padding: 20,
    elevation: 5,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
  },
  editModalTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 16,
  },
  editInput: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 16,
    fontSize: 15,
  },
  editDescriptionInput: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 16,
    fontSize: 14,
    textAlignVertical: 'top',
  },
  priorityLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  priorityButtons: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 20,
  },
  priorityButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 2,
    alignItems: 'center',
  },
  priorityButtonActive: {
    backgroundColor: '#E7F3FF',
  },
  priorityButtonText: {
    fontWeight: '600',
    fontSize: 12,
  },
  editButtonsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  editCancelBtn: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    alignItems: 'center',
  },
  editCancelText: {
    fontWeight: '600',
    fontSize: 14,
    color: '#666',
  },
  editSaveBtn: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: '#007AFF',
    alignItems: 'center',
  },
  editSaveText: {
    color: 'white',
    fontWeight: '700',
    fontSize: 14,
  },
});
