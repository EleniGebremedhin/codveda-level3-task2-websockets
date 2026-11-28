import { useEffect, useState } from "react";
import { Send, LogOut, MessageCircle } from "lucide-react";
import api from "../services/api";
import connectSocket from "../services/socket";

function Chat({ user, token, onLogout }) {
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");
  const [socket, setSocket] = useState(null);
  const [notifications, setNotifications] = useState({});

  useEffect(() => {
    api
      .get("/users")
      .then((res) => {
        const formattedUsers = res.data.map((contact) => ({
          ...contact,
          username:
            contact.username || contact.email?.split("@")[0] || "Unknown user",
        }));

        setUsers(formattedUsers);
      })
      .catch((err) => console.error("Could not load users:", err));
    const newSocket = connectSocket(token);
    setSocket(newSocket);

    newSocket.on("new-message", (newMessage) => {
      setMessages((previous) => {
        const exists = previous.some((item) => item._id === newMessage._id);

        if (exists) return previous;

        if (
          selectedUser &&
          (newMessage.sender?._id === selectedUser._id ||
            newMessage.receiver?._id === selectedUser._id)
        ) {
          return [...previous, newMessage];
        }

        return previous;
      });

      const senderId = newMessage.sender?._id;

      if (senderId && senderId !== selectedUser?._id) {
        setNotifications((previous) => ({
          ...previous,
          [senderId]: (previous[senderId] || 0) + 1,
        }));
      }
    });

    newSocket.on("user-status", ({ userId, isOnline }) => {
      setUsers((previous) =>
        previous.map((item) =>
          item._id === userId ? { ...item, isOnline } : item,
        ),
      );
    });

    return () => {
      newSocket.disconnect();
    };
  }, [token, selectedUser]);

  useEffect(() => {
    if (!selectedUser) {
      setMessages([]);
      return;
    }

    api
      .get(`/messages/${selectedUser._id}`)
      .then((res) => setMessages(res.data))
      .catch((err) => console.error("Could not load messages:", err));

    setNotifications((previous) => ({
      ...previous,
      [selectedUser._id]: 0,
    }));
  }, [selectedUser]);

  const sendMessage = (e) => {
    e.preventDefault();

    if (!message.trim() || !selectedUser || !socket) return;

    socket.emit(
      "private-message",
      {
        receiver: selectedUser._id,
        content: message.trim(),
      },
      (response) => {
        if (response?.error) {
          alert(response.error);
          return;
        }

        setMessages((previous) => [...previous, response.message]);
        setMessage("");
      },
    );
  };

  const formatTime = (date) =>
    new Date(date).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

  return (
    <div className="chat-page">
      <aside className="sidebar">
        <div className="sidebar-header">
          <div>
            <h2>Connectly</h2>
            <p>Real-time messaging</p>
          </div>
          <button className="logout-button" onClick={onLogout}>
            <LogOut size={19} />
          </button>
        </div>

        <div className="profile">
          <div className="avatar">{user.username[0].toUpperCase()}</div>
          <div>
            <strong>{user.username}</strong>
            <p>You are online</p>
          </div>
        </div>

        <h3 className="contacts-title">CONTACTS</h3>

        <div className="users-list">
          {users.length === 0 && (
            <p className="empty-users">No other users yet.</p>
          )}

          {users.map((contact) => (
            <button
              key={contact._id}
              className={`user-item ${
                selectedUser?._id === contact._id ? "selected" : ""
              }`}
              onClick={() => setSelectedUser(contact)}
            >
              <div className="avatar small">
                {contact.username?.[0]?.toUpperCase() || "?"}
                <span
                  className={contact.isOnline ? "online-dot" : "offline-dot"}
                />
              </div>

              <div className="user-info">
                <strong>{contact.username}</strong>
                <p>{contact.isOnline ? "Online" : "Offline"}</p>
              </div>

              {notifications[contact._id] > 0 && (
                <span className="notification">
                  {notifications[contact._id]}
                </span>
              )}
            </button>
          ))}
        </div>
      </aside>

      <main className="chat-main">
        {selectedUser ? (
          <>
            <header className="chat-header">
              <div className="avatar">
                {selectedUser.username[0].toUpperCase()}
              </div>
              <div>
                <strong>{selectedUser.username}</strong>
                <p>{selectedUser.isOnline ? "Online" : "Offline"}</p>
              </div>
            </header>

            <div className="messages-area">
              {messages.length === 0 ? (
                <div className="no-messages">
                  <MessageCircle size={45} />
                  <h3>Start a conversation</h3>
                  <p>Send your first message to {selectedUser.username}.</p>
                </div>
              ) : (
                messages.filter(Boolean).map((msg, index) => {
                  const senderId = msg.sender?._id || msg.sender;
                  const currentUserId = user._id || user.id;
                  const isMine = senderId === currentUserId;

                  return (
                    <div
                      key={msg._id || index}
                      className={`message-row ${isMine ? "mine" : "theirs"}`}
                    >
                      <div className="message-bubble">
                        <p>{msg.content}</p>
                        <span>{formatTime(msg.createdAt)}</span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <form className="message-form" onSubmit={sendMessage}>
              <input
                type="text"
                placeholder="Type your message..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
              <button type="submit" disabled={!message.trim()}>
                <Send size={19} />
              </button>
            </form>
          </>
        ) : (
          <div className="welcome-screen">
            <MessageCircle size={65} />
            <h2>Welcome to Connectly</h2>
            <p>Select a contact to start chatting.</p>
          </div>
        )}
      </main>
    </div>
  );
}

export default Chat;
