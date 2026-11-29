import { useEffect, useState, useRef } from "react";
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

  // Keep track of the currently selected contact
  const selectedUserRef = useRef(selectedUser);
  selectedUserRef.current = selectedUser;

  // Load contacts and establish one socket connection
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

    // Listen for incoming and outgoing messages
    newSocket.on("new-message", (newMessage) => {
      const senderId = String(newMessage.sender?._id || newMessage.sender);

      const receiverId = String(
        newMessage.receiver?._id || newMessage.receiver,
      );

      const currentUserId = String(user._id || user.id);

      const contactId = senderId === currentUserId ? receiverId : senderId;

      const currentContactId = String(selectedUserRef.current?._id || "");

      if (contactId === currentContactId) {
        setMessages((previous) => {
          const exists = previous.some((item) => item?._id === newMessage._id);

          if (exists) return previous;

          return [...previous, newMessage];
        });
      } else {
        setNotifications((previous) => ({
          ...previous,
          [contactId]: (previous[contactId] || 0) + 1,
        }));
      }
    });

    // Listen for online/offline status changes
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
  }, [token, user._id, user.id]);

  // Load conversation when selecting a contact
  useEffect(() => {
    if (!selectedUser) {
      setMessages([]);
      return;
    }

    let active = true;

    setMessages([]);

    api
      .get(`/messages/${selectedUser._id}`)
      .then((res) => {
        if (active) {
          setMessages(res.data);
        }
      })
      .catch((err) => {
        console.error("Could not load messages:", err);
      });

    setNotifications((previous) => ({
      ...previous,
      [selectedUser._id]: 0,
    }));

    return () => {
      active = false;
    };
  }, [selectedUser]);

  // Send a message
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
                  const senderId = String(msg.sender?._id || msg.sender);

                  const currentUserId = String(user._id || user.id);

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
