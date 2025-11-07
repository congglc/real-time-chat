import { Router } from "express";
import multer from "multer";
const upload = multer();
const router: Router = Router();

import * as controllerRoomChat from "../controllers/room-chat.controller";
import * as uploadCloud from "../../../middlewares/uploadCloud.middlewares";

router.post("/create", controllerRoomChat.createRoomChat);

router.post("/add-user/:roomId/", controllerRoomChat.addUserInRoomChat);

router.patch("/update/:roomId", upload.single("avatar"), uploadCloud.upload, controllerRoomChat.updateRoomChat);

router.get("/list-room", controllerRoomChat.listRoomChat);

router.get("/info/:roomId", controllerRoomChat.getRoomChatByRoomId);

router.delete("/:roomId/users/:userId", controllerRoomChat.removeUserInRoomChat);

router.delete("/:roomId/leave", controllerRoomChat.leaveRoomChat);

router.patch("/:roomId/change-super-admin/:userId", controllerRoomChat.changeSuperAdmin);

router.patch("/:roomId/change-role-room", controllerRoomChat.changeRoleRoom);

router.get("/:roomId/users", controllerRoomChat.listUserInRoomChat);

router.get("/:roomId/users-not-in-room", controllerRoomChat.listUserNotInRoomChat);

router.get("/group", controllerRoomChat.listGroupRoomChat);

router.get("/friend", controllerRoomChat.listFriendRoomChat);

export const roomChatRoute: Router = router;
