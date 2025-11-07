import type { Request, Response } from "express"

// Kept for reference but no longer used
export const messageSocket = async (req: Request, res: Response) => {
  const myUser = req.user
  const roomChatId = req.params.roomChatId

  console.warn("[DEPRECATED] messageSocket - use main socket.ts instead")
}