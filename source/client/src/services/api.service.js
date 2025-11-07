import axios from "axios"

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:8080/api/v1"

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token")
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Auth APIs
export const authAPI = {
  login: (username, password) => api.post("/auth/login", { username, password }),
  signup: (username, email, password) => api.post("/auth/register", { username, email, password }),
  logout: () => api.post("/auth/logout"),
  me: () => api.get("/auth/me"),
}

// Room Chat APIs
export const roomChatAPI = {
  listRooms: () => api.get("/room-chat/list-room"),
  getRoomById: (roomId) => api.get(`/room-chat/info/${roomId}`),
  createRoom: (title, usersId) => api.post("/room-chat/create", { title, usersId }),
  updateRoom: (roomId, data) => api.patch(`/room-chat/update/${roomId}`, data),
  addUserToRoom: (roomId, usersId) => api.post(`/room-chat/add-user/${roomId}`, { usersId }),
  removeUserFromRoom: (roomId, userId) => api.delete(`/room-chat/${roomId}/users/${userId}`),
  leaveRoom: (roomId) => api.delete(`/room-chat/${roomId}/leave`),
  listUsersInRoom: (roomId) => api.get(`/room-chat/${roomId}/users`),
  listUsersNotInRoom: (roomId) => api.get(`/room-chat/${roomId}/users-not-in-room`),
  listGroups: () => api.get("/room-chat/group"),
  listFriendRooms: () => api.get("/room-chat/friend"),
}

// Message APIs
export const messageAPI = {
  getMessages: (roomId, page = 1, limit = 50) => {
    console.log("[v0] Calling getMessages API for room:", roomId)
    return api.get(`/messages/${roomId}`, { params: { page, limit } })
  },
  sendMessage: (roomId, content, attachments = []) => {
    console.log("[v0] Calling sendMessage API for room:", roomId, "content:", content)
    return api.post(`/messages/send/${roomId}`, { content, attachments })
  },
}

// User APIs
export const userAPI = {
  getProfile: () => api.get("/users/profile"),
  updateProfile: (data) => api.patch("/users/profile", data),
  searchUsers: (username) => api.get("/users/search", { params: { username } }),
  listFriends: () => api.get("/users/friends"),
  getNotFriends: () => api.get("/users/not-friend"),
  listFriendRequests: () => api.get("/users/accept"),
  listSentRequests: () => api.get("/users/request"),
  sendFriendRequest: (userId) => api.post(`/users/add-friend/${userId}`),
  acceptFriendRequest: (userId) => api.post(`/users/accept-friend/${userId}`),
  rejectFriendRequest: (userId) => api.post(`/users/refuse-friend/${userId}`),
  removeFriend: (userId) => api.delete(`/users/delete-friend/${userId}`),
  cancelFriendRequest: (userId) => api.post(`/users/cancel-friend/${userId}`),
}

export default api