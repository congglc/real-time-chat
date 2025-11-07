"use client";

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./style.scss";
import Header from "../header";
import * as apiService from "../../../services/api.service";
import { useAuthStore } from "../../../services/useAuthStore";

const FriendsPage = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("friends");
  const [friends, setFriends] = useState([]);
  const [groups, setGroups] = useState([]);
  const [friendRequests, setFriendRequests] = useState([]);
  const [sentRequests, setSentRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const { onlineUsers, authUser } = useAuthStore();

  useEffect(() => {
    const initializeFriends = async () => {
      setCurrentUser(authUser);
      const friendsRes = await apiService.userAPI.listFriends();

      const requestsRes = await apiService.userAPI.listFriendRequests();

      const sentRes = await apiService.userAPI.listSentRequests();

      setFriends(friendsRes.data.result || []);
      setFriendRequests(requestsRes.data.result || []);
      setSentRequests(sentRes.data.result || []);
      setLoading(false);
    };

    initializeFriends();
  }, [authUser]);

  const handleSearchUsers = async (query) => {
    setSearchQuery(query);
    if (query.trim().length > 0) {
      try {
        console.log("[v0] Searching users with query:", query);
        const res = await apiService.userAPI.getNotFriends();
        console.log("[v0] Not friends list fetched:", res.data.result);

        const filtered = res.data.result.filter((user) => user.username.toLowerCase().includes(query.toLowerCase()));
        setSearchResults(filtered);
      } catch (error) {
        console.error("[v0] Error searching users:", error.response?.data || error.message);
      }
    } else {
      setSearchResults([]);
    }
  };

  const handleSendFriendRequest = async (userId) => {
    console.log("[v0] Sending friend request to:", userId);
    try {
      await apiService.userAPI.sendFriendRequest(userId);
      console.log("[v0] Friend request sent successfully via API");
      // socketService.sendFriendRequest(userId);
      // sendFriendRequest(userId);

      setSentRequests((prev) => [...prev, searchResults.find((u) => u._id === userId)]);
      setSearchResults((prev) => prev.filter((u) => u._id !== userId));
    } catch (error) {
      console.error("[v0] Error sending friend request:", error.response?.data || error.message);
      alert("Error sending friend request: " + (error.response?.data?.message || error.message));
    }
  };

  const handleAcceptFriend = async (userId) => {
    console.log("[v0] Accepting friend request from:", userId);
    try {
      await apiService.userAPI.acceptFriendRequest(userId);
      console.log("[v0] Friend request accepted via API, room created:");
      // socketService.acceptFriend(userId);
      // acceptFriendRequest(userId);

      const friend = friendRequests.find((u) => u._id === userId);
      setFriends((prev) => [...prev, friend]);
      setFriendRequests((prev) => prev.filter((u) => u._id !== userId));

      alert(`✓ Bạn và ${friend.username} đã trở thành bạn bè!\nBạn sẽ được chuyển đến đoạn chat...`);
      setTimeout(() => {
        navigate("/conversations");
      }, 1000);
    } catch (error) {
      console.error("[v0] Error accepting friend request:", error.response?.data || error.message);
      alert("Error accepting friend request: " + (error.response?.data?.message || error.message));
    }
  };

  const handleRefuseFriend = async (userId) => {
    console.log("[v0] Refusing friend request from:", userId);
    try {
      await apiService.userAPI.rejectFriendRequest(userId);
      console.log("[v0] Friend request rejected via API");
      // socketService.refuseFriend(userId);
      // refuseFriendRequest(userId);

      setFriendRequests((prev) => prev.filter((u) => u._id !== userId));
    } catch (error) {
      console.error("[v0] Error refusing friend request:", error.response?.data || error.message);
      alert("Error refusing friend request: " + (error.response?.data?.message || error.message));
    }
  };

  const handleDeleteFriend = async (userId) => {
    console.log("[v0] Deleting friend:", userId);
    try {
      await apiService.userAPI.removeFriend(userId);
      console.log("[v0] Friend deleted via API");
      // socketService.deleteFriend(userId);
      // deleteFriend(userId);

      setFriends((prev) => prev.filter((u) => u._id !== userId));
    } catch (error) {
      console.error("[v0] Error deleting friend:", error.response?.data || error.message);
      alert("Error deleting friend: " + (error.response?.data?.message || error.message));
    }
  };

  const handleCancelRequest = async (userId) => {
    console.log("[v0] Cancelling friend request to:", userId);
    try {
      await apiService.userAPI.cancelFriendRequest(userId);
      console.log("[v0] Friend request cancelled via API");
      // socketService.cancelFriendRequest(userId);
      // cancelFriendRequest(userId);

      setSentRequests((prev) => prev.filter((u) => u._id !== userId));
    } catch (error) {
      console.error("[v0] Error cancelling friend request:", error.response?.data || error.message);
      alert("Error cancelling friend request: " + (error.response?.data?.message || error.message));
    }
  };

  if (loading) {
    return (
      <div className="friends-page">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="friends-page">
      <Header activeTab={activeTab} setActiveTab={setActiveTab} />

      <div className="friends-section">
        <div className="user-profile">
          <div className="profile-avatar">
            <span style={{ backgroundColor: "#4B6BA1" }}>{currentUser?.username?.substring(0, 2).toUpperCase()}</span>
            <div className="status-indicator active"></div>
          </div>
          <p>{currentUser?.username}</p>
          <p className="status-text">Online</p>          
        </div>

        <div className="friends-content">
          <div className="content-tabs">
            <div className="tabs-row">
              <button
                className={`tab ${activeTab === "friends" ? "active" : ""}`}
                onClick={() => setActiveTab("friends")}
              >
                Friends <span className="count">{friends.length}</span>
              </button>

              <button
                className={`tab ${activeTab === "groups" ? "active" : ""}`}
                onClick={() => setActiveTab("groups")}
              >
                Groups <span className="count">{groups.length}</span>
              </button>

              <button
                className={`tab ${activeTab === "addFriends" ? "active" : ""}`}
                onClick={() => setActiveTab("addFriends")}
              >
                Add Friends
              </button>

              <button
                className={`tab ${activeTab === "friendRequests" ? "active" : ""}`}
                onClick={() => setActiveTab("friendRequests")}
              >
                Friend Requests <span className="count">{friendRequests.length}</span>
              </button>

              <button
                className={`tab ${activeTab === "sentRequests" ? "active" : ""}`}
                onClick={() => setActiveTab("sentRequests")}
              >
                Sent Requests <span className="count">{sentRequests.length}</span>
              </button>
            </div>

            {activeTab === "friends" && (
              <div className="friends-list">
                {friends.length === 0 ? (
                  <p style={{ textAlign: "center", color: "#999" }}>No friends yet</p>
                ) : (
                  friends.map((friend) => (
                    <div key={friend._id} className="friend-card">
                      <div className="friend-avatar">
                        <span style={{ backgroundColor: "#4B6BA1" }}>
                          {friend.username?.substring(0, 2).toUpperCase()}
                        </span>
                        {onlineUsers.includes(friend._id) && (
                          <div className="status-indicator active" title="Online"></div>
                        )}
                      </div>
                      <h3>{friend.username}</h3>
                      <p className="status">Active now</p>
                      <button className="btn btn-remove" onClick={() => handleDeleteFriend(friend._id)}>
                        Remove
                      </button>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === "groups" && (
              <div className="groups-list">
                {groups.length === 0 ? (
                  <p style={{ textAlign: "center", color: "#999" }}>No groups yet</p>
                ) : (
                  groups.map((group) => (
                    <div key={group._id} className="group-card">
                      <div className="group-avatar">
                        <span style={{ backgroundColor: "#FF9800" }}>{group.name?.substring(0, 2).toUpperCase()}</span>
                      </div>
                      <h3>{group.name}</h3>
                      <p className="members">{group.members?.length || 0} members</p>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === "addFriends" && (
              <div className="add-friends-section">
                <input
                  type="text"
                  placeholder="Search by username..."
                  className="search-input"
                  value={searchQuery}
                  onChange={(e) => handleSearchUsers(e.target.value)}
                />
                <div className="suggested-friends">
                  {searchResults.length === 0 ? (
                    <p style={{ color: "#999" }}>{searchQuery ? "No users found" : "Search to find users"}</p>
                  ) : (
                    searchResults.map((user) => (
                      <div key={user._id} className="suggested-card">
                        <div className="avatar" style={{ backgroundColor: "#4B6BA1" }}>
                          {user.username?.substring(0, 2).toUpperCase()}
                        </div>
                        <div className="info">
                          <h3>{user.username}</h3>
                        </div>
                        <button className="btn-add" onClick={() => handleSendFriendRequest(user._id)}>
                          Add
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {activeTab === "friendRequests" && (
              <div className="friend-requests-list">
                {friendRequests.length === 0 ? (
                  <p style={{ textAlign: "center", color: "#999" }}>No friend requests</p>
                ) : (
                  friendRequests.map((user) => (
                    <div key={user._id} className="friend-request-card">
                      <div className="friend-avatar">
                        <span style={{ backgroundColor: "#4B6BA1" }}>
                          {user.username?.substring(0, 2).toUpperCase()}
                        </span>
                      </div>
                      <div className="friend-info">
                        <h3>{user.username}</h3>
                        <p style={{ fontSize: "0.85em", color: "#999" }}>Sent you a friend request</p>
                      </div>
                      <div className="friend-actions">
                        <button className="btn btn-accept" onClick={() => handleAcceptFriend(user._id)}>
                          Accept
                        </button>
                        <button className="btn btn-refuse" onClick={() => handleRefuseFriend(user._id)}>
                          Refuse
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === "sentRequests" && (
              <div className="sent-requests-list">
                {sentRequests.length === 0 ? (
                  <p style={{ textAlign: "center", color: "#999" }}>No sent requests</p>
                ) : (
                  sentRequests.map((user) => (
                    <div key={user._id} className="sent-request-card">
                      <div className="friend-avatar">
                        <span style={{ backgroundColor: "#4B6BA1" }}>
                          {user.username?.substring(0, 2).toUpperCase()}
                        </span>
                      </div>
                      <div className="friend-info">
                        <h3>{user.username}</h3>
                        <p style={{ fontSize: "0.85em", color: "#999" }}>Waiting for their response</p>
                      </div>
                      <div className="friend-actions">
                        <button className="btn btn-cancel" onClick={() => handleCancelRequest(user._id)}>
                          Cancel
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default FriendsPage;
