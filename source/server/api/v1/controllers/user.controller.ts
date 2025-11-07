import { Request, Response } from "express";
import User from "../models/user.model";
import RoomChat from "../models/room-chat.model";
import { usersSocket } from "../../../sockets/user.socket";
import { seedDatabase } from "../../../seeds/users.seeds";

// Get /api/v1/users/not-friend
export const getNotFriend = async (req: Request, res: Response): Promise<any> => {
  try {
    const currentUserId = req.user.id;

    const myUser = await User.findOne({ _id: currentUserId });

    const requestFriends = myUser.requestFriends.map((item) => item.user_id);
    const acceptFriends = myUser.acceptFriends.map((item) => item.user_id);
    const friendList = myUser.friendList.map((item) => item.user_id);

    const users = await User.find({
      $and: [
        { _id: { $nin: requestFriends } },
        { _id: { $ne: currentUserId } },
        { _id: { $nin: acceptFriends } },
        { _id: { $nin: friendList } },
      ],
    }).select("username email avatar");

    res.status(200).json({ code: 200, message: "lấy ra dánh sách không phải bạn bè thành công", result: users });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message });
  }
};

// Get /api/v1/users/request  láy thông tin người dùng đã gửi lời mời kết bạn
export const getRequest = async (req: Request, res: Response): Promise<any> => {
  try {
    const currentUserId = req.user.id;

    const myUser = await User.findOne({ _id: currentUserId }).populate({
      path: "requestFriends.user_id",
      select: "username email avatar",
    });

    if (!myUser) {
      return res.status(404).json({ code: 403, message: `không tìm thấy người dùng` });
    }

    const users = myUser.requestFriends.map((item) => item.user_id);

    res
      .status(200)
      .json({ code: 200, message: "láy danh sách người dùng đã gửi lời mời kết bạn thành công", result: users });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message });
  }
};

// Get /api/v1/users/accept lấy thông tin người dùng gửi lời mời kết bạn cho mình
export const getAccept = async (req: Request, res: Response): Promise<any> => {
  try {
    const currentUserId = req.user.id;

    const myUser = await User.findOne({ _id: currentUserId }).populate({
      path: "acceptFriends.user_id",
      select: "username email avatar",
    });

    if (!myUser) {
      return res.status(404).json({ code: 403, message: `User of ${currentUserId} not found` });
    }

    const users = myUser.acceptFriends.map((item) => item.user_id);

    res
      .status(200)
      .json({ code: 200, message: "lấy danh sách người dùng gửi kết bạn cho mình thành công", result: users });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message });
  }
};

// Get /api/v1/users/friends
export const getFriends = async (req: Request, res: Response): Promise<any> => {
  try {
    const currentUserId = req.user.id;

    const myUser = await User.findOne({ _id: currentUserId })
      .populate({
        path: "friendList.user_id",
        select: "username email avatar",
      })
      .lean();

    if (!myUser) {
      return res.status(404).json({ code: 403, message: `không tìm thấy người dùng` });
    }

    const users = myUser.friendList.map((item) => {
      const user = item.user_id as any;
      user.room_chat_id = item.room_chat_id.toString();
      return user;
    });

    res.status(200).json({ code: 200, message: "lấy danh sách bạn bè thành công", result: users });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message });
  }
};

// Post /api/v1/users/add-friend/:userId
export const sendFriend = async (req: Request, res: Response): Promise<any> => {
  try {
    const senderId = req.user.id;
    const { userId } = req.params;

    if (senderId === userId) {
      res.status(400).json({ message: "Không thể gửi cho chính mình" });
      return;
    }

    const sender = await User.findById(senderId);

    // Đã là bạn bè
    const isFriend = sender.friendList.some((friend) => friend.user_id.toString() === userId);
    if (isFriend) {
      return res.status(400).json({ code: 400, message: "Đã là bạn bè" });
    }

    // Đã gửi lời mời
    const alreadyRequested = sender.requestFriends.some((acc) => acc.user_id.toString() === userId);
    if (alreadyRequested) {
      return res.status(400).json({ code: 400, message: "đã gửi lời mời" });
    }

    // Đã nhận lời mời từ user kia (tức là họ gửi trước mình => nên cho phép Accept thay vì gửi lại)
    const hasReceivedRequest = sender.acceptFriends.some((acc) => acc.user_id.toString() === userId);
    if (hasReceivedRequest) {
      return res.status(400).json({ code: 400, message: "người gửi đã gửi lời mời cho bạn" });
    }

    // Gửi lời mời kết bạn
    await User.updateOne(
      { _id: senderId },
      { $push: { requestFriends: { user_id: userId } } },
      { runValidators: true },
    );

    await User.updateOne({ _id: userId }, { $push: { acceptFriends: { user_id: senderId } } }, { runValidators: true });

    usersSocket(req, res);

    res.status(200).json({ code: 200, message: "Đã gửi lời mời kết bạn" });
  } catch (error: any) {
    return res.status(500).json({ code: 500, message: "Lỗi máy chủ", error: error.message });
  }
};

// Post /api/v1/users/cancel-friend/:userId
export const cancelFriend = async (req: Request, res: Response): Promise<any> => {
  try {
    const currentUserId = req.user.id;
    const { userId } = req.params;

    const currentUser = await User.findById(currentUserId);
    const targetUser = await User.findById(userId);

    if (!targetUser) {
      return res.status(404).json({ code: 404, message: "không tìm thấy người dùng" });
    }

    const isFriend = currentUser.friendList.some((friend) => friend.user_id.toString() === userId);
    if (isFriend) {
      return res.status(400).json({ code: 400, message: "đã trở thành bạn bè" });
    }

    const alreadyRequested = currentUser.requestFriends.some((acc) => acc.user_id.toString() === userId);
    if (!alreadyRequested) {
      return res.status(404).json({ code: 404, message: "không có trong danh sách yêu cầu kết bạn" });
    }

    await User.updateOne(
      { _id: currentUserId },
      { $pull: { requestFriends: { user_id: userId } } },
      { runValidators: true },
    );

    await User.updateOne(
      { _id: userId },
      { $pull: { acceptFriends: { user_id: currentUserId } } },
      { runValidators: true },
    );

    usersSocket(req, res);

    res.status(201).json({ code: 201, message: "hủy lời mời kết bạn thành công" });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message });
  }
};

// Post /api/v1/users/refuse-friend/:userId
export const refuseFriend = async (req: Request, res: Response): Promise<any> => {
  try {
    const currentUserId = req.user.id;
    const { userId } = req.params;

    const currentUser = await User.findById(currentUserId);
    const targetUser = await User.findById(userId);

    if (!targetUser) {
      return res.status(404).json({ code: 404, message: "không tìm thấy người dùng" });
    }

    const isFriend = currentUser.friendList.some((friend) => friend.user_id.toString() === userId);
    if (isFriend) {
      return res.status(400).json({ code: 400, message: "đã trở thành bạn bè" });
    }

    const alreadyAccept = currentUser.acceptFriends.some((acc) => acc.user_id.toString() === userId);
    if (!alreadyAccept) {
      res.status(404).json({ code: 404, message: "không có trong danh sách cần chấp nhận yêu cầu kết bạn" });
    }

    await User.updateOne(
      { _id: currentUserId },
      { $pull: { acceptFriends: { user_id: userId } } },
      { runValidators: true },
    );

    await User.updateOne(
      { _id: userId },
      { $pull: { requestFriends: { user_id: currentUserId } } },
      { runValidators: true },
    );

    usersSocket(req, res);

    res.status(200).json({ code: 200, message: "từ chối kết bạn thành công" });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message });
  }
};

// Post /api/v1/users/accept-friend/:userId
export const acceptFriend = async (req: Request, res: Response): Promise<any> => {
  try {
    const currentUserId = req.user.id;
    const { userId } = req.params;

    const currentUser = await User.findById(currentUserId);
    const targetUser = await User.findById(userId);

    if (!targetUser) {
      return res.status(404).json({ code: 404, message: "không tìm thấy user" });
    }

    const isFriend = currentUser.friendList.some((friend) => friend.user_id.toString() === userId);
    if (isFriend) {
      return res.status(400).json({ code: 400, message: "đã trở thành bạn bè" });
    }

    const alreadyAccept = currentUser.acceptFriends.some((acc) => acc.user_id.toString() === userId);
    if (!alreadyAccept) {
      res.status(404).json({ code: 404, message: "không có trong danh s��ch cần chấp nhận yêu cầu kết bạn" });
    }

    const newRoomChat = new RoomChat({
      typeRoom: "friend",
      users: [
        { user_id: currentUserId, role_room: "superAdmin" },
        { user_id: userId, role_room: "superAdmin" },
      ],
    });
    await newRoomChat.save();

    await User.updateOne(
      { _id: currentUserId },
      {
        $push: { friendList: { user_id: userId, room_chat_id: newRoomChat.id } },
        $pull: { acceptFriends: { user_id: userId } },
      },
      { runValidators: true },
    );

    await User.updateOne(
      { _id: userId },
      {
        $push: { friendList: { user_id: currentUserId, room_chat_id: newRoomChat.id } },
        $pull: { requestFriends: { user_id: currentUserId } },
      },
      { runValidators: true },
    );

    usersSocket(req, res);

    res.status(200).json({ code: 200, message: "chấp nhận lời mời kết bạn thành công" });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message });
  }
};

// Delete /api/v1/users/delete-friend/:userId
export const deleteFriend = async (req: Request, res: Response): Promise<any> => {
  try {
    const currentUserId = req.user.id;
    const { userId } = req.params;

    const currentUser = await User.findById(currentUserId);
    const targetUser = await User.findById(userId);

    if (!targetUser) {
      return res.status(404).json({ code: 404, message: "không tìm thấy người dùng" });
    }

    const friend = currentUser.friendList.find((friend) => friend.user_id.toString() === userId);
    if (!friend) {
      return res.status(400).json({ code: 400, message: "chưa trở thành bạn bè" });
    }

    await RoomChat.updateOne(
      { _id: friend.room_chat_id },
      { deleted: true, deletedAt: new Date() },
      { runValidators: true },
    );

    await User.updateOne(
      { _id: currentUserId },
      { $pull: { friendList: { user_id: userId } } },
      { runValidators: true },
    );

    await User.updateOne(
      { _id: userId },
      { $pull: { friendList: { user_id: currentUserId } } },
      { runValidators: true },
    );

    usersSocket(req, res);

    res.status(200).json({ code: 200, message: "xóa kết bạn thành công" });
  } catch (error) {
    res.status(500).json({ code: 500, message: error.message });
  }
};

// GET /api/v1/users/search?username=
export const searchUsers = async (req: Request, res: Response) => {
  try {
    const { username } = req.query;

    if (!username) {
      return res.status(400).json({ code: 400, message: "Thiếu tham số 'username' để tìm kiếm." });
    }

    const users = await User.find({
      username: { $regex: username, $options: "i" },
    })
      .select("_id username email avatar") // chỉ lấy vài trường cần thiết
      .limit(20);

    return res.status(200).json({ code: 200, message: "Tìm kiếm người dùng thành công.", result: users });
  } catch (error: any) {
    res.status(500).json({ code: 500, message: error.message });
  }
};

// GET /api/v1/users/profile
export const getMyProfile = async (req: Request, res: Response) => {
  try {
    const myUserId = req.user.id;

    const user = await User.findById(myUserId);
    if (!user) {
      return res.status(404).json({ code: 404, message: "Không tìm thấy thông tin người dùng." });
    }

    return res.status(200).json({ code: 200, message: "Lấy thông tin hồ sơ thành công.", result: user });
  } catch (error: any) {
    return res.status(500).json({ code: 500, message: error.message });
  }
};