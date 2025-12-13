import {
    auth,
    db,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
    collection,
    addDoc,
    getDocs,
    query,
    where
} from './firebase-config.js';

// Đăng ký người dùng mới
export async function registerUser(email, password, userData) {
    try {
        // Tạo người dùng trong Firebase Authentication
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        // Lưu thông tin người dùng vào Firestore
        await addDoc(collection(db, 'users'), {
            uid: user.uid,
            email: email,
            username: userData.username,
            firstName: userData.firstName,
            lastName: userData.lastName,
            phone: userData.phone || '',
            address: userData.address || '',
            role: userData.role || 'user',
            createdAt: new Date().toISOString(),
            isActive: true
        });

        return { success: true, user: user };
    } catch (error) {
        console.error('Registration error:', error);
        return { success: false, error: error.message };
    }
}

// Đăng nhập
export async function loginUser(email, password) {
    try {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        // Lưu localStorage email tk đăng nhập
        localStorage.setItem("currentUser", email)
        return { success: true, user: userCredential.user };
    } catch (error) {
        console.error('Login error:', error);
        return { success: false, error: error.message };
    }
}

// Đăng xuất
export async function logoutUser() {
    try {
        await signOut(auth);
        return { success: true };
    } catch (error) {
        console.error('Logout error:', error);
        return { success: false, error: error.message };
    }
}

// Kiểm tra trạng thái đăng nhập
export function checkAuthState(callback) {
    onAuthStateChanged(auth, (user) => {
        callback(user);
    });
}

// Kiểm tra quyền admin
export async function checkAdminRole(user) {
    if (!user) return false;

    try {
        const querySnapshot = await getDocs(
            query(collection(db, 'users'), where('uid', '==', user.uid))
        );

        if (!querySnapshot.empty) {
            const userData = querySnapshot.docs[0].data();
            return userData.role === 'admin';
        }

        return false;
    } catch (error) {
        console.error('Check admin role error:', error);
        return false;
    }
}

// Lấy thông tin người dùng
export async function getUserData(userId) {
    try {
        const querySnapshot = await getDocs(
            query(collection(db, 'users'), where('uid', '==', userId))
        );

        if (!querySnapshot.empty) {
            const userData = querySnapshot.docs[0].data();
            return { success: true, data: userData };
        }

        return { success: false, error: 'User not found' };
    } catch (error) {
        console.error('Get user data error:', error);
        return { success: false, error: error.message };
    }
}