import { io } from "socket.io-client";

const connectSocket = (token) => {
  return io(
    import.meta.env.VITE_SOCKET_URL ||
      "https://connectly-backend-3sra.onrender.com",
    {
      auth: {
        token: token,
      },
    },
  );
};

export default connectSocket;
