"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Trophy, X, ChevronDown, ChevronRight } from "lucide-react"

interface User {
  id: number
  name: string
  username: string
  avatar: string
  profile_image?: string
  country?: string
  state?: string
  city?: string
  age?: number
  gender?: string
  physique_category?: string
  vote_count?: number
  monthly_votes?: number
}

interface HomeLeaderboardProps {
  users: User[]
}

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
];

type FilterKey = 'category' | 'country' | 'state' | 'city' | 'age' | 'gender';

type Filters = {
  [key in FilterKey]?: string;
};

export default function HomeLeaderboard({ users: initialUsers }: HomeLeaderboardProps) {
  // Initialize with default filters that will be shown as active
  const [filters, setFilters] = useState<Filters>({})
  const [showFilterDropdown, setShowFilterDropdown] = useState(false)
  const [selectedFilter, setSelectedFilter] = useState<string>("")
  
  // Available filters that can be added (filter out already active ones)
  const availableFilters = filterOptions
    .filter(option => !filters[option.value as FilterKey])
    .map(option => ({
      key: option.value,
      label: option.label
    }))
  
  // Show top 15 users without filtering on the homepage
  const displayedUsers = initialUsers.slice(0, 15)
  
  // Active filters for display (exclude empty or 'all' values)
  const activeFilters = (Object.entries(filters) as [FilterKey, string][])
    .filter(([_, value]) => value && value !== 'all')
    .map(([key, value]) => ({
      key,
      label: key.charAt(0).toUpperCase() + key.slice(1),
      value: value.toString()
    }))

  // Add or update a filter
  const addFilter = (key: string, value: string) => {
    if (value === "all") {
      const newFilters = { ...filters }
      delete newFilters[key as FilterKey]
      setFilters(newFilters)
    } else {
      setFilters(prev => ({
        ...prev,
        [key]: value,
      }))
    }
    setSelectedFilter("")
    setShowFilterDropdown(false)
  }

  // Remove a filter
  const removeFilter = (key: string) => {
    const newFilters = { ...filters }
    delete newFilters[key as FilterKey]
    setFilters(newFilters)
  }

  const getRankBadge = (index: number) => {
    switch (index) {
      case 0: return "from-yellow-400 to-yellow-600 text-black"
      case 1: return "from-gray-300 to-gray-500 text-black"
      case 2: return "from-amber-600 to-amber-800 text-white"
      default: return "from-purple-500 to-purple-700 text-white"
    }
  }

  const buildQueryString = () => {
    const params = new URLSearchParams()
    
    // Include all active filters in the query string
    Object.entries(filters).forEach(([key, value]) => {
      if (value) {
        // Handle age range format
        if (key === 'age' && value.includes('-')) {
          params.append('age', value)
        } else if (value !== 'all') {
          params.append(key, value.toString())
        }
      }
    })
    
    return params.toString()
  }

  return (
    <div className="mb-16">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-6">
        <div className="flex items-center mb-4 md:mb-0">
          <Trophy className="w-8 h-8 text-yellow-400 mr-3" />
          <h2 className="text-2xl font-bold text-white">Leaderboard</h2>
        </div>
        
        <div className="flex items-center space-x-2">
          {/* Active Filters */}
          <div className="flex flex-wrap gap-2">
            {activeFilters.map((filter) => (
              <div 
                key={`${filter.key}-${filter.value}`}
                className="flex items-center bg-gray-700 text-white text-sm rounded-full px-3 py-1"
              >
                <span className="font-medium">{filter.label}: {filter.value}</span>
                <button 
                  onClick={() => removeFilter(filter.key)}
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
                className="flex items-center bg-gray-700 hover:bg-gray-600 text-white text-sm rounded-full px-3 py-1"
              >
                <span>Add Filter</span>
                <ChevronDown className="w-4 h-4 ml-1" />
              </button>
              
              {showFilterDropdown && (
                <div className="absolute z-10 mt-1 w-40 bg-gray-800 rounded-md shadow-lg">
                  {availableFilters
                    .filter(filter => !Object.keys(filters).includes(filter.key))
                    .map((filter) => (
                      <button
                        key={filter.key}
                        onClick={() => {
                          setSelectedFilter(filter.key)
                          setShowFilterDropdown(false)
                        }}
                        className="w-full text-left px-4 py-2 text-sm text-white hover:bg-gray-700"
                      >
                        {filter.label}
                      </button>
                    ))}
                </div>
              )}
            </div>
          </div>
          
          <div className="flex-shrink-0">
            <Button 
              onClick={() => {
                // Build the query string with all current filters
                const queryString = buildQueryString()
                // Navigate to the leaderboard page with the filters
                window.location.href = `/leaderboard${queryString ? `?${queryString}` : ''}`
              }}
              className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
            >
              Apply
            </Button>
          </div>
        </div>
      </div>

      {/* Edit Filter Modal - Will appear when a filter is selected */}
      {selectedFilter && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-gray-800 rounded-lg p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-white">
                {filterOptions.find(f => f.value === selectedFilter)?.label}
              </h3>
              <button 
                onClick={() => setSelectedFilter("")}
                className="text-gray-400 hover:text-white"
              >
                &times;
              </button>
            </div>
            
            {selectedFilter === 'age' ? (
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
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {(filterOptions.find(f => f.value === selectedFilter)?.options || []).map((opt) => {
                  const value = typeof opt === 'string' ? opt : opt.value;
                  const label = typeof opt === 'string' ? opt : opt.label;
                  return (
                    <button
                      key={value}
                      onClick={() => addFilter(selectedFilter, value)}
                      className={`block w-full text-left px-3 py-2 text-sm rounded-md ${
                        filters[selectedFilter as FilterKey] === value
                          ? 'bg-purple-600 text-white'
                          : 'text-gray-200 hover:bg-gray-700'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            )}
            
            <div className="flex justify-end space-x-2">
              <button
                onClick={() => setSelectedFilter('')}
                className="px-4 py-2 text-gray-300 hover:text-white"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  addFilter(selectedFilter, 'all')
                  setSelectedFilter('')
                }}
                className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700"
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
        {displayedUsers.map((user: User, index: number) => (
          <div key={user.id} className="group relative">
            <Link href={`/profile/${user.id}`} className="block h-full">
            <Card className="bg-gray-900 border-gray-700 overflow-hidden transition-transform duration-300 hover:scale-105 h-full">
              <div className="relative aspect-[3/4] w-full">
                <img
                  src={user.profile_image || "/placeholder-user.jpg"}
                  alt={user.username}
                  className="w-full h-full object-cover"
                />
                
                <div className="absolute -top-3 -left-3 z-10 w-14 h-14 flex items-center justify-center">
                  <div className={`absolute inset-0 bg-gradient-to-br from-purple-900/30 to-transparent rounded-full blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300`}></div>
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center bg-gradient-to-br from-purple-900/80 to-gray-900 border-2 border-purple-500/50 group-hover:border-purple-400/70 transition-all duration-300`}>
                    <span className="text-xl font-extrabold bg-gradient-to-r from-purple-200 to-pink-200 bg-clip-text text-transparent">
                      {index + 1}
                    </span>
                  </div>
                </div>
                
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 to-transparent p-4">
                  <h3 className="text-white font-semibold">{user.username}</h3>
                  <div className="flex items-center text-sm text-gray-300 mt-1">
                    <span>{user.vote_count || 0} votes</span>
                  </div>
                </div>
              </div>
              
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-400">Category</span>
                  <span className="text-sm font-medium text-white">
                    {user.physique_category || 'N/A'}
                  </span>
                </div>
                
                {(user.country || user.city) && (
                  <div className="flex items-center justify-between text-sm mt-2">
                    <span className="text-gray-400">Location</span>
                    <span className="text-white">
                      {[user.city, user.country].filter(Boolean).join(', ')}
                    </span>
                  </div>
                )}
              </CardContent>
            </Card>
            </Link>
          </div>
        ))}
      </div>
    </div>
  )
}
