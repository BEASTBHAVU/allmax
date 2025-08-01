"use server"

import { addVote, hasUserVoted } from "@/lib/database"
import { revalidatePath } from "next/cache"
import { cookies } from "next/headers"

export async function voteForUser(votedForId: number) {
  const cookieStore = await cookies()
  const userId = cookieStore.get("user_id")?.value

  if (!userId) {
    return { success: false, error: "Not authenticated" }
  }

  const voterId = Number.parseInt(userId)

  if (voterId === votedForId) {
    return { success: false, error: "Cannot vote for yourself" }
  }

  if (hasUserVoted(voterId, votedForId)) {
    return { success: false, error: "Already voted for this user" }
  }

  const result = addVote(voterId, votedForId)

  if (result) {
    revalidatePath("/")
    revalidatePath(`/profile/${votedForId}`)
    revalidatePath("/leaderboard")
    return { success: true }
  }

  return { success: false, error: "Failed to vote" }
}

export async function loginUser(username: string) {
  try {
    const cookieStore = await cookies()

    // For demo purposes, we'll allow login with any username
    // In a real app, you'd validate credentials against a database
    if (!username || username.trim().length === 0) {
      return { success: false, error: "Username is required" }
    }

    // Set the user_id cookie (using a fixed ID for demo)
    cookieStore.set({
      name: "user_id",
      value: "1",
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // 1 week
    })

    // Also set a username cookie for display purposes
    cookieStore.set({
      name: "username",
      value: username,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // 1 week
    })

    return { success: true }
  } catch (error) {
    console.error("Login error:", error)
    return { success: false, error: "Login failed. Please try again." }
  }
}
