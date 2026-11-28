const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Message = require("../models/Message");

const onlineUsers = new Map();

const initializeSocket = (io) => {
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;

      if (!token) {
        return next(new Error("Authentication required"));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id);

      if (!user) {
        return next(new Error("User not found"));
      }

      socket.user = user;
      next();
    } catch (error) {
      next(new Error("Invalid token"));
    }
  });

  io.on("connection", async (socket) => {
    const userId = socket.user._id.toString();

    onlineUsers.set(userId, socket.id);

    await User.findByIdAndUpdate(userId, { isOnline: true });

    socket.join(userId);

    io.emit("user-status", {
      userId,
      isOnline: true,
    });

    socket.on("private-message", async ({ receiver, content }, callback) => {
      try {
        if (!receiver || typeof content !== "string" || !content.trim()) {
          return callback?.({ error: "Invalid message" });
        }

        const recipient = await User.findById(receiver);

        if (!recipient) {
          return callback?.({ error: "Recipient not found" });
        }

        const message = await Message.create({
          sender: userId,
          receiver,
          content: content.trim(),
        });

        const populatedMessage = await message.populate([
          { path: "sender", select: "username" },
          { path: "receiver", select: "username" },
        ]);

        io.to(receiver).emit("new-message", populatedMessage);

        socket.emit("new-message", populatedMessage);

        io.to(receiver).emit("message-notification", {
          senderId: userId,
          username: socket.user.username,
          content: content.trim(),
        });

        callback?.({ success: true });
      } catch (error) {
        callback?.({ error: "Message could not be sent" });
      }
    });

    socket.on("disconnect", async () => {
      if (onlineUsers.get(userId) === socket.id) {
        onlineUsers.delete(userId);

        await User.findByIdAndUpdate(userId, { isOnline: false });

        io.emit("user-status", {
          userId,
          isOnline: false,
        });
      }
    });
  });
};

module.exports = initializeSocket;
