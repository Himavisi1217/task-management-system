import React, { useState } from 'react';
import {
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
  Modal,
  Text,
  ScrollView,
} from 'react-native';

import { useTaskStore, TaskPriority } from '@/store/taskStore';
import { ThemedText } from './themed-text';

export function TaskInput() {
  const [input, setInput] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [showPriorityMenu, setShowPriorityMenu] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  // Light theme only - no dark mode
  const addTask = useTaskStore((state) => state.addTask);

  const getPriorityColor = (p: TaskPriority) => {
    switch (p) {
      case 'high':
        return '#FF3B30';
      case 'medium':
        return '#FF9500';
      case 'low':
        return '#34C759';
    }
  };

  const handleAdd = () => {
    if (input.trim()) {
      addTask(input.trim(), priority, dueDate || undefined, description || undefined);
      setInput('');
      setDescription('');
      setDueDate('');
      setPriority('medium');
    }
  };

  const renderDatePicker = () => {
    const today = new Date();
    const days = [];
    
    for (let i = 0; i < 30; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() + i);
      const dateStr = date.toISOString().split('T')[0];
      const displayDate = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
      days.push({ dateStr, displayDate });
    }

    return (
      <Modal
        visible={showDatePicker}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowDatePicker(false)}>
        <View style={[styles.datePickerOverlay, { backgroundColor: 'rgba(0,0,0,0.5)' }]}>
          <View
            style={[
              styles.datePickerContent,
              {
                backgroundColor: '#fff',
              },
            ]}>
            <View style={styles.datePickerHeader}>
              <ThemedText style={[styles.datePickerTitle, { color: '#1a1a1a' }]}>Select Due Date</ThemedText>
              <TouchableOpacity onPress={() => setShowDatePicker(false)}>
                <Text style={[styles.closeBtn, { color: '#1a1a1a' }]}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.dateList}>
              {days.map(({ dateStr, displayDate }) => (
                <TouchableOpacity
                  key={dateStr}
                  style={[
                    styles.dateItem,
                    dueDate === dateStr && styles.dateItemSelected,
                    {
                      backgroundColor:
                        dueDate === dateStr
                          ? '#007AFF'
                          : '#f5f5f5',
                    },
                  ]}
                  onPress={() => {
                    setDueDate(dateStr);
                    setShowDatePicker(false);
                  }}>
                  <ThemedText
                    style={[styles.dateItemText, { color: '#1a1a1a' }, dueDate === dateStr && styles.dateItemTextSelected]}>
                    {displayDate}
                  </ThemedText>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    );
  };

  return (
    <View>
      <View
        style={[
          styles.cardContainer,
          {
            backgroundColor: '#f9f9f9',
            borderColor: '#e0e0e0',
          },
        ]}>
        <ThemedText style={[styles.sectionTitle, { color: '#1a1a1a' }]}>Create New Task</ThemedText>

        {/* Title Input */}
        <TextInput
          style={[
            styles.input,
            {
              color: '#000',
              backgroundColor: '#fff',
              borderColor: '#ddd',
            },
          ]}
          placeholder="Task title *"
          placeholderTextColor="#999"
          value={input}
          onChangeText={setInput}
        />

        {/* Description Input */}
        <TextInput
          style={[
            styles.descriptionInput,
            {
              color: '#000',
              backgroundColor: '#fff',
              borderColor: '#ddd',
            },
          ]}
          placeholder="Task description (optional)"
          placeholderTextColor="#999"
          value={description}
          onChangeText={setDescription}
          multiline
          numberOfLines={3}
        />

        {/* Date & Priority Row */}
        <View style={styles.rowControl}>
          <TouchableOpacity
            style={[
              styles.dateBtn,
              {
                backgroundColor: '#fff',
                borderColor: dueDate ? '#007AFF' : '#ddd',
              },
            ]}
            onPress={() => setShowDatePicker(true)}>
            <ThemedText style={styles.dateBtnText}>
              📅 {dueDate ? new Date(dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'Pick date'}
            </ThemedText>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.priorityBtn, { borderColor: getPriorityColor(priority), backgroundColor: '#fff' }]}
            onPress={() => setShowPriorityMenu(!showPriorityMenu)}>
            <ThemedText style={[styles.priorityBtnText, { color: getPriorityColor(priority) }]}>
              ⭐
            </ThemedText>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, !input.trim() && styles.buttonDisabled]}
            onPress={handleAdd}
            disabled={!input.trim()}>
            <ThemedText style={styles.buttonText}>Add Task</ThemedText>
          </TouchableOpacity>
        </View>

        {/* Priority Menu */}
        {showPriorityMenu && (
          <View
            style={[
              styles.priorityMenu,
              { backgroundColor: '#fff' },
            ]}>
              {(
                ['low', 'medium', 'high'] as const
              ).map((p) => (
                <TouchableOpacity
                  key={p}
                  style={[
                    styles.priorityMenuItem,
                    priority === p && styles.priorityMenuItemActive,
                    {
                      borderBottomColor: '#f0f0f0',
                    },
                  ]}
                  onPress={() => {
                    setPriority(p);
                    setShowPriorityMenu(false);
                  }}>
                  <ThemedText style={[styles.priorityMenuText, { color: getPriorityColor(p) }]}>
                    {p === 'high' ? '🔴 High Priority' : p === 'medium' ? '🟠 Medium Priority' : '🟢 Low Priority'}
                  </ThemedText>
                </TouchableOpacity>
              ))}
          </View>
        )}
      </View>

      {renderDatePicker()}
    </View>
  );
}

const styles = StyleSheet.create({
  cardContainer: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
    marginBottom: 20,
    marginHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 12,
  },
  input: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    fontSize: 15,
    marginBottom: 12,
  },
  descriptionInput: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    fontSize: 14,
    marginBottom: 12,
    textAlignVertical: 'top',
  },
  rowControl: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  dateBtn: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    justifyContent: 'center',
  },
  dateBtnText: {
    fontSize: 14,
    fontWeight: '500',
  },
  datePickerOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  datePickerContent: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 30,
    maxHeight: '80%',
  },
  datePickerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  datePickerTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  closeBtn: {
    fontSize: 24,
    fontWeight: '300',
  },
  dateList: {
    maxHeight: 400,
  },
  dateItem: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginBottom: 8,
  },
  dateItemSelected: {
    backgroundColor: '#007AFF',
  },
  dateItemText: {
    fontSize: 14,
    fontWeight: '500',
  },
  dateItemTextSelected: {
    color: '#fff',
    fontWeight: '600',
  },
  priorityBtn: {
    width: 44,
    height: 44,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
  },
  priorityBtnText: {
    fontSize: 18,
  },
  button: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 14,
  },
  priorityMenu: {
    borderRadius: 8,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    marginTop: 8,
  },
  priorityMenuItem: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
  },
  priorityMenuItemActive: {
    backgroundColor: '#E7F3FF',
  },
  priorityMenuText: {
    fontWeight: '600',
    fontSize: 14,
  },
});
