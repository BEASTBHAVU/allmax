import { Metadata } from "next"
import { getCurrentUser } from "@/lib/auth"
import { getUserRewards, getUserTransactionHistory } from "@/lib/database"
import RewardHistoryClient from "./reward-history-client"

export const metadata: Metadata = {
  title: "Reward History",
  description: "View your reward point history and claimed rewards",
}

export default async function RewardHistoryPage() {
  const user = await getCurrentUser()
  
  if (!user) {
    return (
      <div className="container py-8 text-center">
        <h1 className="text-2xl font-bold">Please sign in to view your reward history</h1>
      </div>
    )
  }

  const transactions = getUserTransactionHistory(user.id)
  const claimedRewards = getUserRewards(user.id)
  
  return <RewardHistoryClient user={user} transactions={transactions} claimedRewards={claimedRewards} />
}
