import { Express } from "express";
import { authRoute } from "./auth.route";
import { usersRoute } from "./user.route";
import { messageRoute } from "./message.route";
import { roomChatRoute } from "./room-chat.route";

import * as authMiddleware from "../../../middlewares/auth.middleware";

export const routeApiV1 = (app: Express): void => {
  const version = "/api/v1";
  app.use(version + "/auth", authRoute);
  app.use(version + "/users", authMiddleware.verifyToken, usersRoute);
  app.use(version + "/room-chat", authMiddleware.verifyToken, roomChatRoute);
  app.use(version + "/messages", authMiddleware.verifyToken, messageRoute);
};
