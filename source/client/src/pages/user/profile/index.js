"use client";

import { useState, useEffect } from "react";
import Header from "../header";
import "./style.scss";
import * as apiService from "../../../services/api.service";
import { useAuthStore } from "services/useAuthStore";

const ProfilePage = () => {
  const [activeTab, setActiveTab] = useState("profile");
  const [userInfo, setUserInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const { logout, authUser } = useAuthStore();

  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        // console.log("[v0] Fetching user profile from API");
        // const res = await apiService.userAPI.getProfile();
        // console.log("[v0] User profile fetched:", res.data.result);

        const user = authUser;
        setUserInfo({
          name: user.username || "Unknown",
          username: user.username,
          email: user.email || "No email",
          avatar: user.username?.substring(0, 2).toUpperCase() || "NA",
          avatarBg: "#4B6BA1",
          status: "Available",
          lastLogin: new Date(user.lastLogin).toLocaleString() || "Unknown",
          memberSince: new Date(user.createdAt).toLocaleDateString() || "Unknown",
          userId: user._id,
        });

        setLoading(false);
      } catch (error) {
        console.error("[v0] Error fetching profile:", error);
        setLoading(false);
      }
    };

    fetchUserProfile();
  }, [authUser]);

  if (loading) {
    return (
      <div className="profile-page">
        <Header activeTab={activeTab} setActiveTab={setActiveTab} />
        <div className="profile-container">
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  if (!userInfo) {
    return (
      <div className="profile-page">
        <Header activeTab={activeTab} setActiveTab={setActiveTab} />
        <div className="profile-container">
          <p>Error loading profile</p>
        </div>
      </div>
    );
  }

  const handleLogout = () => {
    // console.log("[v0] Logging out user")
    // localStorage.removeItem("token")
    // localStorage.removeItem("user")
    logout();
  };

  return (
    <div className="profile-page">
      <Header activeTab={activeTab} setActiveTab={setActiveTab} />
      <div className="profile-container">
        <div className="profile-header">
          <div className="header-background"></div>
          <div className="profile-avatar-section">
            <div className="profile-avatar">
              <span style={{ backgroundColor: userInfo.avatarBg }}>{userInfo.avatar}</span>
              <button className="avatar-edit">📷</button>
            </div>
            <h1>{userInfo.name}</h1>
            <p className="email">{userInfo.email}</p>
            <p className="status-badge">
              <span className="status-dot"></span>
              {userInfo.status}
            </p>
          </div>
        </div>

        <div className="profile-content">
          <div className="account-section">
            <h2>Account Information</h2>
            <div className="info-grid">
              <div className="info-item">
                <label>Email</label>
                <p>{userInfo.email}</p>
              </div>
              <div className="info-item">
                <label>Last Login</label>
                <p>{userInfo.lastLogin}</p>
              </div>
              <div className="info-item">
                <label>Member Since</label>
                <p>{userInfo.memberSince}</p>
              </div>
            </div>
          </div>

          <div className="profile-actions">
            <button className="btn btn-primary">Edit Profile</button>
            <button className="btn-icon">⚙️</button>
          </div>

          <button className="btn btn-logout" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
