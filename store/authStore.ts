import { create } from 'zustand';
import { User } from 'firebase/auth';

export interface UserProfile {
  uid: string;
  email: string;
  username: string;
  createdAt: string;
  role?: 'user' | 'admin';
}

interface AuthStore {
  currentUser: User | null;
  userProfile: UserProfile | null;
  isLoading: boolean;
  error: string | null;
  setCurrentUser: (user: User | null) => void;
  setUserProfile: (profile: UserProfile | null) => void;
  setIsLoading: (isLoading: boolean) => void;
  setError: (error: string | null) => void;
  clearError: () => void;
}

export const useAuthStore = create<AuthStore>((set) => ({
  currentUser: null,
  userProfile: null,
  isLoading: false,
  error: null,

  setCurrentUser: (user) => set({ currentUser: user }),
  setUserProfile: (profile) => set({ userProfile: profile }),
  setIsLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
  clearError: () => set({ error: null }),
}));
