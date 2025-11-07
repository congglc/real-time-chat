import { Schema, model } from "mongoose";

const messageSchema = new Schema(
  {
    user_id: { type: Schema.Types.ObjectId, ref: "User", required: true },
    room_chat_id: { type: Schema.Types.ObjectId, ref: "RoomChat", required: true },
    reply_message_id: { type: Schema.Types.ObjectId, ref: "Message", default: null },
    content: String,
    image: String,
    file_url: String,
    file_name: String,
    deleted: { type: Boolean, default: false },
    deletedAt: Date,
  },
  { timestamps: true },
);

const Message = model("Message", messageSchema, "messages");

export default Message;
