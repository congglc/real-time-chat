import type { Request, Response } from "express"

// Kept for reference but no longer used
export const usersSocket = async (req: Request, res: Response) => {
  const myUser = req.user

  console.warn("[DEPRECATED] usersSocket - use main socket.ts instead")
}