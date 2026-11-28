const express = require("express");
const User = require("../models/User");
const protect = require("../middleware/auth");

const router = express.Router();

// Get all users except the logged-in user
router.get("/", protect, async (req, res) => {
  try {
    const users = await User.find({
      _id: { $ne: req.user._id },
    }).select("username email isOnline");

    res.json(users);
  } catch (error) {
    res.status(500).json({ message: "Could not load users" });
  }
});

module.exports = router;
