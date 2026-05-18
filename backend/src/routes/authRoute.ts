import express from "express";
import { registerClient, registerLawyer , logout, login, getUserBasicInfo} from "../controllers/authController";
import { upload } from "../middleware/multerMiddleware";
const router = express.Router();

//registration routes
router.route("/signup/client").post(registerClient)
router.route("/signup/lawyer").post(upload.fields([
    { name: "cnicPicture", maxCount: 1 },
    { name: "licensePicture", maxCount: 1 },
  ]),
  registerLawyer)
//login routes
router.route("/login").post(login)

//logout route
router.route("/logout").post(logout);

//get user basic info
router.route("/user/:userId/basic").get(getUserBasicInfo);

export default router;
