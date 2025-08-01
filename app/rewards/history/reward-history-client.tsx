"use client"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { getRewardById } from "@/lib/database"
import { formatDistanceToNow, subDays, isWithinInterval, parseISO, format } from "date-fns"
import { History, Gift, ArrowUpCircle, ArrowDownCircle, Calendar, ChevronDown, Trophy } from "lucide-react"
import { useState, useEffect } from "react"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { Calendar as CalendarComponent } from "@/components/ui/calendar"

type TimeRange = 'all' | 'yesterday' | 'last5' | 'last10' | 'last15' | 'custom-range'

export default function RewardHistoryClient({ user, transactions, claimedRewards }: { 
  user: any, 
  transactions: any[],
  claimedRewards: any[]
}) {
  const [timeRange, setTimeRange] = useState<TimeRange>('all')
  const [startDate, setStartDate] = useState<Date | undefined>(undefined)
  const [endDate, setEndDate] = useState<Date | undefined>(undefined)
  const [isDateRangeOpen, setIsDateRangeOpen] = useState(false)
  const [isStartDateOpen, setIsStartDateOpen] = useState(false)
  const [isEndDateOpen, setIsEndDateOpen] = useState(false)
  
  // Reset date states when time range changes to non-custom values
  useEffect(() => {
    if (timeRange !== 'custom-range') {
      setStartDate(undefined)
      setEndDate(undefined)
    }
  }, [timeRange])

  const filterByDate = (itemDate: string) => {
    const itemDateObj = parseISO(itemDate)
    const now = new Date()
    
    switch (timeRange) {
      case 'yesterday':
        const yesterday = subDays(now, 1)
        return isWithinInterval(itemDateObj, { start: yesterday, end: now })
      case 'last5':
        return isWithinInterval(itemDateObj, { start: subDays(now, 5), end: now })
      case 'last10':
        return isWithinInterval(itemDateObj, { start: subDays(now, 10), end: now })
      case 'last15':
        return isWithinInterval(itemDateObj, { start: subDays(now, 15), end: now })
      case 'custom-range':
        if (!startDate || !endDate) return false
        const rangeStart = new Date(startDate)
        rangeStart.setHours(0, 0, 0, 0)
        const rangeEnd = new Date(endDate)
        rangeEnd.setHours(23, 59, 59, 999)
        return isWithinInterval(itemDateObj, { start: rangeStart, end: rangeEnd })
      default:
        return true
    }
  }

  // Calculate points summary
  const totalEarned = transactions
    .filter(tx => tx.type === 'earn')
    .reduce((sum, tx) => sum + tx.points, 0);
    
  const totalRedeemed = claimedRewards
    .reduce((sum, reward) => {
      const rewardDetails = getRewardById(reward.reward_id);
      return sum + (rewardDetails?.points_required || 0);
    }, 0);
    
  const availablePoints = totalEarned - totalRedeemed;
  
  // Filter transactions and rewards based on selected time range
  const filteredTransactions = transactions.filter(tx => filterByDate(tx.created_at))
  const filteredRewards = claimedRewards.filter(reward => filterByDate(reward.claimed_at))
  
  return (
    <div className="container py-8">
      
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
        <div className="text-center md:text-left mb-4 md:mb-0">
          <h1 className="text-3xl font-bold tracking-tight">Reward History</h1>
          <p className="mt-2 text-muted-foreground">
            Track your points and rewards
          </p>
        </div>
        
        <div className="flex items-center justify-center space-x-2">
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  "w-[200px] justify-between text-left font-normal",
                  !timeRange && "text-muted-foreground"
                )}
              >
                {timeRange === 'all' && 'All Time'}
                {timeRange === 'yesterday' && 'Yesterday'}
                {timeRange === 'last5' && 'Last 5 Days'}
                {timeRange === 'last10' && 'Last 10 Days'}
                {timeRange === 'last15' && 'Last 15 Days'}
                {timeRange === 'custom-range' && (startDate && endDate ? 
                  `${format(startDate, 'MMM d')} - ${format(endDate, 'MMM d, yyyy')}` : 
                  'Custom Date Range')}
                <ChevronDown className="ml-2 h-4 w-4 opacity-50" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="end">
              <div className="grid gap-1 p-2">
                <Button 
                  variant="ghost" 
                  onClick={() => setTimeRange('all')}
                  className={`justify-start ${timeRange === 'all' ? 'bg-accent' : ''}`}
                >
                  All Time
                </Button>
                <Button 
                  variant="ghost" 
                  onClick={() => setTimeRange('yesterday')}
                  className={`justify-start ${timeRange === 'yesterday' ? 'bg-accent' : ''}`}
                >
                  Yesterday
                </Button>
                <Button 
                  variant="ghost" 
                  onClick={() => setTimeRange('last5')}
                  className={`justify-start ${timeRange === 'last5' ? 'bg-accent' : ''}`}
                >
                  Last 5 Days
                </Button>
                <Button 
                  variant="ghost" 
                  onClick={() => setTimeRange('last10')}
                  className={`justify-start ${timeRange === 'last10' ? 'bg-accent' : ''}`}
                >
                  Last 10 Days
                </Button>
                <Button 
                  variant="ghost" 
                  onClick={() => setTimeRange('last15')}
                  className={`justify-start ${timeRange === 'last15' ? 'bg-accent' : ''}`}
                >
                  Last 15 Days
                </Button>
                <Button 
                  variant="ghost" 
                  onClick={() => setTimeRange('custom-range')}
                  className={`justify-start ${timeRange === 'custom-range' ? 'bg-accent' : ''}`}
                >
                  <Calendar className="mr-2 h-4 w-4" />
                  Custom Date Range
                </Button>
                {timeRange === 'custom-range' && (
                  <div className="p-4 border-t">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div>
                        <label className="text-sm font-medium mb-2 block">From</label>
                        <Popover open={isStartDateOpen} onOpenChange={setIsStartDateOpen}>
                          <PopoverTrigger asChild>
                            <Button
                              variant="outline"
                              className="w-full justify-start text-left font-normal"
                            >
                              <Calendar className="mr-2 h-4 w-4" />
                              {startDate ? format(startDate, 'PPP') : 'Select start date'}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0">
                            <CalendarComponent
                              mode="single"
                              selected={startDate}
                              onSelect={(date) => {
                                setStartDate(date)
                                // Reset end date if it's before the new start date
                                if (date && endDate && date > endDate) {
                                  setEndDate(undefined)
                                }
                              }}
                              initialFocus
                            />
                          </PopoverContent>
                        </Popover>
                      </div>
                      <div>
                        <label className="text-sm font-medium mb-2 block">To</label>
                        <Popover open={isEndDateOpen} onOpenChange={setIsEndDateOpen}>
                          <PopoverTrigger asChild>
                            <Button
                              variant="outline"
                              className="w-full justify-start text-left font-normal"
                              disabled={!startDate}
                            >
                              <Calendar className="mr-2 h-4 w-4" />
                              {endDate ? format(endDate, 'PPP') : 'Select end date'}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0">
                            <CalendarComponent
                              mode="single"
                              selected={endDate}
                              onSelect={(date) => {
                                setEndDate(date)
                                setIsEndDateOpen(false)
                              }}
                              initialFocus
                              disabled={(date) => {
                                if (!startDate) return true
                                const start = new Date(startDate)
                                start.setHours(0, 0, 0, 0)
                                const currentDate = new Date()
                                currentDate.setHours(23, 59, 59, 999)
                                return date < start || date > currentDate
                              }}
                            />
                          </PopoverContent>
                        </Popover>
                      </div>
                    </div>
                    <div className="flex justify-between">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => {
                          setStartDate(undefined);
                          setEndDate(undefined);
                          setTimeRange('all');
                        }}
                      >
                        Clear
                      </Button>
                      <div className="flex space-x-2">
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => setTimeRange('all')}
                        >
                          Cancel
                        </Button>
                        <Button 
                          variant="default" 
                          size="sm"
                          onClick={() => {
                            if (startDate && endDate) {
                              setIsDateRangeOpen(false);
                            }
                          }}
                          disabled={!startDate || !endDate}
                        >
                          Apply
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </PopoverContent>
          </Popover>
        </div>
      </div>
      
      {/* Points Summary Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        {/* Total Points Card */}
        <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-lg p-6 text-white shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-purple-100">Total Earned</p>
              <p className="text-2xl font-bold">{totalEarned} <span className="text-sm font-normal">pts</span></p>
            </div>
            <div className="bg-white/20 p-3 rounded-full">
              <Trophy className="h-6 w-6" />
            </div>
          </div>
        </div>
        
        {/* Available Points Card */}
        <div className="bg-gradient-to-r from-green-600 to-emerald-600 rounded-lg p-6 text-white shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-green-100">Available</p>
              <p className="text-2xl font-bold">{Math.max(0, availablePoints)} <span className="text-sm font-normal">pts</span></p>
            </div>
            <div className="bg-white/20 p-3 rounded-full">
              <Gift className="h-6 w-6" />
            </div>
          </div>
        </div>
        
        {/* Redeemed Points Card */}
        <div className="bg-gradient-to-r from-amber-600 to-orange-600 rounded-lg p-6 text-white shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-amber-100">Redeemed</p>
              <p className="text-2xl font-bold">{totalRedeemed} <span className="text-sm font-normal">pts</span></p>
            </div>
            <div className="bg-white/20 p-3 rounded-full">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6">
                <path d="M12 2v4m0 12v4M4.93 4.93l2.83 2.83m8.48 8.48 2.83 2.83M2 12h4m12 0h4M4.93 19.07l2.83-2.83m8.48-8.48 2.83-2.83"></path>
              </svg>
            </div>
          </div>
        </div>
      </div>

      <Tabs defaultValue="transactions" className="w-full">
        <TabsList className="grid w-full max-w-md grid-cols-2 mx-auto">
          <TabsTrigger value="transactions">
            <History className="mr-2 h-4 w-4" />
            Transactions
          </TabsTrigger>
          <TabsTrigger value="rewards">
            <Gift className="mr-2 h-4 w-4" />
            Claimed Rewards
          </TabsTrigger>
        </TabsList>

        <TabsContent value="transactions" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Point History</CardTitle>
            </CardHeader>
            <CardContent>
              {transactions.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No transactions yet
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredTransactions.map((tx) => (
                    <div 
                      key={tx.id} 
                      className="flex items-center justify-between p-4 rounded-lg border"
                    >
                      <div className="flex items-center space-x-4">
                        {tx.type === 'earn' ? (
                          <ArrowUpCircle className="h-6 w-6 text-green-500" />
                        ) : (
                          <ArrowDownCircle className="h-6 w-6 text-amber-500" />
                        )}
                        <div>
                          <p className="font-medium">{tx.description}</p>
                          <p className="text-sm text-muted-foreground">
                            {formatDistanceToNow(new Date(tx.created_at), { addSuffix: true })}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className={`font-semibold ${tx.type === 'earn' ? 'text-green-500' : 'text-amber-500'}`}>
                          {tx.type === 'earn' ? '+' : '-'}{Math.abs(tx.points)} pts
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="rewards" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Claimed Rewards</CardTitle>
            </CardHeader>
            <CardContent>
              {claimedRewards.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No rewards claimed yet
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredRewards.map((reward) => {
                    const rewardDetails = getRewardById(reward.reward_id)
                    if (!rewardDetails) return null
                    
                    return (
                      <div 
                        key={reward.id}
                        className="flex items-start justify-between p-4 rounded-lg border"
                      >
                        <div className="flex space-x-4">
                          <div className="h-16 w-16 rounded-md bg-muted overflow-hidden">
                            {rewardDetails.image_url && (
                              <img 
                                src={rewardDetails.image_url} 
                                alt={rewardDetails.name}
                                className="h-full w-full object-cover"
                              />
                            )}
                          </div>
                          <div>
                            <h3 className="font-medium">{rewardDetails.name}</h3>
                            <p className="text-sm text-muted-foreground">
                              Claimed {formatDistanceToNow(new Date(reward.claimed_at), { addSuffix: true })}
                            </p>
                            <div className="mt-1">
                              <Badge variant={reward.status === 'delivered' ? 'default' : 'secondary'}>
                                {reward.status}
                              </Badge>
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-amber-500">
                            -{rewardDetails.points_required} pts
                          </p>
                          {reward.tracking_number && (
                            <p className="text-xs text-muted-foreground mt-1">
                              Tracking: {reward.tracking_number}
                            </p>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
