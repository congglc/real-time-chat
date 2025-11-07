import { create } from "zustand";
import { io } from "socket.io-client";
import { authAPI, userAPI } from "./api.service";

const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || "http://localhost:8080";

export const useAuthStore = create((set, get) => ({
  authUser: null,
  onlineUsers: [],
  socket: null,
  listFriends: [],
  listRequest: [],
  listSent: [],
  socketConnected: false,

  checkAuth: async () => {
    try {
      const response = await userAPI.getProfile();
      set({ authUser: response.data.result });
      get().connectSocket();
    } catch (error) {
      console.error("Login error:", error.response || error);
    }
  },

  logout: () => {
    localStorage.removeItem("token");
    get().disconnectSocket();
    window.location.href = "/";
  },

  login: async (username, password) => {
    try {
      const response = await authAPI.login(username, password);
      localStorage.setItem("token", response.data.result.token);
      get().checkAuth();
    } catch (error) {
      console.error("Login error:", error.response || error);
    }
  },

  connectSocket: () => {
    const { authUser, socketConnected } = get();
    if (!authUser || socketConnected) return;

    const socket = io(SOCKET_URL, { query: { userId: authUser._id } });
    socket.connect();

    set({ socket: socket, socketConnected: true });

    socket.on("getOnlineUsers", (userIds) => {
      console.log("[v0] Online users:", userIds);
      set({ onlineUsers: userIds });
    });
  },

  disconnectSocket: () => {
    if (get().socket?.connected) {
      get().socket.removeAllListeners();
      get().socket.disconnect();
      set({ socketConnected: false });
    }
  },
}));
