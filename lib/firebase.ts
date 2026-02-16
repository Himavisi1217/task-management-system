import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyA85c4kjQxYb4n8amPnZ5bckJq3m3rS5eg',
  authDomain: 'task-management-1-c2139.firebaseapp.com',
  projectId: 'task-management-1-c2139',
  storageBucket: 'task-management-1-c2139.firebasestorage.app',
  messagingSenderId: '832894927758',
  appId: '1:832894927758:web:c541a6d4bdc7cbf5f55adf',
  measurementId: 'G-WX7M06S7FL',
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
