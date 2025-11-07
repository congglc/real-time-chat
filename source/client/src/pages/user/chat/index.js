"use client";

import { useState, useEffect, useRef } from "react";
import "./style.scss";
import Header from "../header";
import * as socketService from "../../../services/socket.service";
import * as apiService from "../../../services/api.service";
import { generateAvatarColor, formatTime } from "../../../utils/helpers";
import { useAuthStore } from "services/useAuthStore";

const ChatPage = () => {
  const [selectedChat, setSelectedChat] = useState(null);
  const [messageInput, setMessageInput] = useState("");
  const [activeTab, setActiveTab] = useState("conversations");
  const [chats, setChats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const [typingUsers, setTypingUsers] = useState({});
  const [showFriendsModal, setShowFriendsModal] = useState(false);
  const [friends, setFriends] = useState([]);
  const messagesEndRef = useRef(null);
  const currentUserIdRef = useRef(null);
  const activeRoomRef = useRef(null);
  const messageListenerRef = useRef(null);
  const typingListenerRef = useRef(null);

  const { onlineUsers, authUser } = useAuthStore();

  useEffect(() => {
    const initializeChat = async () => {
      try {
        console.log("[v0] Initializing chat page...");

        setCurrentUser(authUser);
        currentUserIdRef.current = authUser._id;

        socketService.connectSocket(authUser._id);
        console.log("[v0] Socket connected with user ID:", authUser._id);

        const roomsRes = await apiService.roomChatAPI.listRooms();
        console.log("[v0] Rooms API response:", roomsRes.data.result);

        if (!roomsRes.data.result || roomsRes.data.result.length === 0) {
          console.log("[v0] No rooms found");
          setChats([]);
        } else {
          const formattedRooms = roomsRes.data.result.map((room) => {
            let chatName = room.title || "Chat";
            let otherUserId = null;

            if (room.typeRoom === "friend" && room.users?.length >= 2) {
              const myId = authUser?._id;
              const otherUserObj = room.users.find((u) => u._id !== myId);

              if (otherUserObj) {
                chatName = otherUserObj.username || "Chat";
                otherUserId = otherUserObj._id;
              }
            }

            // Trạng thái online (ban đầu)
            let isOnline = false;
            if (room.typeRoom === "friend" && otherUserId) {
              isOnline = onlineUsers.includes(otherUserId); // bạn bè
            } else if (room.typeRoom === "group" && room.users?.length > 0) {
              const memberIds = room.users.map((u) => u._id).filter((id) => id && id !== authUser._id);

              // Nếu có ít nhất 1 thành viên online → nhóm được coi là "online"
              isOnline = memberIds.some((id) => onlineUsers.includes(id));
            }

            return {
              id: room._id,
              name: chatName,
              avatar: chatName.substring(0, 2).toUpperCase(),
              avatarBg: generateAvatarColor(room._id),
              lastMessage: room.lastMessage?.content || "No messages yet",
              time: formatTime(room.lastMessage?.createdAt),
              unreadCount: 0,
              status: isOnline ? "online" : "offline",
              messages: [],
              roomData: room,
              typeRoom: room.typeRoom,
              otherUserId, // lưu để dễ check online sau này
            };
          });

          console.log("[v0] Formatted", formattedRooms.length, "rooms");
          setChats(formattedRooms);

          if (formattedRooms.length > 0) {
            setSelectedChat(formattedRooms[0]);
            activeRoomRef.current = formattedRooms[0].id;
            socketService.joinRoom(formattedRooms[0].id);
            console.log("[v0] Joined room on init:", formattedRooms[0].id);
            loadMessages(formattedRooms[0].id, authUser._id);
          }
        }

        const friendsRes = await apiService.userAPI.listFriends();
        console.log("[v0] Friends fetched:", friendsRes.data.result?.length || 0, "friends");
        setFriends(friendsRes.data.result || []);

        setLoading(false);
      } catch (error) {
        console.error("[v0] Error initializing chat:", error.response?.data || error.message);
        setLoading(false);
      }
    };

    initializeChat();

    return () => {
      if (activeRoomRef.current) {
        socketService.leaveRoom(activeRoomRef.current);
        console.log("[v0] Left room on cleanup:", activeRoomRef.current);
      }
    };
  }, [authUser, onlineUsers]);

  useEffect(() => {
    if (chats.length === 0) return;

    setChats((prevChats) =>
      prevChats.map((chat) => {
        let isOnline = false;

        if (chat.typeRoom === "friend" && chat.otherUserId) {
          isOnline = onlineUsers.includes(chat.otherUserId);
        } else if (chat.typeRoom === "group" && chat.roomData?.users) {
          const memberIds = chat.roomData.users
            .map((u) => (typeof u.user_id === "object" ? u.user_id._id : u.user_id))
            .filter((id) => id !== currentUser?._id);
          isOnline = memberIds.some((id) => onlineUsers.includes(id));
        }

        return { ...chat, status: isOnline ? "online" : "offline" };
      }),
    );
  }, [onlineUsers, chats.length]);

  useEffect(() => {
    if (!currentUser) return;

    socketService.removeListener("server_return_message");
    socketService.removeListener("SERVER_RETURN_TYPING");

    const handleReceiveMessage = (data) => {
      console.log("[v0] Socket listener received message:", data);
      const { roomChatId, newMessage } = data;

      if (!newMessage || !newMessage._id) {
        console.warn("[v0] Invalid message data:", newMessage);
        return;
      }

      console.log("[v0] Processing message for room:", roomChatId);

      setChats((prevChats) => {
        const updatedChats = prevChats.map((chat) => {
          if (chat.id === roomChatId) {
            console.log("[v0] Found matching room");

            const messageExists = chat.messages.some((msg) => msg.id === newMessage._id);

            if (messageExists) {
              console.log("[v0] Message already exists in UI, skipping:", newMessage._id);
              return chat;
            }

            if (newMessage.user_id?._id === currentUserIdRef.current) {
              console.log("[v0] Message is from current user (already in UI from API), skipping socket duplicate");
              return chat;
            }

            const formattedMessage = {
              id: newMessage._id,
              sender: newMessage.user_id?.username || "Unknown",
              senderAvatar: newMessage.user_id?.avatar,
              text: newMessage.content,
              time: "now",
              isOwn: newMessage.user_id?._id === currentUserIdRef.current,
            };
            console.log("[v0] Adding new message from other user:", formattedMessage);

            return {
              ...chat,
              messages: [...chat.messages, formattedMessage],
              lastMessage: newMessage.content,
            };
          }
          return chat;
        });

        return updatedChats;
      });

      setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
    };

    messageListenerRef.current = handleReceiveMessage;
    socketService.onReceiveMessage(handleReceiveMessage);
    console.log("[v0] Socket listener registered");

    const handleTypingFromServer = ({ userId, typing }) => {
      if (userId !== currentUserIdRef.current) {
        setTypingUsers((prev) => ({
          ...prev,
          [userId]: typing,
        }));
        setTimeout(() => {
          setTypingUsers((prev) => {
            const updated = { ...prev };
            delete updated[userId];
            return updated;
          });
        }, 3000);
      }
    };

    typingListenerRef.current = handleTypingFromServer;
    socketService.onReceiveTyping(handleTypingFromServer);

    return () => {
      console.log("[v0] Cleaning up socket listeners");
      socketService.removeListener("server_return_message");
      socketService.removeListener("SERVER_RETURN_TYPING");
    };
  }, [currentUser]);

  const loadMessages = async (roomId, userId) => {
    try {
      const res = await apiService.messageAPI.getMessages(roomId);
      console.log("[v0] Messages loaded for room:", roomId, "Count:", res.data.result.length);
      setChats((prevChats) =>
        prevChats.map((chat) => {
          if (chat.id === roomId) {
            const formattedMessages = res.data.result.map((msg) => ({
              id: msg._id,
              sender: msg.user_id?.username || "Unknown",
              senderAvatar: msg.user_id?.avatar,
              text: msg.content,
              time: formatTime(msg.createdAt),
              isOwn: msg.user_id?._id === userId,
            }));
            return { ...chat, messages: formattedMessages };
          }
          return chat;
        }),
      );
      setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
    } catch (error) {
      console.error("[v0] Error loading messages:", error);
    }
  };

  const toggleMenu = () => setMenuOpen(!menuOpen);

  const handleSelectChat = (chat) => {
    if (activeRoomRef.current && activeRoomRef.current !== chat.id) {
      socketService.leaveRoom(activeRoomRef.current);
      console.log("[v0] Left previous room:", activeRoomRef.current);
    }
    socketService.joinRoom(chat.id);
    console.log("[v0] ✅ Joined new room:", chat.id);
    activeRoomRef.current = chat.id;

    setSelectedChat(chat);
    loadMessages(chat.id, currentUser?._id);
    setMenuOpen(false);
  };

  const handleStartChatWithFriend = async (friend) => {
    console.log("[v0] Starting chat with friend:", friend);
    try {
      const existingChat = chats.find((chat) => chat.id === friend.room_chat_id);
      if (existingChat) {
        console.log("[v0] Chat already exists, selecting it");
        handleSelectChat(existingChat);
        setShowFriendsModal(false);
        return;
      }

      const roomRes = await apiService.roomChatAPI.getRoomById(friend.room_chat_id);
      console.log("[v0] Got room info:", roomRes.data.result);

      const newChat = {
        id: friend.room_chat_id,
        name: friend.username,
        avatar: friend.username?.substring(0, 2).toUpperCase(),
        avatarBg: generateAvatarColor(friend.room_chat_id),
        lastMessage: "No messages yet",
        time: "",
        unreadCount: 0,
        status: "online",
        messages: [],
        roomData: roomRes.data.result,
      };

      setChats((prev) => [...prev, newChat]);
      handleSelectChat(newChat);
      setShowFriendsModal(false);
    } catch (error) {
      console.error("[v0] Error starting chat:", error);
      alert("Error starting chat: " + (error.response?.data?.message || error.message));
    }
  };

  const handleSendMessage = async () => {
    const currentRoomId = activeRoomRef.current || selectedChat?.id;

    if (messageInput.trim() && currentRoomId && currentUser) {
      try {
        console.log("[v0] 1️⃣ Sending message - Room ID:", currentRoomId);
        console.log("[v0] 1️⃣ Message content:", messageInput);

        const optimisticMessage = {
          id: `temp-${Date.now()}`,
          sender: currentUser.username,
          senderAvatar: currentUser.avatar,
          text: messageInput,
          time: formatTime(new Date()),
          isOwn: true,
        };

        setChats((prevChats) =>
          prevChats.map((chat) => {
            if (chat.id === currentRoomId) {
              return {
                ...chat,
                messages: [...chat.messages, optimisticMessage],
                lastMessage: messageInput,
              };
            }
            return chat;
          }),
        );

        setMessageInput("");
        setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }), 100);

        const res = await apiService.messageAPI.sendMessage(currentRoomId, messageInput);
        console.log("[v0] 2️⃣ Message saved in DB, API response:", res.data);

        if (res.data?.result) {
          const realMessage = res.data.result;
          console.log("[v0] 3️⃣ Real message from API:", realMessage);

          setChats((prevChats) =>
            prevChats.map((chat) => {
              if (chat.id === currentRoomId) {
                return {
                  ...chat,
                  messages: chat.messages.map((msg) =>
                    msg.id === optimisticMessage.id
                      ? {
                          id: realMessage._id,
                          sender: realMessage.user_id?.username || "Unknown",
                          senderAvatar: realMessage.user_id?.avatar,
                          text: realMessage.content,
                          time: formatTime(realMessage.createdAt),
                          isOwn: true,
                        }
                      : msg,
                  ),
                };
              }
              return chat;
            }),
          );
          console.log("[v0] ✅ Message replaced with real data from API");
        }
      } catch (error) {
        console.error("[v0] ❌ Error sending message:", error.response?.data || error.message);

        setChats((prevChats) =>
          prevChats.map((chat) => {
            if (chat.id === currentRoomId) {
              return {
                ...chat,
                messages: chat.messages.filter((msg) => !msg.id.startsWith("temp-")),
              };
            }
            return chat;
          }),
        );

        alert("Error sending message: " + (error.response?.data?.message || error.message));
      }
    } else {
      console.warn("[v0] Cannot send message - missing input/chat/user");
    }
  };

  const handleTyping = () => {
    socketService.sendTyping(selectedChat?.id, true);
  };

  const currentChat = chats.find((chat) => chat.id === activeRoomRef.current) || chats[0];

  if (loading) {
    return (
      <div className="chat-page">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="chat-page">
      <Header activeTab={activeTab} setActiveTab={setActiveTab} />
      <div className="chat-content">
        <div className="chat-sidebar">
          <div className="chat-sidebar-header">
            <h2>Chats</h2>
            <div className="header-menu">
              <button
                className="menu-btn"
                onClick={() => {
                  setMenuOpen(!menuOpen);
                }}
              >
                ☰
              </button>

              {/* MENU CHÍNH */}
              {menuOpen && (
                <ul className="dropdown-menu">
                  <li>
                    <a href="/create-group">New Group Chat</a>
                  </li>
                </ul>
              )}
            </div>
          </div>
          <div className="chat-search">
            <input type="text" placeholder="Search conversations..." />
          </div>
          <div className="chat-list">
            {chats.map((chat) => (
              <div
                key={chat.id}
                className={`chat-item ${selectedChat?.id === chat.id ? "active" : ""}`}
                onClick={() => handleSelectChat(chat)}
              >
                <div className="chat-avatar">
                  <span style={{ backgroundColor: chat.avatarBg }}>{chat.avatar}</span>
                  {chat.status === "online" && <div className="status-indicator active"></div>}
                </div>
                <div className="chat-info">
                  <h3>{chat.name}</h3>
                  <p>{chat.lastMessage}</p>
                </div>
                <div className="chat-meta">
                  <span className="time">{chat.time}</span>
                  {chat.unreadCount > 0 && <span className="unread">{chat.unreadCount}</span>}
                </div>
              </div>
            ))}
          </div>
        </div>

        {showFriendsModal && (
          <div className="modal-overlay" onClick={() => setShowFriendsModal(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2>Start a conversation</h2>
                <button className="close-btn" onClick={() => setShowFriendsModal(false)}>
                  ✕
                </button>
              </div>
              <div className="friends-list-modal">
                {friends.length === 0 ? (
                  <p style={{ textAlign: "center", color: "#999" }}>No friends yet. Add some friends first!</p>
                ) : (
                  friends.map((friend) => (
                    <div
                      key={friend._id}
                      className="friend-item-modal"
                      onClick={() => handleStartChatWithFriend(friend)}
                    >
                      <div className="friend-avatar">
                        <span style={{ backgroundColor: generateAvatarColor(friend._id) }}>
                          {friend.username?.substring(0, 2).toUpperCase()}
                        </span>
                      </div>
                      <div className="friend-info">
                        <h3>{friend.username}</h3>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        <div className="chat-main">
          {currentChat ? (
            <>
              <div className="chat-header">
                <div className="header-left">
                  <div className="chat-avatar">
                    <span style={{ backgroundColor: currentChat.avatarBg }}>{currentChat.avatar}</span>
                    {currentChat.status === "online" && <div className="status-indicator active"></div>}
                  </div>
                  <div>
                    <h2>{currentChat.name}</h2>
                    <p className="status">{currentChat.status === "online" ? "Active now" : "Offline"}</p>
                  </div>
                </div>
                <div className="header-right">
                  <button className="icon-btn">ⓘ</button>
                  <button className="icon-btn">+</button>
                </div>
              </div>

              <div className="chat-messages">
                {currentChat.messages &&
                  currentChat.messages.map((msg) => (
                    <div key={msg.id} className={`message ${msg.isOwn ? "own" : "other"}`}>
                      {!msg.isOwn && (
                        <div className="message-avatar">
                          <span style={{ backgroundColor: generateAvatarColor(msg.sender) }}>
                            {msg.sender?.substring(0, 2).toUpperCase()}
                          </span>
                        </div>
                      )}
                      <div className="message-content">
                        {!msg.isOwn && <div className="message-sender">{msg.sender}</div>}
                        <div className="message-bubble">
                          <p>{msg.text}</p>
                          <span className="message-time">{msg.time}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                <div ref={messagesEndRef} />
              </div>
              <div className="chat-input">
                <input
                  type="text"
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === "Enter") {
                      handleSendMessage();
                    }
                  }}
                  placeholder="Type a message..."
                />
                <button className="send-btn" onClick={handleSendMessage}>
                  Send
                </button>
              </div>
            </>
          ) : (
            <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", color: "#999" }}>
              <p>Select a conversation or start a new chat</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChatPage;
