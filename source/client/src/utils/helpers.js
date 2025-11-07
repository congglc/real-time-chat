// Helper function to generate consistent background color for avatars based on input string
export const generateAvatarColor = (str) => {
  if (!str) return "#6366f1"

  let hash = 0
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash)
  }

  const colors = [
    "#6366f1", // Indigo
    "#ec4899", // Pink
    "#f59e0b", // Amber
    "#10b981", // Emerald
    "#3b82f6", // Blue
    "#8b5cf6", // Violet
    "#06b6d4", // Cyan
    "#ef4444", // Red
    "#14b8a6", // Teal
    "#f97316", // Orange
  ]

  return colors[Math.abs(hash) % colors.length]
}

// Helper function to format timestamps into readable time strings
export const formatTime = (timestamp) => {
  if (!timestamp) return ""

  const date = new Date(timestamp)
  const now = new Date()
  const diffMs = now - date
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)

  // Less than 1 minute ago
  if (diffMins < 1) return "now"

  // Less than 1 hour ago
  if (diffHours < 1) return `${diffMins}m ago`

  // Less than 1 day ago
  if (diffDays < 1) return `${diffHours}h ago`

  // Less than 7 days ago
  if (diffDays < 7) return `${diffDays}d ago`

  // Format as date if older than 7 days
  return date.toLocaleDateString("vi-VN", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

// Helper function to truncate long strings with ellipsis
export const truncateString = (str, length = 50) => {
  if (!str) return ""
  return str.length > length ? str.substring(0, length) + "..." : str
}