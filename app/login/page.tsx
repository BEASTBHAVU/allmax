"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2 } from "lucide-react"
import { loginUser } from "@/app/actions"

const demoAccounts = [
  {
    username: "BeachVibes",
    category: "Beach Body",
    icon: "🏖️",
    description: "Summer ready physique specialist",
  },
  {
    username: "BikiniBabe",
    category: "Bikini Model",
    icon: "👙",
    description: "Competition bikini athlete",
  },
  {
    username: "SportsStar",
    category: "Athletes Body",
    icon: "🏃",
    description: "Multi-sport performance athlete",
  },
  {
    username: "ProBuilder",
    category: "Professional Bodybuilder",
    icon: "💪",
    description: "IFBB Pro bodybuilder",
  },
]

export default function LoginPage() {
  const [username, setUsername] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!username.trim()) {
      setError("Please enter a username")
      return
    }

    setIsLoading(true)
    setError("")

    try {
      const result = await loginUser(username.trim())

      if (result.success) {
        router.push("/")
        router.refresh()
      } else {
        setError(result.error || "Login failed")
      }
    } catch (error) {
      console.error("Login error:", error)
      setError("An unexpected error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  const handleDemoLogin = async (demoUsername: string) => {
    setIsLoading(true)
    setError("")

    try {
      const result = await loginUser(demoUsername)

      if (result.success) {
        router.push("/")
        router.refresh()
      } else {
        setError(result.error || "Demo login failed")
      }
    } catch (error) {
      console.error("Demo login error:", error)
      setError("An unexpected error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900/20 to-gray-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        {/* Logo */}
        <div className="text-center">
          <Link href="/" className="inline-block">
            <h1 className="text-4xl font-bold text-white mb-2">Maxopolis</h1>
            <p className="text-gray-400">Join the fitness community</p>
          </Link>
        </div>

        {/* Login Form */}
        <Card className="bg-gray-800/50 border-gray-700 backdrop-blur-sm">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl text-center text-white">Welcome back</CardTitle>
            <CardDescription className="text-center text-gray-400">
              Enter your username to access your account
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Input
                  type="text"
                  placeholder="Enter your username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="bg-gray-900 border-gray-600 text-white placeholder-gray-400 focus:border-purple-500"
                  disabled={isLoading}
                />
              </div>

              {error && (
                <Alert className="bg-red-900/50 border-red-700">
                  <AlertDescription className="text-red-200">{error}</AlertDescription>
                </Alert>
              )}

              <Button
                type="submit"
                className="w-full bg-purple-600 hover:bg-purple-700 text-white"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  "Sign in"
                )}
              </Button>
            </form>

            {/* Demo Accounts */}
            <div className="space-y-3">
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-gray-600" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-gray-800 px-2 text-gray-400">Or try a demo account</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {demoAccounts.map((account) => (
                  <Button
                    key={account.username}
                    variant="outline"
                    className="h-auto p-3 bg-gray-900/50 border-gray-600 hover:bg-gray-700 text-white flex flex-col items-center space-y-1"
                    onClick={() => handleDemoLogin(account.username)}
                    disabled={isLoading}
                  >
                    <span className="text-lg">{account.icon}</span>
                    <span className="text-xs font-medium">{account.username}</span>
                    <span className="text-xs text-gray-400 text-center">{account.category}</span>
                  </Button>
                ))}
              </div>
            </div>

            <div className="text-center text-sm text-gray-400">
              Don't have an account?{" "}
              <Link href="/signup" className="text-purple-400 hover:text-purple-300 font-medium">
                Sign up
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center text-xs text-gray-500">
          <p>© 2024 Maxopolis. All rights reserved.</p>
        </div>
      </div>
    </div>
  )
}
