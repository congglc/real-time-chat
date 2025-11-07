"use client"

import { useState } from "react"
import { useNavigate } from "react-router-dom"
import "./style.scss"
import { userAPI, roomChatAPI } from "../../../../services/api.service"
import { getSocket } from "../../../../services/socket.service"

export default function CreateGroupChat() {
  const [groupName, setGroupName] = useState("")
  const [searchTerm, setSearchTerm] = useState("")
  const [addedFriends, setAddedFriends] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [friends, setFriends] = useState([])
  const [searchingFriends, setSearchingFriends] = useState(false)
  const navigate = useNavigate()

  const handleSearch = async (term) => {
    setSearchTerm(term)
    if (term.trim() === "") {
      setFriends([])
      return
    }

    setSearchingFriends(true)
    try {
      const response = await userAPI.searchUsers(term)
      console.log("[v0] Search users response:", response.data)

      // Filter out already added friends
      const filteredFriends = response.data.result.filter((friend) => !addedFriends.some((f) => f._id === friend._id))
      setFriends(filteredFriends)
    } catch (err) {
      console.error("[v0] Error searching friends:", err)
      setError("Failed to search friends")
    } finally {
      setSearchingFriends(false)
    }
  }

  const addFriend = (friend) => {
    setAddedFriends([...addedFriends, friend])
    setFriends(friends.filter((f) => f._id !== friend._id))
  }

  const removeFriend = (friend) => {
    setAddedFriends(addedFriends.filter((f) => f._id !== friend._id))
    if (searchTerm.trim() !== "") {
      setFriends([...friends, friend])
    }
  }

  const handleCreate = async () => {
    if (!groupName.trim()) {
      setError("Group name is required")
      return
    }
    if (addedFriends.length < 2) {
      setError("Please add at least 2 friends to create a group")
      return
    }

    setLoading(true)
    try {
      const usersId = addedFriends.map((friend) => friend._id)
      console.log("[v0] Creating group with data:", { title: groupName, usersId })

      const response = await roomChatAPI.createRoom(groupName, usersId)

      console.log("[v0] Group created successfully:", response.data)
      setError("")

      // Emit socket event to notify group members
      const socket = getSocket()
      if (socket) {
        socket.emit("group_created", {
          room: response.data.result,
          creator: JSON.parse(localStorage.getItem("user")),
        })
      }

      navigate("/conversations")
    } catch (err) {
      console.error("[v0] Error creating group:", err)
      setError(err.response?.data?.message || "Failed to create group")
    } finally {
      setLoading(false)
    }
  }

  const handleBack = () => navigate("/conversations")

  const filteredFriends = friends

  return (
    <div className="page">
      <div className="card">
        <h2>New Group Chat</h2>

        {error && <div className="error-banner">{error}</div>}

        <div className="form-group">
          <label className="label">Group Name</label>
          <input
            className="input"
            type="text"
            value={groupName}
            onChange={(e) => setGroupName(e.target.value)}
            placeholder="Enter group name"
          />
        </div>

        <div className="form-group">
          <label className="label">Search Friends</label>
          <input
            className="input"
            type="text"
            value={searchTerm}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder="Search friends..."
          />

          {searchingFriends && <div className="loading-message">Searching...</div>}

          {searchTerm && filteredFriends.length > 0 && (
            <div className="side-panel">
              {filteredFriends.map((friend) => (
                <div key={friend._id} className="friend-item" onClick={() => addFriend(friend)}>
                  {friend.username}
                  <span className="btn btn-primary">Add</span>
                </div>
              ))}
            </div>
          )}

          {searchTerm && filteredFriends.length === 0 && !searchingFriends && (
            <div className="no-results">No friends found</div>
          )}
        </div>

        <div className="form-group">
          <label className="label">Added Friends ({addedFriends.length})</label>
          <div className="chips-row">
            {addedFriends.length === 0 && (
              <span className="muted">No friends added yet. Add at least 2 to create a group.</span>
            )}
            {addedFriends.map((friend) => (
              <div key={friend._id} className="chip">
                {friend.username}
                <span className="btn btn-secondary" onClick={() => removeFriend(friend)}>
                  X
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="search-row">
          <button className="btn btn-primary" onClick={handleCreate} disabled={loading || addedFriends.length < 2}>
            {loading ? "Creating..." : "Create"}
          </button>
          <button className="btn btn-secondary" onClick={handleBack} disabled={loading}>
            Back
          </button>
        </div>
      </div>
    </div>
  )
}