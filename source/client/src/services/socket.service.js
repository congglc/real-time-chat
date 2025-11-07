import io from "socket.io-client";

let socket = null;

const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || "http://localhost:8080";

export const connectSocket = (userId) => {
  if (socket) {
    console.log("[v0] Socket already connected, reusing:", socket.id)
    return socket
  }

  console.log("[v0] Connecting to socket server:", SOCKET_URL)
  socket = io(SOCKET_URL, {
    query: { userId },
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
    reconnectionAttempts: 5,
    transports: ["websocket", "polling"],
  })

  socket.on("connect", () => {
    console.log("[v0] Socket connected successfully:", socket.id)
  })

  socket.on("disconnect", () => {
    console.log("[v0] Socket disconnected")
  })

  socket.on("error", (error) => {
    console.error("[v0] Socket connection error:", error)
  })

  socket.on("reconnect_attempt", () => {
    console.log("[v0] Attempting to reconnect socket...")
  })

  return socket
}

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

export const getSocket = () => socket;

// Message events
export const sendMessage = (roomChatId, messageData) => {
  if (socket) {
    socket.emit("client_send_message", {
      roomChatId,
      content: messageData.content,
      user_id: messageData.user_id,
      username: messageData.username,
      createdAt: messageData.createdAt,
    })
    console.log("[Socket] Message sent to room:", roomChatId)
  }
};

export const onReceiveMessage = (callback) => {
  if (socket) {
    socket.on("server_return_message", callback);
  }
};

export const sendTyping = (roomChatId, typing = true) => {
  if (socket) {
    socket.emit("client_send_typing", { roomChatId, typing })
    console.log("[Socket] Typing indicator sent for room:", roomChatId)
  }
};

export const onReceiveTyping = (callback) => {
  if (socket) {
    socket.on("SERVER_RETURN_TYPING", callback);
  }
};

// Friend events
export const sendFriendRequest = (userId) => {
  if (socket) {
    socket.emit("client_send_friend", { userId });
  }
};

export const onReceiveFriendRequest = (callback) => {
  if (socket) {
    socket.on("server_return_receive_friend_request", callback);
  }
};

export const acceptFriend = (userId) => {
  if (socket) {
    socket.emit("client_accept_friend", { userId });
  }
};

export const onFriendAccepted = (callback) => {
  if (socket) {
    socket.on("server_return_friend_request_accepted", callback);
  }
};

export const refuseFriend = (userId) => {
  if (socket) {
    socket.emit("client_refuse_friend", { userId });
  }
};

export const onFriendRefused = (callback) => {
  if (socket) {
    socket.on("server_return_user_refuse_friend", callback);
  }
};

export const cancelFriendRequest = (userId) => {
  if (socket) {
    socket.emit("client_cancel_friend", { userId });
  }
};

export const onFriendRequestCancelled = (callback) => {
  if (socket) {
    socket.on("server_return_user_cancel_friend", callback);
  }
};

export const deleteFriend = (userId) => {
  if (socket) {
    socket.emit("client_delete_friend", { userId });
  }
};

export const onFriendDeleted = (callback) => {
  if (socket) {
    socket.on("server_return_user_delete_friend", callback);
  }
}

export const joinRoom = (roomId) => {
  if (socket) {
    socket.emit("join_room", { roomId })
    console.log("[Socket] Joining room:", roomId)
  }
}

export const leaveRoom = (roomId) => {
  if (socket) {
    socket.emit("leave_room", { roomId })
    console.log("[Socket] Leaving room:", roomId)
  }
}

// Online users
export const onGetOnlineUsers = (callback) => {
  if (socket) {
    socket.on("getOnlineUsers", callback);
  }
};

// Room events
export const onRoomCreated = (callback) => {
  if (socket) {
    socket.on("server_room_created", callback);
  }
};

export const onRoomUpdated = (callback) => {
  if (socket) {
    socket.on("server_room_updated", callback);
  }
}

// Remove listener
export const removeListener = (eventName) => {
  if (socket) {
    socket.off(eventName);
  }
};

export const removeAllListeners = () => {
  if (socket) {
    socket.removeAllListeners();
  }
}
