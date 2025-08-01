"use client"

import { useState, useEffect } from "react"
import { getAllUsers } from "@/lib/database"
import { UserCard } from "@/components/user-card"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Trophy, Medal, Award, Crown, Filter, TrendingUp, Users, Target, X, ChevronDown, LayoutGrid, List } from "lucide-react"
import Link from "next/link"

interface FilterOption {
  value: string;
  label: string;
  options?: Array<{ value: string; label: string }> | string[];
  isRange?: boolean;
}

const filterOptions: FilterOption[] = [
  {
    value: 'category',
    label: 'Category',
    options: [
      { value: 'all', label: 'All Categories' },
      { value: 'beach-body', label: 'Beach Body' },
      { value: 'bikini-model', label: 'Bikini Model' },
      { value: 'athletes-body', label: 'Athletes Body' },
      { value: 'amateur-bodybuilder', label: 'Amateur Body Builder' },
      { value: 'professional-bodybuilder', label: 'Professional Body Builder' },
      { value: 'fitness-model', label: 'Fitness Model / Competitor' },
    ],
  },
  {
    value: 'gender',
    label: 'Gender',
    options: [
      { value: 'male', label: 'Male' },
      { value: 'female', label: 'Female' },
      { value: 'other', label: 'Other' },
    ],
  },
  {
    value: 'country',
    label: 'Country',
    options: [
      'United States',
      'Canada',
      'United Kingdom',
      'Australia',
      'Germany',
      'France',
      'Italy',
      'Spain',
      'Brazil',
      'Mexico',
      'India',
      'Japan',
    ],
  },
  {
    value: 'state',
    label: 'State',
    options: [
      'California',
      'Texas',
      'Florida',
      'New York',
      'Illinois',
      'Pennsylvania',
      'Ohio',
      'Georgia',
      'North Carolina',
      'Michigan',
      'New Jersey',
      'Virginia',
    ],
  },
  {
    value: 'city',
    label: 'City',
    options: [
      'Los Angeles',
      'New York City',
      'Chicago',
      'Houston',
      'Phoenix',
      'Philadelphia',
      'San Antonio',
      'San Diego',
      'Dallas',
      'San Jose',
      'Austin',
      'Jacksonville',
    ],
  },
  {
    value: 'age',
    label: 'Age Range',
    isRange: true,
  },
]

const categoryOptions = [
  { value: "all", label: "All Categories" },
  { value: "beach-body", label: "Beach Body" },
  { value: "bikini-model", label: "Bikini Model" },
  { value: "athletes-body", label: "Athletes Body" },
  { value: "amateur-bodybuilder", label: "Amateur Body Builder" },
  { value: "professional-bodybuilder", label: "Professional Body Builder" },
  { value: "fitness-model", label: "Fitness Model / Competitor" },
]

export default function LeaderboardPage() {
  const [users, setUsers] = useState<any[]>([])
  const [filteredUsers, setFilteredUsers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [activeFilters, setActiveFilters] = useState<{ [key: string]: string }>({})
  const [showFilterDropdown, setShowFilterDropdown] = useState(false)
  const [selectedFilter, setSelectedFilter] = useState<string>("")
  const [viewMode, setViewMode] = useState<'tile' | 'list'>('tile')

  const addFilter = (type: string, value: string) => {
    if (value === "all") {
      const newFilters = { ...activeFilters }
      delete newFilters[type]
      setActiveFilters(newFilters)
    } else {
      setActiveFilters((prev) => ({
        ...prev,
        [type]: value,
      }))
    }
    setShowFilterDropdown(false)
    setSelectedFilter("")
  }

  const removeFilter = (type: string) => {
    const newFilters = { ...activeFilters }
    delete newFilters[type]
    setActiveFilters(newFilters)
  }

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const allUsers = getAllUsers()
        // Sort by vote count in descending order
        const sortedUsers = allUsers.sort((a, b) => (b.vote_count || 0) - (a.vote_count || 0))
        setUsers(sortedUsers)
        
        // Parse URL query parameters
        const params = new URLSearchParams(window.location.search)
        const initialFilters: { [key: string]: string } = {}
        
        // Get all filter parameters from URL
        params.forEach((value, key) => {
          if (['category', 'gender', 'country', 'state', 'city', 'age'].includes(key)) {
            initialFilters[key] = value
          }
        })
        
        // Apply initial filters if any
        if (Object.keys(initialFilters).length > 0) {
          setActiveFilters(initialFilters)
          // Filter will be applied in the second useEffect
        } else {
          setFilteredUsers(sortedUsers)
        }
      } catch (error) {
        console.error("Error fetching users:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchUsers()
  }, [])

  useEffect(() => {
    let filtered = [...users]

    // Apply active filters
    Object.entries(activeFilters).forEach(([type, value]) => {
      if (type === "age") {
        const [min, max] = value.split("-").map(Number)
        filtered = filtered.filter((user) => {
          const age = user.age || 25
          return max ? age >= min && age <= max : age >= min
        })
      } else if (type === "category") {
        filtered = filtered.filter((user) => user.physique_category === value)
      } else if (value) {
        filtered = filtered.filter((user) => user[type] === value)
      }
    })

    setFilteredUsers(filtered)
  }, [users, activeFilters])

  if (loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500 mx-auto mb-4"></div>
          <p className="text-gray-300">Loading leaderboard...</p>
        </div>
      </div>
    )
  }

  const topThree = filteredUsers.slice(0, 3)
  const remainingUsers = filteredUsers.slice(3)

  const getRankIcon = (index: number) => {
    switch (index) {
      case 0:
        return <Crown className="w-6 h-6 text-yellow-400" />
      case 1:
        return <Medal className="w-6 h-6 text-gray-400" />
      case 2:
        return <Award className="w-6 h-6 text-amber-600" />
      default:
        return <Trophy className="w-5 h-5 text-purple-400" />
    }
  }

  const getRankBadge = (index: number) => {
    switch (index) {
      case 0:
        return "bg-gradient-to-r from-yellow-400 to-yellow-600 text-black"
      case 1:
        return "bg-gradient-to-r from-gray-300 to-gray-500 text-black"
      case 2:
        return "bg-gradient-to-r from-amber-600 to-amber-800 text-white"
      default:
        return "bg-gradient-to-r from-purple-500 to-purple-700 text-white"
    }
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        {/* Header and Filters in one line */}
        <div className="flex flex-col sm:flex-row justify-between items-center mb-4 gap-4">
          <div className="flex items-center">
            <Trophy className="w-6 h-6 text-yellow-400 mr-2" />
            <h1 className="text-2xl font-bold">Leaderboard</h1>
          </div>
          
          <div className="flex flex-wrap items-center gap-2">
            
            {/* Active Filters */}
            <div className="flex flex-wrap gap-2 mb-4 justify-center">
              {Object.entries(activeFilters).map(([key, value]) => (
                <div 
                  key={`${key}-${value}`}
                  className="flex items-center bg-gray-700 text-white text-sm rounded-full px-3 py-1"
                >
                  <span className="font-medium">
                    {key.charAt(0).toUpperCase() + key.slice(1)}: {value}
                  </span>
                  <button 
                    onClick={() => removeFilter(key)}
                    className="ml-2 text-gray-300 hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
              
              {/* Add Filter Dropdown */}
              <div className="relative">
                <button
                  onClick={() => setShowFilterDropdown(!showFilterDropdown)}
                  className="flex items-center px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-md transition-colors"
                >
                  Add Filter
                  <ChevronDown className="ml-2 h-4 w-4" />
                </button>

                {showFilterDropdown && (
                  <div className="absolute z-10 mt-1 w-48 bg-gray-800 rounded-md shadow-lg">
                    {filterOptions
                      .filter((option) => !activeFilters[option.value])
                      .map((option) => (
                        <button
                          key={option.value}
                          onClick={() => {
                            setSelectedFilter(option.value)
                            setShowFilterDropdown(false)
                          }}
                          className="block w-full text-left px-4 py-2 text-sm text-white hover:bg-gray-700"
                        >
                          {option.label}
                        </button>
                      ))}
                  </div>
                )}

                {selectedFilter && (
                  <div className="absolute z-20 mt-1 w-48 bg-gray-800 rounded-md shadow-lg">
                    <div className="p-2">
                      <div className="flex justify-between items-center mb-2">
                        <h3 className="text-white font-medium">
                          {filterOptions.find((f) => f.value === selectedFilter)?.label}
                        </h3>
                        <button 
                          onClick={() => setSelectedFilter("")} 
                          className="text-gray-400 hover:text-white"
                        >
                          &times;
                        </button>
                      </div>
                      {filterOptions.find((f) => f.value === selectedFilter)?.isRange ? (
                        <div className="space-y-2">
                          <input
                            type="number"
                            min="18"
                            max="100"
                            placeholder="Min age"
                            className="w-full bg-gray-700 text-white rounded-md px-3 py-2 text-sm"
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                const target = e.target as HTMLInputElement
                                const minAge = target.value
                                const maxAge = (target.nextElementSibling as HTMLInputElement)?.value || '100'
                                if (minAge) {
                                  addFilter('age', `${minAge}-${maxAge}`)
                                }
                              }
                            }}
                          />
                          <input
                            type="number"
                            min="18"
                            max="100"
                            placeholder="Max age (optional)"
                            className="w-full bg-gray-700 text-white rounded-md px-3 py-2 text-sm"
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                const target = e.target as HTMLInputElement
                                const maxAge = target.value
                                const minAge = (target.previousElementSibling as HTMLInputElement)?.value || '18'
                                if (minAge || maxAge) {
                                  addFilter('age', `${minAge}-${maxAge || '100'}`)
                                }
                              }
                            }}
                          />
                        </div>
                      ) : (
                        (filterOptions
                          .find((f) => f.value === selectedFilter)?.options || []).map((opt) => {
                            const value = typeof opt === 'string' ? opt : opt.value;
                            const label = typeof opt === 'string' ? opt : opt.label;
                            return (
                              <button
                                key={value}
                                onClick={() => addFilter(selectedFilter, value)}
                                className="block w-full text-left px-3 py-1.5 text-sm text-gray-200 hover:bg-gray-700 rounded"
                              >
                                {label}
                              </button>
                            );
                          })
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
            

          </div>
        </div>

        {/* View Toggle */}
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold">Rankings</h2>
          <div className="flex space-x-1 bg-gray-800 p-0.5 rounded-md">
            <button
              onClick={() => setViewMode('tile')}
              className={`p-2 rounded-md ${viewMode === 'tile' ? 'bg-purple-600 text-white' : 'text-gray-400 hover:bg-gray-700'}`}
              title="Tile View"
            >
              <LayoutGrid className="w-5 h-5" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-md ${viewMode === 'list' ? 'bg-purple-600 text-white' : 'text-gray-400 hover:bg-gray-700'}`}
              title="List View"
            >
              <List className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Top 3 Podium - Only shown in tile view */}
        {viewMode === 'tile' && topThree.length > 0 && (
          <div className="mb-4 sm:mb-8">
            <h2 className="text-lg font-semibold text-center mb-4">Top 3 Champions</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 max-w-4xl mx-auto">
              {topThree.map((user, index) => (
                <div key={user.id} className="relative">
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 z-10">
                    <Badge className={`px-3 py-1 text-sm font-bold ${getRankBadge(index)}`}>#{index + 1}</Badge>
                  </div>
                  <div className="relative">
                    <div className="absolute -top-2 -right-2 z-10">{getRankIcon(index)}</div>
                    <UserCard user={user} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* All Rankings */}
        {filteredUsers.length > 0 && (
          <div>
            {viewMode === 'tile' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredUsers.slice(3).map((user, index) => (
                  <Link 
                    key={user.id}
                    href={`/profile/${user.id}`}
                    className="relative group block"
                  >
                    <div className="absolute -top-3 -left-3 z-10 w-12 h-12 flex items-center justify-center rounded-full border-2 group-hover:border-purple-400/70 transition-all duration-300 bg-gradient-to-br from-purple-900/80 to-gray-900 border-purple-500/50">
                      <span className="text-xl font-extrabold bg-gradient-to-r from-purple-200 to-pink-200 bg-clip-text text-transparent">
                        {index + 4}
                      </span>
                    </div>
                    <UserCard user={user} />
                  </Link>
                ))}
              </div>
            ) : (
              <div className="bg-gray-900 rounded-xl overflow-hidden border border-gray-800 shadow-xl">
                {filteredUsers.map((user, index) => (
                  <Link 
                    key={user.id}
                    href={`/profile/${user.id}`}
                    className={`relative group flex items-center p-4 hover:bg-gradient-to-r from-purple-900/20 to-transparent transition-all duration-300 cursor-pointer ${index !== remainingUsers.length - 1 ? 'border-b border-gray-800/50' : ''}`}
                  >
                    {/* Rank Badge - Large and Prominent */}
                    <div className="flex-shrink-0 w-16 h-16 flex items-center justify-center relative">
                      <div className="absolute inset-0 bg-gradient-to-br from-purple-900/30 to-transparent rounded-full blur-sm group-hover:opacity-100 opacity-0 transition-opacity duration-300"></div>
                      <div className={`w-14 h-14 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                        index === 0 ? 'bg-gradient-to-br from-yellow-400/90 to-yellow-600/90 border-yellow-500/70' :
                        index === 1 ? 'bg-gradient-to-br from-gray-300/90 to-gray-500/90 border-gray-400/70' :
                        index === 2 ? 'bg-gradient-to-br from-amber-500/90 to-amber-700/90 border-amber-500/70' :
                        'bg-gradient-to-br from-purple-900/80 to-gray-900 border-purple-500/50 group-hover:border-purple-400/70'
                      }`}>
                        {index < 3 ? (
                          <span className="text-2xl">
                            {index === 0 ? '🥇' : index === 1 ? '🥈' : '🥉'}
                          </span>
                        ) : (
                          <span className="text-xl font-extrabold bg-gradient-to-r from-purple-200 to-pink-200 bg-clip-text text-transparent">
                            {index + 1}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* User Avatar with Hover Effect */}
                    <div className="flex-shrink-0 ml-2 relative group">
                      <div className="absolute -inset-1 bg-gradient-to-r from-purple-600 to-pink-500 rounded-full opacity-0 group-hover:opacity-70 blur transition-all duration-300 group-hover:duration-200"></div>
                      <div className="relative w-14 h-14 rounded-full overflow-hidden border-2 border-purple-500/30 group-hover:border-purple-400/70 transition-all duration-300">
                        <img 
                          src={user.profile_image || "/placeholder-user.jpg"} 
                          alt={user.username}
                          className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-300"
                        />
                      </div>
                    </div>

                    {/* User Info */}
                    <div className="flex-1 min-w-0 ml-4">
                      <div className="flex items-center space-x-2">
                        <h3 className="text-lg font-bold text-white group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-purple-300 group-hover:to-pink-300 transition-all duration-300">
                          {user.username}
                        </h3>
                        {user.country && (
                          <span className="text-xs px-2 py-0.5 bg-gray-800/50 text-purple-300 rounded-full border border-purple-500/30">
                            {user.country}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center mt-1">
                        <span className="text-sm font-medium bg-gradient-to-r from-purple-200 to-pink-200 bg-clip-text text-transparent">
                          {user.physique_category || 'Fitness Enthusiast'}
                        </span>
                      </div>
                    </div>

                    {/* Votes with Animated Bar */}
                    <div className="flex-shrink-0 ml-4 text-right">
                      <div className="relative">
                        <div className="text-2xl font-extrabold bg-gradient-to-r from-purple-300 to-pink-300 bg-clip-text text-transparent">
                          {user.vote_count || 0}
                        </div>
                        <div className="text-xs text-purple-300/70 font-medium">VOTES</div>
                        <div className="mt-1 h-1.5 bg-gray-800 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full"
                            style={{ width: `${Math.min(100, ((user.vote_count || 0) / 1000) * 100)}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>

                    {/* Hover Arrow */}
                    <div className="ml-4 opacity-0 group-hover:opacity-100 translate-x-2 group-hover:translate-x-0 transition-all duration-300">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-purple-400">
                        <path d="M5 12H19M19 12L12 5M19 12L12 19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}

        {filteredUsers.length === 0 && (
          <div className="text-center py-12">
            <Trophy className="w-16 h-16 mx-auto text-gray-600 mb-4" />
            <h3 className="text-xl font-semibold text-gray-400 mb-2">No Athletes Found</h3>
            <p className="text-gray-500">No athletes found in the selected category.</p>
          </div>
        )}
      </div>
    </div>
  )
}
