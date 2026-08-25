const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

// This schema is intentionally small for now (just auth).
// Later features (favoriteTeams, achievements, predictionHistory) can extend it,
// or you can split them into their own collections referenced by _id.
const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, "Username is required"],
      unique: true,
      trim: true,
      minlength: 3,
      maxlength: 20,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, "Enter a valid email"],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: 6,
      select: false, // never return password by default on queries
    },
    points: {
      type: Number,
      default: 0,
    },
    favoriteTeams: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true }
);

// Hash the password before saving, but only if it was changed/created
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Instance method used by the login controller to check the password
userSchema.methods.comparePassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model("User", userSchema);
