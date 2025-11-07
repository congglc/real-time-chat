import { Router } from "express";
const router: Router = Router();
import * as controllerUsers from "../controllers/user.controller";

router.get("/not-friend", controllerUsers.getNotFriend);

router.get("/request", controllerUsers.getRequest);

router.get("/accept", controllerUsers.getAccept);

router.get("/friends", controllerUsers.getFriends);

router.post("/add-friend/:userId", controllerUsers.sendFriend);

router.post("/cancel-friend/:userId", controllerUsers.cancelFriend);

router.post("/refuse-friend/:userId", controllerUsers.refuseFriend);

router.post("/accept-friend/:userId", controllerUsers.acceptFriend);

router.delete("/delete-friend/:userId", controllerUsers.deleteFriend);

router.get('/search', controllerUsers.searchUsers);

router.get("/profile", controllerUsers.getMyProfile);

export const usersRoute: Router = router;
