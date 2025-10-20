import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    // name/password are optional because users may register via Firebase
    name: { type: String, required: false, default: "" },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: false, default: "" },
    // Ensure 'driver' is included in the list of allowed roles
    role: { type: String, enum: ["owner", "driver", "user"], default: "user" },
    image: { type: String, default: "" },
  },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);

export default User;