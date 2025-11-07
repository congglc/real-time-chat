import { Server, type Socket } from "socket.io"
import http from "http"
import express, { type Express } from "express"

const app: Express = express()
const server = http.createServer(app)

const io = new Server(server, { cors: { origin: process.env.CORS_ORIGIN } })

export function getReceiverSocketId(userId: string): string | undefined {
  return userSocketMap[userId]
}

const userSocketMap: Record<string, string> = {}

io.on("connection", (socket: Socket) => {
  console.log("⚡ User connected:", socket.id)

  const userId = socket.handshake.query.userId as string
  if (userId) userSocketMap[userId] = socket.id

  io.emit("getOnlineUsers", Object.keys(userSocketMap))

  // Message events
  socket.on("client_send_message", (data) => {
    const { roomChatId, content, user_id, username, createdAt } = data
    console.log(`[Socket] Message from ${user_id} in room ${roomChatId}:`, content)

    io.to(roomChatId).emit("server_return_message", {
      roomChatId,
      newMessage: {
        _id: new Date().getTime().toString(),
        user_id: { _id: user_id, username },
        content,
        createdAt: new Date().toISOString(),
      },
    })
  })

  socket.on("client_send_typing", (data) => {
    const { roomChatId, typing } = data
    // Broadcast typing status to everyone except sender
    socket.broadcast.to(roomChatId).emit("SERVER_RETURN_TYPING", {
      userId,
      typing,
    })
  })

  // Friend events
  socket.on("client_send_friend", ({ userId: targetUserId }) => {
    const receiverSocketId = getReceiverSocketId(targetUserId)
    if (receiverSocketId) {
      io.to(receiverSocketId).emit("server_return_receive_friend_request", { userId })
      console.log(`[Socket] Friend request from ${userId} to ${targetUserId}`)
    }
  })

  socket.on("client_accept_friend", ({ userId: targetUserId }) => {
    const receiverSocketId = getReceiverSocketId(targetUserId)
    if (receiverSocketId) {
      io.to(receiverSocketId).emit("server_return_friend_request_accepted", { userId })
      console.log(`[Socket] Friend request accepted by ${userId} to ${targetUserId}`)
    }
  })

  socket.on("client_refuse_friend", ({ userId: targetUserId }) => {
    const receiverSocketId = getReceiverSocketId(targetUserId)
    if (receiverSocketId) {
      io.to(receiverSocketId).emit("server_return_user_refuse_friend", { userId })
      console.log(`[Socket] Friend request refused by ${userId} to ${targetUserId}`)
    }
  })

  socket.on("client_cancel_friend", ({ userId: targetUserId }) => {
    const receiverSocketId = getReceiverSocketId(targetUserId)
    if (receiverSocketId) {
      io.to(receiverSocketId).emit("server_return_user_cancel_friend", { userId })
      console.log(`[Socket] Friend request cancelled by ${userId} to ${targetUserId}`)
    }
  })

  socket.on("client_delete_friend", ({ userId: targetUserId }) => {
    const receiverSocketId = getReceiverSocketId(targetUserId)
    if (receiverSocketId) {
      io.to(receiverSocketId).emit("server_return_user_delete_friend", { userId })
      console.log(`[Socket] Friendship deleted by ${userId} from ${targetUserId}`)
    }
  })

  // Room events
  socket.on("join_room", ({ roomId }) => {
    socket.join(roomId)
    console.log(`[Socket] User ${userId} joined room ${roomId}`)
  })

  socket.on("leave_room", ({ roomId }) => {
    socket.leave(roomId)
    console.log(`[Socket] User ${userId} left room ${roomId}`)
  })

  // Handle disconnect
  socket.on("disconnect", () => {
    console.log("❌ User disconnected:", socket.id)

    if (userId) {
      delete userSocketMap[userId]
      io.emit("getOnlineUsers", Object.keys(userSocketMap))
    }
  })
})

export { io, app, server }