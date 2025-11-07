import { Router } from "express";
import multer from "multer";

const router: Router = Router();
const upload = multer();

import * as uploadCloud from "../../../middlewares/uploadCloud.middlewares";
import * as controllerMessage from "../controllers/message.controller";
import * as validateChat from "../../../validates/message.validate";

router.post("/send/:roomId", validateChat.sendMessage, controllerMessage.sendMessage);

router.post(
  "/send-file/:roomId",
  validateChat.sendFileMessage,
  upload.single("file_url"),
  uploadCloud.upload,
  controllerMessage.sendFileMessage,
);

router.patch("/update/:messageId", validateChat.updateMessage, controllerMessage.updateMessage);

router.get("/:roomId", controllerMessage.getMessages);

router.delete("/:messageId", controllerMessage.deleteMessage);

router.delete("delete-multiple", controllerMessage.deleteMultipleMessages);

export const messageRoute: Router = router;
