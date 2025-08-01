"use client"

import { useState, useEffect } from "react"
import { Gift, ChevronDown, History, HelpCircle } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export function RewardPoints() {
  const [points, setPoints] = useState<number>(0)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // In a real app, this would be an API call to get the user's points
    const fetchPoints = async () => {
      try {
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 500))
        // For demo purposes, we'll use a random number between 100-1000
        const demoPoints = Math.floor(Math.random() * 900) + 100
        setPoints(demoPoints)
      } catch (error) {
        console.error("Failed to fetch reward points:", error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchPoints()
  }, [])

  if (isLoading) {
    return (
      <div className="flex items-center px-3 py-2 rounded-md bg-gray-100 dark:bg-gray-800">
        <div className="h-4 w-16 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
      </div>
    )
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="flex items-center gap-2">
          <Gift className="h-5 w-5 text-yellow-500" />
          <span className="font-medium">{points.toLocaleString()}</span>
          <ChevronDown className="h-4 w-4 opacity-50" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <div className="px-3 py-2">
          <p className="text-sm text-muted-foreground">Available Points</p>
          <p className="text-2xl font-bold">{points.toLocaleString()}</p>
        </div>
        
        <Link href="/rewards" passHref legacyBehavior>
          <DropdownMenuItem asChild className="cursor-pointer">
            <div className="w-full flex items-center px-2 py-1.5">
              <Gift className="mr-2 h-4 w-4" />
              <span>Rewards Store</span>
            </div>
          </DropdownMenuItem>
        </Link>
        
        <Link href="/rewards/history" passHref legacyBehavior>
          <DropdownMenuItem asChild className="cursor-pointer">
            <div className="w-full flex items-center px-2 py-1.5">
              <History className="mr-2 h-4 w-4" />
              <span>Reward History</span>
            </div>
          </DropdownMenuItem>
        </Link>
        
        <Link href="/rewards/faq" passHref legacyBehavior>
          <DropdownMenuItem asChild className="cursor-pointer">
            <div className="w-full flex items-center px-2 py-1.5">
              <HelpCircle className="mr-2 h-4 w-4" />
              <span>How to Earn Points</span>
            </div>
          </DropdownMenuItem>
        </Link>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
