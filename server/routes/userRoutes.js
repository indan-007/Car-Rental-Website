import express from "express";
import {
  loginUser,
  registerUser,
  getUserData,
  getCars,
  firebaseLogin,
} from "../controllers/userController.js";
import { protect } from "../middleware/auth.js";

const userRouter = express.Router();

userRouter.post("/register", registerUser);
userRouter.post("/login", loginUser);
userRouter.post("/firebase-login", firebaseLogin);
userRouter.get("/data", protect, getUserData);
userRouter.get("/cars", getCars);

export default userRouter;
