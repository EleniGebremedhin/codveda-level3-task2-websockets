import { io } from "socket.io-client";

const connectSocket = (token) => {
  return io(import.meta.env.VITE_SOCKET_URL || "http://localhost:5000", {
    auth: {
      token: token,
    },
  });
};

export default connectSocket;
