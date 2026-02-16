import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type TaskPriority = 'low' | 'medium' | 'high';

export interface Task {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  dueDate?: string;
  priority: TaskPriority;
  createdAt?: string;
}

interface TaskStore {
  tasks: Task[];
  isLoading: boolean;
  addTask: (title: string, priority?: TaskPriority, dueDate?: string, description?: string) => Promise<void>;
  toggleTask: (id: string) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  updateTaskDueDate: (id: string, dueDate: string) => Promise<void>;
  updateTask: (id: string, title: string, priority: TaskPriority, dueDate?: string, description?: string) => Promise<void>;
  loadTasks: () => Promise<void>;
}

const STORAGE_KEY = 'tasks_storage';

export const useTaskStore = create<TaskStore>((set, get) => ({
  tasks: [],
  isLoading: true,

  loadTasks: async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        const tasks = JSON.parse(stored);
        set({ tasks, isLoading: false });
      } else {
        set({ isLoading: false });
      }
    } catch (error) {
      console.error('Failed to load tasks:', error);
      set({ isLoading: false });
    }
  },

  addTask: async (title: string, priority: TaskPriority = 'medium', dueDate?: string, description?: string) => {
    const id = Date.now().toString();
    const newTask: Task = {
      id,
      title,
      description,
      completed: false,
      priority,
      dueDate,
      createdAt: new Date().toISOString(),
    };
    
    set((state) => {
      const updatedTasks = [...state.tasks, newTask];
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedTasks)).catch(error =>
        console.error('Failed to save tasks:', error)
      );
      return { tasks: updatedTasks };
    });
  },

  toggleTask: async (id: string) => {
    set((state) => {
      const updatedTasks = state.tasks.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task
      );
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedTasks)).catch(error =>
        console.error('Failed to save tasks:', error)
      );
      return { tasks: updatedTasks };
    });
  },

  deleteTask: async (id: string) => {
    set((state) => {
      const updatedTasks = state.tasks.filter((task) => task.id !== id);
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedTasks)).catch(error =>
        console.error('Failed to save tasks:', error)
      );
      return { tasks: updatedTasks };
    });
  },

  updateTaskDueDate: async (id: string, dueDate: string) => {
    set((state) => {
      const updatedTasks = state.tasks.map((task) =>
        task.id === id ? { ...task, dueDate } : task
      );
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedTasks)).catch(error =>
        console.error('Failed to save tasks:', error)
      );
      return { tasks: updatedTasks };
    });
  },

  updateTask: async (id: string, title: string, priority: TaskPriority, dueDate?: string, description?: string) => {
    set((state) => {
      const updatedTasks = state.tasks.map((task) =>
        task.id === id ? { ...task, title, priority, dueDate, description } : task
      );
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedTasks)).catch(error =>
        console.error('Failed to save tasks:', error)
      );
      return { tasks: updatedTasks };
    });
  },
}));
