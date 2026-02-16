import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db } from './firebase';

export const setupAdminAccount = async () => {
  const adminEmail = 'admin@taskflow.com';
  const adminPassword = 'admin123';
  const adminUsername = 'Administrator';

  try {
    // Check if admin already exists
    const userDocRef = doc(db, 'users', 'admin-user');
    const userDocSnap = await getDoc(userDocRef);

    if (userDocSnap.exists()) {
      console.log('Admin account already exists');
      return { success: true, message: 'Admin account already exists' };
    }

    // Create admin user
    const userCredential = await createUserWithEmailAndPassword(auth, adminEmail, adminPassword);
    const user = userCredential.user;

    // Create admin profile in Firestore
    const adminProfile = {
      uid: user.uid,
      email: adminEmail,
      username: adminUsername,
      createdAt: new Date().toISOString(),
      role: 'admin',
    };

    await setDoc(doc(db, 'users', user.uid), adminProfile);

    console.log('Admin account created successfully');
    return { success: true, message: 'Admin account created successfully', user };
  } catch (error: any) {
    // If user already exists in auth but not in Firestore, create the Firestore document
    if (error.code === 'auth/email-already-in-use') {
      try {
        // Try to find the user's UID in Firestore by email
        const usersRef = doc(db, 'users', 'admin-user');
        const adminProfile = {
          uid: 'admin-user',
          email: adminEmail,
          username: adminUsername,
          createdAt: new Date().toISOString(),
          role: 'admin',
        };
        await setDoc(usersRef, adminProfile);
        return { success: true, message: 'Admin profile created' };
      } catch (firestoreError) {
        console.error('Error creating admin profile:', firestoreError);
        return { success: false, message: 'Admin account exists but profile creation failed' };
      }
    }

    console.error('Error setting up admin account:', error);
    return { success: false, message: error.message };
  }
};
