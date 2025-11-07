import { Schema, model } from "mongoose";

const RoomChatSchema = new Schema(
  {
    title: String,
    avatar: String,
    theme: String,
    typeRoom: { type: String, enum: ["group", "friend"] },
    lastMessage: { type: Schema.Types.ObjectId, ref: "Message", default: null },
    status: String,
    deleted: { type: Boolean, default: false },
    deletedAt: Date,
    users: [
      {
        user_id: { type: Schema.Types.ObjectId, ref: "User", required: true },
        role_room: { type: String, enum: ["superAdmin", "user", "admin"] },
      },
    ],
  },
  { timestamps: true },
);

const RoomChat = model("RoomChat", RoomChatSchema, "room-chats");

export default RoomChat;
