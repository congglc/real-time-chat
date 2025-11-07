import { Request, Response } from "express";
import RoomChat from "../models/room-chat.model";
import User from "../models/user.model";
import { io, getReceiverSocketId } from "../../../sockets/socket";

// Post /api/v1/room-chat/create
export const createRoomChat = async (req: Request, res: Response): Promise<any> => {
  try {
    const { title, usersId } = req.body;
    const currentUserId = req.user.id;

    if (typeof usersId !== "object" || usersId.length < 2) {
      return res.status(400).json({ code: 400, message: "chọn 2 thành viện trong group" });
    }

    const dataRoomChat = {
      title: title,
      typeRoom: "group",
      users: [{ user_id: currentUserId, role_room: "superAdmin" }],
    };

    usersId.forEach((userId: any) => {
      dataRoomChat.users.push({ user_id: userId, role_room: "user" });
    });

    const room = new RoomChat(dataRoomChat);
    await room.save();

    usersId.forEach((id: string) => {
      const receiverSocketId = getReceiverSocketId(id);
      if (receiverSocketId) {
        io.to(receiverSocketId).emit("server_room_created", { room, addedBy: req.user });
        console.log(`Đã gửi thông báo tạo room đến user ${id}`);
      }
    });

    res.status(201).json({ code: 201, message: "tạo room chat thành công ", result: room });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message });
  }
};

// Get /api/v1/room-chat/list-room
export const listRoomChat = async (req: Request, res: Response): Promise<any> => {
  try {
    const currentUserId = req.user.id;

    const rooms = await RoomChat.find({ "users.user_id": currentUserId, deleted: false })
      .populate({
        path: "users.user_id",
        select: "username email avatar",
      })
      .populate({
        path: "lastMessage",
        populate: {
          path: "user_id",
          select: "username email avatar",
        },
        select: "content user_id createdAt",
      })
      .sort({ updatedAt: -1 })
      .select("-__v")
      .lean();

    const result = rooms.map((room) => {
      const users = room.users.map((u) => {
        const infoUser = u.user_id as any;
        infoUser.role_room = u.role_room;
        return infoUser;
      });

      let title = room.title;
      let avatar = room.avatar;

      if (room.typeRoom === "friend") {
        const targetUser = users.find((u) => u._id.toString() !== currentUserId);
        if (targetUser) {
          title = targetUser.username;
          avatar = targetUser.avatar;
        }
      }

      return {
        ...room,
        users,
        title,
        avatar,
      };
    });

    res.status(200).json({ code: 200, message: "lấy list group thành công", result });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message });
  }
};

// Get /api/v1/room-chat/info/:roomId
export const getRoomChatByRoomId = async (req: Request, res: Response): Promise<any> => {
  try {
    const { roomId } = req.params;
    const currentUserId = req.user.id;

    const room = await RoomChat.findOne({ _id: roomId, deleted: false })
      .populate({
        path: "users.user_id",
        select: "username email avatar",
      })
      .populate({
        path: "lastMessage",
        populate: {
          path: "user_id",
          select: "username email avatar",
        },
        select: "content user_id createdAt",
      })
      .select("-__v")
      .lean();

    if (!room) {
      return res.status(404).json({ code: 404, message: "room không tìm thấy" });
    }

    if (req.user.role !== "admin") {
      const isUserInRoom = room.users.some((u) => u.user_id && u.user_id._id.toString() === currentUserId);
      if (!isUserInRoom) {
        return res.status(403).json({ code: 403, message: "bạn không phải thành viên trong room" });
      }
    }

    const users = room.users.map((u) => {
      const infoUser = u.user_id as any;
      infoUser.role_room = u.role_room;
      return infoUser;
    });

    if (room.typeRoom === "friend") {
      const targetUser = users.find((u) => u._id.toString() !== currentUserId);
      room.title = targetUser.fullName;
    }

    const result = { ...room, users };

    res.status(200).json({ code: 200, message: "lấy thông tin của room thành công", result: result });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message });
  }
};

// Patch /api/v1/room-chat/update/:roomId
export const updateRoomChat = async (req: Request, res: Response): Promise<any> => {
  try {
    const currentUserId = req.user.id;
    const { roomId } = req.params;

    const room = await RoomChat.findOne({ _id: roomId, deleted: false });

    if (!room) {
      return res.status(404).json({ code: 404, message: "room không tìm thấy" });
    }

    const isUserInRoom = room.users.some((u) => u.user_id._id.toString() === currentUserId);
    if (!isUserInRoom) {
      return res.status(403).json({ code: 403, message: "bạn không phải thành viên trong room" });
    }

    await RoomChat.updateOne({ _id: roomId }, { $set: req.body }, { runValidators: true });

    room.users.forEach((u: any) => {
      const receiverSocketId = getReceiverSocketId(u.user_id.toString());
      if (receiverSocketId) {
        io.to(receiverSocketId).emit("server_room_updated", { roomId, updates: req.body });
        console.log(`Đã gửi thông báo cập nhật room đến user ${u.user_id.toString()}`);
      }
    });

    res.status(200).json({ code: 200, message: "update room chat thành công" });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message });
  }
};

// Post /api/v1/room-chat/add-user/:roomId
export const addUserInRoomChat = async (req: Request, res: Response): Promise<any> => {
  try {
    const currentUserId = req.user.id;
    const { roomId } = req.params;
    const { usersId }: { usersId: string[] } = req.body;

    if (!Array.isArray(usersId) || usersId.length === 0) {
      return res.status(400).json({ code: 400, message: "userIds must be a non-empty array " });
    }

    const room = await RoomChat.findOne({ _id: roomId, deleted: false });

    if (!room) {
      return res.status(404).json({ code: 404, message: "room không tìm thấy" });
    }

    const currentUserInRoom = room.users.find((u) => u.user_id.toString() === currentUserId);
    if (!currentUserInRoom) {
      return res.status(403).json({ code: 403, message: "bạn không phải thành viên trong room" });
    }

    const existingUsersId = room.users.map((u) => u.user_id.toString());
    const newUsersId = usersId.filter((id: string) => !existingUsersId.includes(id));
    if (newUsersId.length === 0) {
      return res.status(400).json({ code: 400, message: "có 1 thành viên đã ở trong nhóm" });
    }

    const newUsers = newUsersId.map((id: string) => ({ user_id: id, role_room: "user" }));

    await RoomChat.updateOne({ _id: roomId }, { $push: { users: { $each: newUsers } } }, { runValidators: true });

    // Emit socket cho tất cả thành viên mới
    newUsersId.forEach((id: string) => {
      const receiverSocketId = getReceiverSocketId(id);
      if (receiverSocketId) {
        io.to(receiverSocketId).emit("server_user_added_to_room", { roomId, addedBy: currentUserId });
        console.log(`Đã gửi thông báo thêm vào room đến user ${id}`);
      }
    });

    // Emit cho các user hiện có trong room biết có thành viên mới
    room.users.forEach((u: any) => {
      const receiverSocketId = getReceiverSocketId(u.user_id.toString());
      if (receiverSocketId) {
        io.to(receiverSocketId).emit("server_room_updated_add_user", {
          roomId,
          action: "addUser",
          usersId: newUsersId,
        });
        console.log(`Đã gửi thông báo cập nhật room đến user ${u.user_id.toString()} trong room`);
      }
    });

    res.status(201).json({ code: 201, message: "thêm thành viên vào trong room thành công", result: newUsersId });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message });
  }
};

// Delete /api/v1/room-chat/:roomId/users/:userId
export const removeUserInRoomChat = async (req: Request, res: Response): Promise<any> => {
  try {
    const currentUserId = req.user.id;
    const { roomId, userId } = req.params;

    const room = await RoomChat.findOne({ _id: roomId, deleted: false });

    if (!room) {
      return res.status(404).json({ code: 404, message: "room không tìm thấy" });
    }

    const currentUserInRoom = room.users.find((u) => u.user_id.toString() === currentUserId);
    if (!currentUserInRoom) {
      return res.status(403).json({ code: 403, message: "bạn không phải thành viên trong room" });
    }

    if (currentUserInRoom.role_room !== "superAdmin" && currentUserInRoom.role_room !== "admin") {
      return res
        .status(403)
        .json({ code: 403, message: "chỉ có thể superAdmin hoặc admin mới có thể xóa user khỏi phòng chat" });
    }

    if (currentUserId === userId) {
      return res.status(400).json({ code: 400, message: "bạn không thể xóa chính mình" });
    }

    const targetUser = room.users.find((u) => u.user_id.toString() === userId);
    if (!targetUser) {
      return res.status(404).json({ code: 404, message: "user để xóa không ở trong nhóm" });
    }

    await RoomChat.updateOne({ _id: roomId }, { $pull: { users: { user_id: userId } } }, { runValidators: true });

    // Emit socket đến người bị xóa
    const removedSocketId = getReceiverSocketId(userId);
    if (removedSocketId) {
      io.to(removedSocketId).emit("server_removed_from_room", { roomId });
      console.log(`Đã gửi thông báo bị xóa khỏi room đến user ${userId}`);
    }

    // Emit cho các user còn lại biết có người bị xóa
    room.users.forEach((u: any) => {
      const receiverSocketId = getReceiverSocketId(u.user_id.toString());
      if (receiverSocketId) {
        io.to(receiverSocketId).emit("server_room_updated", { roomId, action: "removeUser", userId });
        console.log(`Đã gửi thông báo xóa ${userId} khỏi room đến user ${u.user_id.toString()} trong room`);
      }
    });

    res.status(200).json({ code: 200, message: "xóa user ra khỏi nhóm thành công" });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message });
  }
};

// Delete /api/v1/room-chat/:roomId/leave
export const leaveRoomChat = async (req: Request, res: Response): Promise<any> => {
  try {
    const currentUserId = req.user.id;
    const { roomId } = req.params;

    const room = await RoomChat.findOne({ _id: roomId, deleted: false });

    if (!room && room.typeRoom === "group") {
      return res.status(404).json({ code: 404, message: "room không tìm thấy và đây phải là nhóm chat" });
    }

    const userInRoom = room.users.find((u) => u.user_id.toString() === currentUserId);
    if (!userInRoom) {
      return res.status(403).json({ code: 403, message: "bạn không phải thành viên trong room" });
    }

    if (userInRoom.role_room === "superAdmin") {
      const otherSuperAdmins = room.users.filter(
        (u) => u.user_id.toString() !== currentUserId && u.role_room === "superAdmin",
      );
      if (otherSuperAdmins.length === 0) {
        return res.status(400).json({
          code: 400,
          message:
            "You are the only superAdmin. Please assign another superAdmin before leaving. bạn là người duy nhất có super admin, chuyển superadmin cho 1 ai khác trước khi rời phòng",
        });
      }
    }

    await RoomChat.updateOne(
      { _id: roomId },
      { $pull: { users: { user_id: currentUserId } } },
      { runValidators: true },
    );

    // Emit socket
    room.users.forEach((u: any) => {
      const receiverSocketId = getReceiverSocketId(u.user_id.toString());
      if (receiverSocketId) {
        io.to(receiverSocketId).emit("server_user_left_room", { room, user: req.user });
        console.log(`Đã gửi thông báo rời khỏi room đến user ${u.user_id.toString()}`);
      }
    });

    res.status(200).json({ code: 200, message: "bạn đã rời khỏi phòng thành công" });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message });
  }
};

// Patch /api/v1/room-chat/:roomId/change-super-admin/:newUserId
export const changeSuperAdmin = async (req: Request, res: Response): Promise<any> => {
  try {
    const currentUserId = req.user.id;
    const { roomId, userId } = req.params;

    const room = await RoomChat.findOne({ _id: roomId, deleted: false });
    if (!room) {
      return res.status(404).json({ code: 404, message: "room không tìm thấy" });
    }

    const currentUser = room.users.find((u) => u.user_id.toString() === currentUserId);
    if (!currentUser || currentUser.role_room !== "superAdmin") {
      return res.status(403).json({ code: 403, message: "chỉ có superAdmin mới có thể chuyển" });
    }

    const targetUser = room.users.find((u) => u.user_id.toString() === userId);
    if (!targetUser) {
      return res.status(404).json({ code: 404, message: "user không có trong phòng" });
    }

    (currentUser.role_room = "admin"), (targetUser.role_room = "superAdmin");
    await room.save();

    // Emit socket đến tất cả user trong room
    room.users.forEach((u: any) => {
      const receiverSocketId = getReceiverSocketId(u.user_id.toString());
      if (receiverSocketId) {
        io.to(receiverSocketId).emit("server_super_admin_changed", { roomId, newSuperAdmin: targetUser });
        console.log(`Đã gửi thông báo chuyển superAdmin đến user ${u.user_id.toString()}`);
      }
    });

    res.status(200).json({ code: 200, message: "chuyển superAdmin thành công" });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message });
  }
};

// Patch /api/v1/room-chat/:roomId/change-role-room
export const changeRoleRoom = async (req: Request, res: Response): Promise<any> => {
  try {
    const currentUserId = req.user.id;
    const { roomId } = req.params;
    const { target_user_id, new_role } = req.body;

    const validRoles = ["user", "admin"];
    if (!validRoles.includes(new_role)) {
      return res.status(400).json({ code: 400, message: "Invalid role" });
    }

    const room = await RoomChat.findById(roomId);
    if (!room || room.deleted) {
      return res.status(404).json({ code: 404, message: "room không tìm thấy" });
    }

    const currentUser = room.users.find((u) => u.user_id.toString() === currentUserId);
    if (!currentUser || currentUser.role_room !== "superAdmin") {
      return res.status(403).json({ code: 403, message: "chỉ có superAdmin mới có thể chuyển đổi roleRoom" });
    }

    const targetUser = room.users.find((u) => u.user_id.toString() === target_user_id);
    if (!targetUser) {
      return res.status(404).json({ code: 404, message: "user không có trong phòng" });
    }

    if (target_user_id === currentUserId) {
      return res.status(400).json({ code: 400, message: "không thể tự thành đổi role chính mình" });
    }

    targetUser.role_room = new_role;
    await room.save();

    // Emit socket đến các thành viên room
    room.users.forEach((u: any) => {
      const receiverSocketId = getReceiverSocketId(u.user_id.toString());
      if (receiverSocketId) {
        io.to(receiverSocketId).emit("server_user_role_changed", { roomId, targetUser, newRole: new_role });
        console.log(`Đã gửi thông báo đổi role đến user ${u.user_id.toString()}`);
      }
    });

    res.status(200).json({ code: 200, message: "Role đã được update thành công" });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message });
  }
};

// GET /api/v1/room-chat/:roomId/users
export const listUserInRoomChat = async (req: Request, res: Response): Promise<any> => {
  try {
    const { roomId } = req.params;
    const currentUserId = req.user.id;

    const room = await RoomChat.findOne({ _id: roomId, deleted: false })
      .populate({
        path: "users.user_id",
        select: "username email avatar",
      })
      .lean();

    if (!room) {
      return res.status(404).json({ code: 404, message: "Room không tồn tại" });
    }

    const isUserInRoom = room.users.some((u) => u.user_id && u.user_id._id.toString() === currentUserId);
    if (!isUserInRoom && req.user.role !== "admin") {
      return res.status(403).json({ code: 403, message: "Bạn không phải thành viên của room này" });
    }

    const users = room.users.map((u) => {
      const user = u.user_id as any;
      return {
        _id: user._id,
        username: user.username,
        email: user.email,
        avatar: user.avatar,
        role_room: u.role_room,
      };
    });

    return res.status(200).json({ code: 200, message: "Lấy danh sách thành viên thành công", result: users });
  } catch (error) {
    return res.status(500).json({ code: 500, message: error.message });
  }
};

// GET /api/v1/room-chat/:roomId/users-not-in-room
export const listUserNotInRoomChat = async (req: Request, res: Response): Promise<any> => {
  try {
    const { roomId } = req.params;
    const currentUserId = req.user.id;

    const room = await RoomChat.findOne({ _id: roomId, deleted: false }).lean();
    if (!room) {
      return res.status(404).json({ code: 404, message: "Room không tồn tại" });
    }

    const userIdsInRoom = room.users.map((u) => u.user_id.toString());

    // Lấy danh sách user KHÔNG có trong room
    const usersNotInRoom = await User.find({
      _id: { $nin: userIdsInRoom },
      deleted: false,
    })
      .select("username email avatar")
      .lean();

    return res
      .status(200)
      .json({ code: 200, message: "Lấy danh sách user chưa trong room thành công", result: usersNotInRoom });
  } catch (error) {
    return res.status(500).json({ code: 500, message: error.message });
  }
};

// GET /api/v1/room-chat/group
export const listGroupRoomChat = async (req: Request, res: Response): Promise<any> => {
  try {
    const currentUserId = req.user.id;

    const rooms = await RoomChat.find({
      "users.user_id": currentUserId,
      typeRoom: "group",
      deleted: false,
    })
      .sort({ updatedAt: -1 })
      .select("_id title avatar typeRoom createdAt updatedAt")
      .lean();

    res.status(200).json({
      code: 200,
      message: "Lấy danh sách nhóm thành công",
      result: rooms,
    });
  } catch (error: any) {
    res.status(500).json({ code: 500, message: error.message });
  }
};

// GET /api/v1/room-chat/friend
export const listFriendRoomChat = async (req: Request, res: Response): Promise<any> => {
  try {
    const currentUserId = req.user.id;

    const rooms = await RoomChat.find({
      "users.user_id": currentUserId,
      typeRoom: "friend",
      deleted: false,
    })
      .sort({ updatedAt: -1 })
      .select("_id title avatar typeRoom createdAt updatedAt")
      .lean();

    res.status(200).json({
      code: 200,
      message: "Lấy danh sách phòng bạn bè thành công",
      result: rooms,
    });
  } catch (error: any) {
    res.status(500).json({ code: 500, message: error.message });
  }
};
