"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"
import { Send, MessageCircle, Users, Search } from "lucide-react"
import { getAllUsers, type DatabaseUser } from "@/lib/database"
import { getCurrentUser } from "@/lib/auth"
import { getConversationBetweenUsers, sendMessage } from "@/lib/messaging"

interface Message {
  id: string
  sender_id: string
  receiver_id: string
  content: string
  created_at: string
  sender?: DatabaseUser
}

interface Conversation {
  user: DatabaseUser
  lastMessage?: Message
  unreadCount: number
}

export default function MessagingInterface() {
  const [currentUser, setCurrentUser] = useState<DatabaseUser | null>(null)
  const [users, setUsers] = useState<DatabaseUser[]>([])
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [selectedConversation, setSelectedConversation] = useState<DatabaseUser | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [newMessage, setNewMessage] = useState("")
  const [searchQuery, setSearchQuery] = useState("")
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)

  useEffect(() => {
    const initializeMessaging = async () => {
      try {
        const user = await getCurrentUser()
        const allUsers = await getAllUsers()

        setCurrentUser(user)
        setUsers(allUsers.filter((u) => u.id !== user?.id))

        // Create mock conversations
        const mockConversations: Conversation[] = allUsers
          .filter((u) => u.id !== user?.id)
          .slice(0, 5)
          .map((u) => ({
            user: u,
            lastMessage: {
              id: `msg-${u.id}`,
              sender_id: u.id,
              receiver_id: user?.id || "",
              content: `Hey ${user?.username || "there"}! How's your training going?`,
              created_at: new Date(Date.now() - Math.random() * 86400000).toISOString(),
            },
            unreadCount: Math.floor(Math.random() * 3),
          }))

        setConversations(mockConversations)
      } catch (error) {
        console.error("Error initializing messaging:", error)
      } finally {
        setLoading(false)
      }
    }

    initializeMessaging()
  }, [])

  const handleConversationSelect = async (user: DatabaseUser) => {
    setSelectedConversation(user)

    if (!currentUser) return

    try {
      const conversationMessages = getConversationBetweenUsers(currentUser.id, user.id)

      // Add sender information to messages
      const messagesWithSenders = conversationMessages.map((msg) => ({
        ...msg,
        sender: msg.sender_id === currentUser.id ? currentUser : user,
      }))

      setMessages(messagesWithSenders)

      // Mark conversation as read
      setConversations((prev) => prev.map((conv) => (conv.user.id === user.id ? { ...conv, unreadCount: 0 } : conv)))
    } catch (error) {
      console.error("Error loading conversation:", error)
    }
  }

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!newMessage.trim() || !selectedConversation || !currentUser || sending) {
      return
    }

    setSending(true)

    try {
      const messageData = {
        sender_id: currentUser.id,
        receiver_id: selectedConversation.id,
        content: newMessage.trim(),
      }

      const sentMessage = await sendMessage(messageData)

      // Add the new message to the current conversation
      const newMsg: Message = {
        ...sentMessage,
        sender: currentUser,
      }

      setMessages((prev) => [...prev, newMsg])
      setNewMessage("")

      // Update the conversation list
      setConversations((prev) =>
        prev.map((conv) => (conv.user.id === selectedConversation.id ? { ...conv, lastMessage: newMsg } : conv)),
      )
    } catch (error) {
      console.error("Error sending message:", error)
    } finally {
      setSending(false)
    }
  }

  const filteredUsers = users.filter(
    (user) =>
      user.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email?.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  if (loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500 mx-auto mb-4"></div>
          <p className="text-gray-300">Loading messages...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pt-24">
        <div className="flex items-center mb-8">
          <MessageCircle className="w-8 h-8 mr-3 text-purple-400" />
          <h1 className="text-3xl sm:text-4xl font-bold">Messages</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-200px)]">
          {/* Conversations List */}
          <div className="lg:col-span-1">
            <Card className="bg-gray-800 border-gray-600 h-full">
              <CardHeader>
                <CardTitle className="flex items-center text-white">
                  <Users className="w-5 h-5 mr-2" />
                  Conversations
                </CardTitle>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    placeholder="Search conversations..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 bg-gray-700 border-gray-600 text-white"
                  />
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <ScrollArea className="h-[500px]">
                  {conversations.length === 0 ? (
                    <div className="p-4 text-center text-gray-400">
                      <MessageCircle className="w-12 h-12 mx-auto mb-2 opacity-50" />
                      <p>No conversations yet</p>
                      <p className="text-sm">Start a conversation with someone!</p>
                    </div>
                  ) : (
                    conversations.map((conversation) => (
                      <div
                        key={conversation.user.id}
                        onClick={() => handleConversationSelect(conversation.user)}
                        className={`p-4 border-b border-gray-700 cursor-pointer hover:bg-gray-700 transition-colors ${
                          selectedConversation?.id === conversation.user.id ? "bg-gray-700" : ""
                        }`}
                      >
                        <div className="flex items-center space-x-3">
                          <Avatar>
                            <AvatarImage src={conversation.user.profile_image || ""} />
                            <AvatarFallback className="bg-purple-600">
                              {conversation.user.username.charAt(0).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <p className="text-sm font-medium text-white truncate">{conversation.user.username}</p>
                              {conversation.unreadCount > 0 && (
                                <Badge variant="destructive" className="ml-2">
                                  {conversation.unreadCount}
                                </Badge>
                              )}
                            </div>
                            {conversation.lastMessage && (
                              <p className="text-sm text-gray-400 truncate">{conversation.lastMessage.content}</p>
                            )}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </ScrollArea>
              </CardContent>
            </Card>
          </div>

          {/* Chat Area */}
          <div className="lg:col-span-2">
            <Card className="bg-gray-800 border-gray-600 h-full flex flex-col">
              {selectedConversation ? (
                <>
                  {/* Chat Header */}
                  <CardHeader className="border-b border-gray-700">
                    <div className="flex items-center space-x-3">
                      <Avatar>
                        <AvatarImage src={selectedConversation.profile_image || ""} />
                        <AvatarFallback className="bg-purple-600">
                          {selectedConversation.username.charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <h3 className="text-lg font-semibold text-white">{selectedConversation.username}</h3>
                        <p className="text-sm text-gray-400">
                          {selectedConversation.physique_category || "Fitness Enthusiast"}
                        </p>
                      </div>
                    </div>
                  </CardHeader>

                  {/* Messages */}
                  <CardContent className="flex-1 p-0">
                    <ScrollArea className="h-[400px] p-4">
                      {messages.length === 0 ? (
                        <div className="text-center text-gray-400 mt-8">
                          <MessageCircle className="w-12 h-12 mx-auto mb-2 opacity-50" />
                          <p>No messages yet</p>
                          <p className="text-sm">Start the conversation!</p>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {messages.map((message) => (
                            <div
                              key={message.id}
                              className={`flex ${
                                message.sender_id === currentUser?.id ? "justify-end" : "justify-start"
                              }`}
                            >
                              <div
                                className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                                  message.sender_id === currentUser?.id
                                    ? "bg-purple-600 text-white"
                                    : "bg-gray-700 text-white"
                                }`}
                              >
                                <p className="text-sm">{message.content}</p>
                                <p className="text-xs opacity-70 mt-1">
                                  {new Date(message.created_at).toLocaleTimeString()}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </ScrollArea>
                  </CardContent>

                  {/* Message Input */}
                  <div className="p-4 border-t border-gray-700">
                    <form onSubmit={handleSendMessage} className="flex space-x-2">
                      <Input
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        placeholder="Type your message..."
                        className="flex-1 bg-gray-700 border-gray-600 text-white"
                        disabled={sending}
                      />
                      <Button
                        type="submit"
                        disabled={!newMessage.trim() || sending}
                        className="bg-purple-600 hover:bg-purple-700"
                      >
                        <Send className="w-4 h-4" />
                      </Button>
                    </form>
                  </div>
                </>
              ) : (
                <div className="flex-1 flex items-center justify-center">
                  <div className="text-center text-gray-400">
                    <MessageCircle className="w-16 h-16 mx-auto mb-4 opacity-50" />
                    <h3 className="text-lg font-semibold mb-2">Select a conversation</h3>
                    <p>Choose a conversation from the list to start messaging</p>
                  </div>
                </div>
              )}
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
