import { postData, getData } from './api.js';

function isUserBanned(user) {
    return user && !user.isActive;
}

export async function loginUser(email, password) {
    try {
        const users = await getData(`/users?email=${encodeURIComponent(email)}`);
        
        if (!users || users.length === 0) {
            return { success: false, message: "Invalid email or password." };
        }

        const user = users[0];

        if (user.password !== password) {
            return { success: false, message: "Invalid email or password." };
        }

        if (isUserBanned(user)) {
            return { success: false, message: "User is banned. Please contact support." };
        }

        localStorage.setItem('currentUser', JSON.stringify(user));

        if (user.role === 'admin') {
            window.location.href = 'dashboard.html';
        } else {
            window.location.href = 'profile.html';
        }

        return { success: true, user };
    } catch (error) {
        console.error("Login Error:", error);
        return { success: false, message: "Network error. Please try again." };
    }
}

export async function registerUser(name, email, password) {
    try {
        const existingUsers = await getData(`/users?email=${encodeURIComponent(email)}`);
        
        if (existingUsers && existingUsers.length > 0) {
            return { success: false, message: "Email is already registered." };
        }

        const newUser = {
            name,
            email,
            password,
            role: "user",
            isActive: true
        };

        const createdUser = await postData('/users', newUser);

        if (createdUser) {
            localStorage.setItem('currentUser', JSON.stringify(createdUser));
            window.location.href = 'profile.html';
            return { success: true, user: createdUser };
        }

        return { success: false, message: "Error creating account. Please try again later." };
    } catch (error) {
        console.error("Registration Error:", error);
        return { success: false, message: "Network error. Please try again." };
    }
}

export function getCurrentUser() {
    const user = localStorage.getItem('currentUser');
    return user ? JSON.parse(user) : null;
}

export function logoutUser() {
    localStorage.removeItem('currentUser');
    window.location.href = 'index.html';
}