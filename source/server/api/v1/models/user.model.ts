import { Schema, model } from "mongoose";

const userSchema = new Schema(
  {
    username: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true, select: false },
    avatar: { type: String, default: "https://cdn-icons-png.flaticon.com/512/149/149071.png" },
    role: { type: String, enum: ["ADMIN", "USER"], default: "USER" },
    token: { type: String, select: false },
    acceptFriends: [{ user_id: { type: Schema.Types.ObjectId, ref: "User", required: true } }],
    requestFriends: [{ user_id: { type: Schema.Types.ObjectId, ref: "User", required: true } }],
    friendList: [
      {
        user_id: { type: Schema.Types.ObjectId, ref: "User", required: true },
        room_chat_id: { type: Schema.Types.ObjectId, ref: "RoomChat", required: true },
      },
    ],
  },
  { timestamps: true },
);

const User = model("User", userSchema, "users");
export default User;
