import { create } from "zustand";
import Cookies from "js-cookie";

// Helper functions using js-cookie
export const getCookie = (name) => {
  return Cookies.get(name) || null;
};

export const setCookie = (name, value, options = {}) => {
  Cookies.set(name, value, {
    path: "/",
    sameSite: "lax",
    ...options,
  });
};

export const removeCookie = (name, options = {}) => {
  Cookies.remove(name, {
    path: "/",
    ...options,
  });
};

// Retrieve initial user safely from localStorage
const getStoredUser = () => {
  try {
    const userStr = localStorage.getItem("user");
    return userStr ? JSON.parse(userStr) : null;
  } catch (err) {
    console.error("Failed to parse user from localStorage:", err);
    return null;
  }
};

// Initialize state from storage & cookies
const initialUser = getStoredUser();
const initialRole = localStorage.getItem("role") || initialUser?.role || null;
const initialAccessToken = Cookies.get("accessToken") || null;

const useAuthStore = create((set, get) => ({
  user: initialUser,
  accessToken: initialAccessToken,
  role: initialRole,
  isAuthenticated: Boolean(initialUser || initialAccessToken),

  login: (user, role) => {
    localStorage.setItem("user", JSON.stringify(user));
    localStorage.setItem("role", role);

    const currentToken = Cookies.get("accessToken") || null;

    set({
      user,
      accessToken: currentToken,
      role: role,
      isAuthenticated: true,
    });
  },

  logout: () => {
    localStorage.removeItem("user");
    localStorage.removeItem("role");
    removeCookie("accessToken");

    set({
      user: null,
      accessToken: null,
      role: null,
      isAuthenticated: false,
    });
  },

  updateUser: (userData) => {
    localStorage.setItem("user", JSON.stringify(userData));
    set({ user: userData });
  },

  getAccessToken: () => {
    return Cookies.get("accessToken") || get().accessToken || null;
  },
}));

export default useAuthStore;
