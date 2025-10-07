"use client"

import { Footer } from "@/components/footer"
import { Navbar } from "@/components/navbar"
import { Button } from "@/components/ui/button"
import {
    CheckCircle2,
    MessageCircle,
    MoreVertical,
    Phone,
    Search,
    Send,
    Video
} from "lucide-react"
import { useSession } from "next-auth/react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"

interface Message {
  id: string
  content: string
  senderId: string
  receiverId: string
  timestamp: Date
  read: boolean
  type: 'text' | 'image' | 'system'
}

interface Conversation {
  id: string
  participants: Array<{
    id: string
    name: string
    avatar?: string
    lastSeen?: Date
  }>
  lastMessage: Message
  unreadCount: number
  listing?: {
    id: string
    title: string
    price: number
    image: string
  }
}

export default function MessagesPage() {
  const { data: session } = useSession()
  const router = useRouter()
  
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [newMessage, setNewMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')

  // Mock data for demonstration
  const mockConversations: Conversation[] = [
    {
      id: '1',
      participants: [
        { id: 'user1', name: 'John Smith', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150' },
        { id: 'current', name: 'Me' }
      ],
      lastMessage: {
        id: 'msg1',
        content: "I'm interested in your Tesla Model S. Is it still available?",
        senderId: 'user1',
        receiverId: 'current',
        timestamp: new Date(Date.now() - 5 * 60 * 1000),
        read: false,
        type: 'text'
      },
      unreadCount: 2,
      listing: {
        id: '1',
        title: '2023 Tesla Model S',
        price: 89999,
        image: 'https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=300'
      }
    },
    {
      id: '2',
      participants: [
        { id: 'user2', name: 'Sarah Johnson', avatar: 'https://images.unsplash.com/photo-1494790108755-2616b0e7a45?w=150' },
        { id: 'current', name: 'Me' }
      ],
      lastMessage: {
        id: 'msg2',
        content: "Thanks for the quick response! I'll be there at 2 PM tomorrow.",
        senderId: 'current',
        receiverId: 'user2',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
        read: true,
        type: 'text'
      },
      unreadCount: 0,
      listing: {
        id: '2',
        title: '2022 BMW X5',
        price: 67500,
        image: 'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=300'
      }
    },
    {
      id: '3',
      participants: [
        { id: 'user3', name: 'Mike Chen', avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150' },
        { id: 'current', name: 'Me' }
      ],
      lastMessage: {
        id: 'msg3',
        content: "Could you send me more photos of the interior?",
        senderId: 'user3',
        receiverId: 'current',
        timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000),
        read: true,
        type: 'text'
      },
      unreadCount: 0,
      listing: {
        id: '3',
        title: '2021 Mercedes E-Class',
        price: 54900,
        image: 'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=300'
      }
    }
  ]

  const mockMessages: Message[] = [
    {
      id: '1',
      content: "Hi! I saw your Tesla Model S listing. Is it still available?",
      senderId: 'user1',
      receiverId: 'current',
      timestamp: new Date(Date.now() - 60 * 60 * 1000),
      read: true,
      type: 'text'
    },
    {
      id: '2',
      content: "Yes, it's still available! Are you interested in scheduling a test drive?",
      senderId: 'current',
      receiverId: 'user1',
      timestamp: new Date(Date.now() - 45 * 60 * 1000),
      read: true,
      type: 'text'
    },
    {
      id: '3',
      content: "Absolutely! What's your availability this week?",
      senderId: 'user1',
      receiverId: 'current',
      timestamp: new Date(Date.now() - 30 * 60 * 1000),
      read: true,
      type: 'text'
    },
    {
      id: '4',
      content: "I'm free Tuesday through Thursday afternoons. Would any of those work for you?",
      senderId: 'current',
      receiverId: 'user1',
      timestamp: new Date(Date.now() - 10 * 60 * 1000),
      read: true,
      type: 'text'
    },
    {
      id: '5',
      content: "Perfect! Tuesday at 2 PM would be great. Should I meet you at your location?",
      senderId: 'user1',
      receiverId: 'current',
      timestamp: new Date(Date.now() - 5 * 60 * 1000),
      read: false,
      type: 'text'
    }
  ]

  useEffect(() => {
    if (!session?.user) {
      router.push('/auth/signin')
      return
    }
    
    fetchConversations()
  }, [session])

  const fetchConversations = async () => {
    try {
      const response = await fetch('/api/messages')
      const data = await response.json()
      
      if (data.success) {
        setConversations(data.conversations)
      } else {
        // Fallback to mock data
        setConversations(mockConversations)
      }
    } catch (error) {
      console.error('Failed to fetch conversations:', error)
      setConversations(mockConversations)
    } finally {
      setLoading(false)
    }
  }

  const fetchMessages = async (conversationId: string) => {
    try {
      const response = await fetch(`/api/messages/${conversationId}`)
      const data = await response.json()
      
      if (data.success) {
        setMessages(data.messages)
      } else {
        // Fallback to mock data
        setMessages(mockMessages)
      }
    } catch (error) {
      console.error('Failed to fetch messages:', error)
      setMessages(mockMessages)
    }
  }

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedConversation) return

    const tempMessage: Message = {
      id: Date.now().toString(),
      content: newMessage,
      senderId: 'current',
      receiverId: selectedConversation,
      timestamp: new Date(),
      read: false,
      type: 'text'
    }

    setMessages(prev => [...prev, tempMessage])
    setNewMessage('')

    try {
      const response = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          conversationId: selectedConversation,
          content: newMessage,
          type: 'text'
        })
      })

      if (!response.ok) {
        throw new Error('Failed to send message')
      }
    } catch (error) {
      console.error('Failed to send message:', error)
      // Message was already optimistically added
    }
  }

  const formatTimestamp = (timestamp: Date) => {
    const now = new Date()
    const diff = now.getTime() - timestamp.getTime()
    
    if (diff < 60000) return 'Just now'
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`
    return timestamp.toLocaleDateString()
  }

  const selectedConversationData = conversations.find(c => c.id === selectedConversation)

  if (!session?.user) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">Sign In Required</h1>
            <p className="text-xl text-gray-600 mb-8">Please sign in to access your messages</p>
            <Button onClick={() => router.push('/auth/signin')} size="lg">
              Sign In to Continue
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow-sm overflow-hidden" style={{ height: 'calc(100vh - 200px)' }}>
          <div className="flex h-full">
            {/* Conversations Sidebar */}
            <div className="w-1/3 border-r border-gray-200 flex flex-col">
              {/* Header */}
              <div className="p-4 border-b border-gray-200">
                <h1 className="text-xl font-semibold text-gray-900 mb-4">Messages</h1>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search conversations..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              {/* Conversations List */}
              <div className="flex-1 overflow-y-auto">
                {loading ? (
                  <div className="p-4 space-y-4">
                    {[...Array(5)].map((_, i) => (
                      <div key={i} className="animate-pulse">
                        <div className="flex items-center space-x-3">
                          <div className="w-12 h-12 bg-gray-200 rounded-full"></div>
                          <div className="flex-1 space-y-2">
                            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                            <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  conversations
                    .filter(conv => 
                      searchQuery === '' || 
                      conv.participants.some(p => 
                        p.name.toLowerCase().includes(searchQuery.toLowerCase())
                      )
                    )
                    .map((conversation) => (
                      <div
                        key={conversation.id}
                        onClick={() => {
                          setSelectedConversation(conversation.id)
                          fetchMessages(conversation.id)
                        }}
                        className={`p-4 cursor-pointer hover:bg-gray-50 transition-colors ${
                          selectedConversation === conversation.id ? 'bg-blue-50 border-r-2 border-blue-500' : ''
                        }`}
                      >
                        <div className="flex items-center space-x-3">
                          <div className="relative">
                            <Image
                              src={conversation.participants.find(p => p.id !== 'current')?.avatar || '/default-avatar.png'}
                              alt="Avatar"
                              width={48}
                              height={48}
                              className="w-12 h-12 rounded-full object-cover"
                            />
                            {conversation.unreadCount > 0 && (
                              <div className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                                {conversation.unreadCount}
                              </div>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <p className="text-sm font-medium text-gray-900 truncate">
                                {conversation.participants.find(p => p.id !== 'current')?.name}
                              </p>
                              <p className="text-xs text-gray-500">
                                {formatTimestamp(conversation.lastMessage.timestamp)}
                              </p>
                            </div>
                            <p className="text-sm text-gray-600 truncate">
                              {conversation.lastMessage.content}
                            </p>
                            {conversation.listing && (
                              <p className="text-xs text-blue-600 mt-1">
                                Re: {conversation.listing.title}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    ))
                )}
              </div>
            </div>

            {/* Chat Area */}
            <div className="flex-1 flex flex-col">
              {selectedConversationData ? (
                <>
                  {/* Chat Header */}
                  <div className="p-4 border-b border-gray-200 bg-white">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <Image
                          src={selectedConversationData.participants.find(p => p.id !== 'current')?.avatar || '/default-avatar.png'}
                          alt="Avatar"
                          width={40}
                          height={40}
                          className="w-10 h-10 rounded-full object-cover"
                        />
                        <div>
                          <h2 className="text-lg font-semibold text-gray-900">
                            {selectedConversationData.participants.find(p => p.id !== 'current')?.name}
                          </h2>
                          {selectedConversationData.listing && (
                            <p className="text-sm text-gray-600">
                              {selectedConversationData.listing.title} - ${selectedConversationData.listing.price.toLocaleString()}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Button variant="ghost" size="icon">
                          <Phone className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon">
                          <Video className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>

                  {/* Messages */}
                  <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
                    {messages.map((message) => (
                      <div
                        key={message.id}
                        className={`flex ${message.senderId === 'current' ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                            message.senderId === 'current'
                              ? 'bg-blue-600 text-white'
                              : 'bg-white text-gray-900 shadow-sm border'
                          }`}
                        >
                          <p className="text-sm">{message.content}</p>
                          <div className={`flex items-center justify-end space-x-1 mt-1 ${
                            message.senderId === 'current' ? 'text-blue-100' : 'text-gray-500'
                          }`}>
                            <span className="text-xs">
                              {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                            {message.senderId === 'current' && (
                              <CheckCircle2 className={`h-3 w-3 ${message.read ? 'text-blue-200' : 'text-blue-300'}`} />
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Message Input */}
                  <div className="p-4 border-t border-gray-200 bg-white">
                    <div className="flex items-center space-x-2">
                      <input
                        type="text"
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                        placeholder="Type a message..."
                        className="flex-1 px-4 py-2 border border-gray-300 rounded-full focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                      <Button 
                        onClick={sendMessage}
                        disabled={!newMessage.trim()}
                        className="rounded-full bg-blue-600 hover:bg-blue-700"
                      >
                        <Send className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex-1 flex items-center justify-center bg-gray-50">
                  <div className="text-center">
                    <MessageCircle className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No conversation selected</h3>
                    <p className="text-gray-600">Choose a conversation to start messaging</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}