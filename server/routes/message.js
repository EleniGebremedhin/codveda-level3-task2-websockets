const express = require("express");
const Message = require("../models/Message");
const protect = require("../middleware/auth");

const router = express.Router();

// Get conversation between two users
router.get("/:userId", protect, async (req, res) => {
  try {
    const messages = await Message.find({
      $or: [
        { sender: req.user._id, receiver: req.params.userId },
        { sender: req.params.userId, receiver: req.user._id },
      ],
    })
      .sort({ createdAt: 1 })
      .populate("sender", "username")
      .populate("receiver", "username");

    await Message.updateMany(
      {
        sender: req.params.userId,
        receiver: req.user._id,
        isRead: false,
      },
      { isRead: true },
    );

    res.json(messages);
  } catch (error) {
    console.error("LOAD MESSAGES ERROR:", error);
    res.status(500).json({ message: "Could not load messages" });
  }
});

// Send a message
router.post("/", protect, async (req, res) => {
  try {
    const { receiver, content } = req.body;

    if (!receiver || !content?.trim()) {
      return res
        .status(400)
        .json({ message: "Receiver and message are required" });
    }

    const message = await Message.create({
      sender: req.user._id,
      receiver,
      content: content.trim(),
    });

    const populatedMessage = await message.populate([
      { path: "sender", select: "username" },
      { path: "receiver", select: "username" },
    ]);

    res.status(201).json(populatedMessage);
  } catch (error) {
    console.error("SEND MESSAGE ERROR:", error);
    res.status(500).json({ message: "Could not send message" });
  }
});

module.exports = router;
