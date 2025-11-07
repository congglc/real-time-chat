"use client"

import { useNavigate, useLocation } from "react-router-dom"
import "./style.scss"

const Header = () => {
    const navigate = useNavigate()
    const location = useLocation()

    // Lấy route hiện tại để xác định tab đang active
    const activeTab = location.pathname.split("/")[1] || "notifications"

    return (
        <div className="header">
            <div className="header-left">
                <h1>ChatApp</h1>
            </div>

            <div className="header-center">
                {/* <button
                    className={`tab ${activeTab === "notifications" ? "active" : ""}`}
                    onClick={() => navigate("/notifications")}
                >
                    Notifications
                </button> */}
                <button
                    className={`tab ${activeTab === "friends" ? "active" : ""}`}
                    onClick={() => navigate("/friends")}
                >
                    Friends
                </button>
                <button
                    className={`tab ${activeTab === "conversations" ? "active" : ""}`}
                    onClick={() => navigate("/conversations")}
                >
                    Conversations
                </button>
            </div>

            <div className="header-right">
                <button className="icon-btn">⚙️</button>
                <div
                    className="avatar-badge"
                    onClick={() => navigate("/profile")}
                    style={{ cursor: "pointer" }}
                >
                    <span style={{ backgroundColor: "#4B6BA1" }}>ME</span>
                    <div className="badge">1</div>
                </div>
            </div>
        </div>
    )
}

export default Header
