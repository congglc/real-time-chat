import type { Request, Response } from "express"
import Message from "../models/message.model"
import RoomChat from "../models/room-chat.model"
import cloudinary from "../../../middlewares/cloudinary.middleware"
import { io, getReceiverSocketId } from "../../../sockets/socket"
import { messageSocket } from "../../../sockets/message.socket"

// POST /api/v1/messages/send/:roomId
export const sendMessage = async (req: Request, res: Response): Promise<any> => {
  try {
    const { content, reply_message_id, image } = req.body
    const room_chat_id = req.params.roomId
    const currentUserId = req.user.id

    let imageUrl: any
    if (image) {
      const uploadResponse = await cloudinary.uploader.upload(image)
      imageUrl = uploadResponse.secure_url
    }

    const room = await RoomChat.findOne({ _id: room_chat_id, deleted: false })
    if (!room) {
      return res.status(404).json({ code: 404, message: "Không tìm thấy phòng chat" })
    }

    const isMember = room.users.some((u) => u.user_id.toString() === currentUserId)
    if (!isMember) {
      return res.status(403).json({ code: 403, message: "Bạn không phải thành viên của phòng này" })
    }

    if (reply_message_id) {
      const originalMessage = await Message.findOne({ _id: reply_message_id, room_chat_id, deleted: false })
      if (!originalMessage) {
        return res.status(400).json({ code: 400, message: "Tin nhắn gốc không tồn tại hoặc không hợp lệ" })
      }
    }

    const message = new Message({
      user_id: currentUserId,
      room_chat_id,
      content,
      image: imageUrl,
      reply_message_id: reply_message_id || null,
    })
    await message.save()

    const populatedMessage = await Message.findById(message._id).populate("user_id", "username email avatar")

    await RoomChat.findByIdAndUpdate(room_chat_id, { lastMessage: message._id })

    io.to(room_chat_id).emit("server_return_message", {
      roomChatId: room_chat_id,
      newMessage: populatedMessage,
    })
    console.log("[v0] Socket event emitted to room:", room_chat_id)

    res.status(200).json({
      code: 200,
      message: "Gửi tin nhắn thành công",
      result: populatedMessage, // Changed from { message: populatedMessage }
    })
  } catch (error) {
    res.status(500).json({ code: 500, message: "Lỗi hệ thống: " + error.message })
  }
}

// POST /api/v1/messages/send-file/:roomId
export const sendFileMessage = async (req: Request, res: Response): Promise<any> => {
  try {
    const { reply_message_id, file_url } = req.body
    const room_chat_id = req.params.roomId
    const currentUserId = req.user.id

    if (!file_url) {
      return res.status(400).json({ code: 400, message: "Không có file tải lên hoặc định dạng không hợp lệ" })
    }

    const room = await RoomChat.findOne({ _id: room_chat_id, deleted: false })
    if (!room) {
      return res.status(404).json({ code: 404, message: "Không tìm thấy phòng chat" })
    }

    const isMember = room.users.some((u) => u.user_id.toString() === currentUserId)
    if (!isMember) {
      return res.status(403).json({ code: 403, message: "Bạn không phải thành viên của phòng này" })
    }

    const newMessage = new Message({
      user_id: currentUserId,
      room_chat_id,
      type: "file",
      file_url: file_url,
      file_name: req.file?.originalname || "",
      reply_message_id: reply_message_id || null,
    })
    await newMessage.save()

    await RoomChat.findByIdAndUpdate(room_chat_id, { lastMessage: newMessage._id })

    // Gửi socket thông báo file mới
    room.users.forEach((user) => {
      const receiverSocketId = getReceiverSocketId(user.user_id.toString())
      if (receiverSocketId && user.user_id.toString() !== currentUserId) {
        io.to(receiverSocketId).emit("server_file_message", { room_chat_id, message: newMessage })
        console.log(
          `[server_file_message] Gửi file mới đến người dùng ${user.user_id} (socketId: ${receiverSocketId}) trong phòng ${room_chat_id}`,
        )
      }
    })

    messageSocket(req, res)

    res.status(200).json({ code: 200, message: "Gửi file thành công", result: newMessage })
  } catch (error) {
    res.status(500).json({ code: 500, message: "Lỗi hệ thống: " + error.message })
  }
}

// GET /api/v1/messages/:roomId
export const getMessages = async (req: Request, res: Response): Promise<any> => {
  try {
    const { roomId } = req.params
    const currentUserId = req.user.id

    const room = await RoomChat.findOne({ _id: roomId, deleted: false })
    if (!room) {
      return res.status(404).json({ code: 404, message: "Không tìm thấy phòng chat" })
    }

    if (req.user.role !== "admin") {
      const isMember = room.users.some((u) => u.user_id.toString() === currentUserId)
      if (!isMember) {
        return res.status(403).json({ code: 403, message: "Bạn không phải thành viên của phòng này" })
      }
    }

    const messages = await Message.find({ room_chat_id: roomId, deleted: false })
      .populate("user_id", "username email avatar")
      .populate({
        path: "reply_message_id",
        populate: {
          path: "user_id",
          select: "username email avatar",
        },
        select: "content user_id createdAt",
      })
      .select("-__v")
      .sort({ createdAt: 1 })

    res.status(200).json({ code: 200, message: "Lấy danh sách tin nhắn thành công", result: messages })
  } catch (error) {
    res.status(500).json({ code: 500, message: "Lỗi hệ thống: " + error.message })
  }
}

// PATCH /api/v1/messages/update/:messageId
export const updateMessage = async (req: Request, res: Response): Promise<any> => {
  try {
    const { messageId } = req.params
    const { content } = req.body
    const currentUserId = req.user.id

    const message = await Message.findById(messageId)
    if (!message || message.deleted) {
      return res.status(404).json({ code: 404, message: "Không tìm thấy tin nhắn" })
    }

    if (req.user.role !== "admin" && message.user_id.toString() !== currentUserId) {
      return res.status(403).json({ code: 403, message: "Bạn chỉ có thể sửa tin nhắn của chính mình" })
    }

    message.content = content
    await message.save()

    const room = await RoomChat.findById(message.room_chat_id)
    room?.users.forEach((user) => {
      const receiverSocketId = getReceiverSocketId(user.user_id.toString())
      if (receiverSocketId) {
        io.to(receiverSocketId).emit("server_message_updated", { messageId, content })
        console.log(
          `[server_message_updated] Cập nhật tin nhắn ${messageId} gửi đến user ${user.user_id} (socketId: ${receiverSocketId})`,
        )
      }
    })

    messageSocket(req, res)

    res.status(200).json({ code: 200, message: "Cập nhật tin nhắn thành công", result: message })
  } catch (error) {
    res.status(500).json({ code: 500, message: "Lỗi hệ thống: " + error.message })
  }
}

// DELETE /api/v1/messages/:messageId
export const deleteMessage = async (req: Request, res: Response): Promise<any> => {
  try {
    const { messageId } = req.params
    const currentUserId = req.user.id

    const message = await Message.findById(messageId)
    if (!message || message.deleted) {
      return res.status(404).json({ code: 404, message: "Tin nhắn không tồn tại hoặc đã bị xóa" })
    }

    if (message.user_id.toString() !== currentUserId) {
      return res.status(403).json({ code: 403, message: "Bạn chỉ có thể xóa tin nhắn của chính mình" })
    }

    message.deleted = true
    message.deletedAt = new Date()
    await message.save()

    const room = await RoomChat.findById(message.room_chat_id)
    room?.users.forEach((user) => {
      const receiverSocketId = getReceiverSocketId(user.user_id.toString())
      if (receiverSocketId) {
        io.to(receiverSocketId).emit("server_message_deleted", { messageId, room_chat_id: message.room_chat_id })
        console.log(
          `[server_message_deleted] Xóa tin nhắn ${messageId} gửi đến user ${user.user_id} (socketId: ${receiverSocketId})`,
        )
      }
    })

    messageSocket(req, res)

    res.status(200).json({ code: 200, message: "Xóa tin nhắn thành công" })
  } catch (error) {
    res.status(500).json({ code: 500, message: "Lỗi hệ thống: " + error.message })
  }
}

// DELETE /api/v1/messages/delete-multiple
export const deleteMultipleMessages = async (req: Request, res: Response): Promise<any> => {
  try {
    const { messageIds } = req.body
    const userId = req.user.id

    if (!Array.isArray(messageIds) || messageIds.length === 0) {
      return res.status(400).json({ code: 400, message: "Danh sách messageIds không hợp lệ" })
    }

    const messages = await Message.find({ _id: { $in: messageIds }, deleted: false })

    if (req.user.role !== "admin") {
      const unauthorized = messages.filter((chat) => chat.user_id.toString() !== userId)
      if (unauthorized.length > 0) {
        return res.status(403).json({ code: 403, message: "Bạn chỉ có thể xóa tin nhắn của chính mình" })
      }
    }

    await Message.updateMany({ _id: { $in: messageIds } }, { $set: { deleted: true, deletedAt: new Date() } })

    res.status(200).json({ code: 200, message: "Xóa nhiều tin nhắn thành công" })
  } catch (error) {
    res.status(500).json({ code: 500, message: "Lỗi hệ thống: " + error.message })
  }
}