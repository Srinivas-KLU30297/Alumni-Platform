import { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import DashboardLayout from '../components/layout/DashboardLayout';
import axios from 'axios';
import io from 'socket.io-client';

const socket = io('http://localhost:5000');

export default function ChatPage() {
  const { userId } = useParams();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [otherUser, setOtherUser] = useState(null);
  const [connections, setConnections] = useState([]);
  const messagesEndRef = useRef(null);

  const currentUser = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    socket.emit('user-online', currentUser.id);
    fetchConnections();

    if (userId) {
      fetchMessages();
      fetchUserDetails();
    }

    socket.on('receive-message', (data) => {
      if (data.senderId === parseInt(userId)) {
        setMessages(prev => [...prev, {
          sender_id: data.senderId,
          message: data.message,
          created_at: data.timestamp,
          is_delivered: true,
          is_read: false
        }]);
        markAsRead(data.messageId);
      }
    });

    socket.on('message-delivered', (data) => {
      setMessages(prev => prev.map(msg => 
        msg.id === data.messageId ? { ...msg, is_delivered: true } : msg
      ));
    });

    socket.on('message-read', (data) => {
      setMessages(prev => prev.map(msg => 
        msg.id === data.messageId ? { ...msg, is_read: true, is_delivered: true } : msg
      ));
    });

    return () => {
      socket.off('receive-message');
      socket.off('message-delivered');
      socket.off('message-read');
    };
  }, [userId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const fetchConnections = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/messages/conversations', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setConnections(response.data);
    } catch (error) {
      console.error('Failed to fetch connections:', error);
    }
  };

  const fetchMessages = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/messages/conversation/${userId}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setMessages(response.data);
    } catch (error) {
      console.error('Failed to fetch messages:', error);
    }
  };

  const fetchUserDetails = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/users/${userId}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setOtherUser(response.data);
    } catch (error) {
      console.error('Failed to fetch user:', error);
    }
  };

  const markAsRead = async (messageId) => {
    try {
      await axios.put(
        `http://localhost:5000/api/messages/read/${messageId}`,
        {},
        { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }
      );
      socket.emit('mark-read', { messageId, receiverId: parseInt(userId) });
    } catch (error) {
      console.error('Failed to mark as read:', error);
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    const messageData = {
      senderId: currentUser.id,
      receiverId: parseInt(userId),
      message: newMessage.trim()
    };

    socket.emit('send-message', messageData);

    const tempMessage = {
      sender_id: currentUser.id,
      message: newMessage.trim(),
      created_at: new Date(),
      first_name: currentUser.first_name,
      last_name: currentUser.last_name,
      is_delivered: false,
      is_read: false
    };

    setMessages(prev => [...prev, tempMessage]);
    setNewMessage('');
  };

  const MessageStatus = ({ message }) => {
    if (message.sender_id !== currentUser.id) return null;

    if (message.is_read) {
      return <span className="text-blue-500 text-sm ml-2 font-bold">✓✓</span>;
    } else if (message.is_delivered) {
      return <span className="text-white/80 text-sm ml-2 font-semibold">✓✓</span>;
    } else {
      return <span className="text-white/80 text-sm ml-2">✓</span>;
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto h-[calc(100vh-150px)]">
        <div className="grid grid-cols-12 gap-4 h-full">
          {/* Connections Sidebar */}
          <div className="col-span-3 bg-white border-2 border-gray-200 rounded-lg overflow-hidden flex flex-col shadow-lg">
            <div className="p-4 border-b-2 border-gray-200 bg-gray-50">
              <h2 className="text-base font-bold text-gray-900">Messages</h2>
            </div>
            <div className="flex-1 overflow-y-auto">
              {connections.map((connection) => (
                <button
                  key={connection.user_id}
                  onClick={() => window.location.href = `/chat/${connection.user_id}`}
                  className={`w-full text-left p-4 border-b-2 border-gray-100 hover:bg-gray-50 transition-colors ${
                    parseInt(userId) === connection.user_id ? 'bg-red-50 border-l-4 border-l-red-600' : ''
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-red-600 to-red-700 rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0 shadow-lg">
                      {connection.first_name?.[0]}{connection.last_name?.[0]}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="font-bold text-gray-900 text-sm truncate">
                          {connection.first_name} {connection.last_name}
                        </p>
                        {connection.unread_count > 0 && (
                          <span className="bg-red-600 text-white text-xs px-2 py-0.5 rounded-full font-bold ml-2 shadow-lg">
                            {connection.unread_count}
                          </span>
                        )}
                      </div>
                      {connection.last_message && (
                        <p className="text-xs text-gray-600 truncate mt-1 font-medium">
                          {connection.last_message}
                        </p>
                      )}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Chat Area */}
          <div className="col-span-9 bg-white border-2 border-gray-200 rounded-lg flex flex-col overflow-hidden shadow-lg">
            {userId && otherUser ? (
              <>
                {/* Chat Header */}
                <div className="p-4 border-b-2 border-gray-200 flex items-center justify-between bg-gray-50">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-red-600 to-red-700 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-lg">
                      {otherUser.first_name?.[0]}{otherUser.last_name?.[0]}
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900 text-sm">
                        {otherUser.first_name} {otherUser.last_name}
                      </h3>
                      {otherUser.current_position && (
                        <p className="text-xs text-gray-600 font-medium">
                          {otherUser.current_position}
                          {otherUser.company && ` at ${otherUser.company}`}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50">
                  {messages.map((msg, index) => {
                    const isOwn = msg.sender_id === currentUser.id;
                    return (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-[70%] px-4 py-2 rounded-lg text-sm shadow-lg ${
                            isOwn
                              ? 'bg-red-600 text-white'
                              : 'bg-white text-gray-900 border-2 border-gray-200'
                          }`}
                        >
                          <p className="break-words font-medium">{msg.message}</p>
                          <div className="flex items-center justify-end gap-1 mt-1">
                            <span className={`text-xs ${isOwn ? 'text-red-100' : 'text-gray-500'} font-medium`}>
                              {new Date(msg.created_at).toLocaleTimeString([], { 
                                hour: '2-digit', 
                                minute: '2-digit' 
                              })}
                            </span>
                            <MessageStatus message={msg} />
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                  <div ref={messagesEndRef} />
                </div>

                {/* Message Input */}
                <form onSubmit={handleSend} className="p-4 border-t-2 border-gray-200 bg-gray-50">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      placeholder="Type a message..."
                      className="flex-1 border-2 border-gray-300 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-red-600 focus:border-red-600 font-medium"
                    />
                    <button
                      type="submit"
                      className="px-6 py-3 bg-red-600 text-white text-sm font-bold rounded-lg hover:bg-red-700 transition-colors shadow-lg"
                    >
                      Send
                    </button>
                  </div>
                </form>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center text-gray-400">
                <div className="text-center">
                  <svg className="w-16 h-16 mx-auto mb-3 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                  <p className="text-sm text-gray-600 font-medium">Select a conversation to start messaging</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
