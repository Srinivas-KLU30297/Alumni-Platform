import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function NotificationBell() {
  const [showDropdown, setShowDropdown] = useState(false);
  const [requests, setRequests] = useState([]);
  const [unreadMessages, setUnreadMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('all');
  const navigate = useNavigate();

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 10000);
    return () => clearInterval(interval);
  }, []);

  const fetchNotifications = async () => {
    try {
      const requestsRes = await axios.get('http://localhost:5000/api/connections/requests', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setRequests(requestsRes.data || []);

      const messagesRes = await axios.get('http://localhost:5000/api/messages/unread', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setUnreadMessages(messagesRes.data || []);
    } catch (error) {
      console.error('Failed to fetch notifications:', error);
      setRequests([]);
      setUnreadMessages([]);
    }
  };

  const handleResponse = async (requestId, status) => {
    setLoading(true);
    try {
      await axios.put(
        `http://localhost:5000/api/connections/request/${requestId}`,
        { status },
        { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }
      );
      
      alert(status === 'accepted' ? 'Connection accepted' : 'Connection declined');
      fetchNotifications();
    } catch (error) {
      alert('Failed to respond to request');
    } finally {
      setLoading(false);
    }
  };

  const handleMessageClick = (senderId) => {
    setShowDropdown(false);
    navigate(`/chat/${senderId}`);
  };

  const totalCount = requests.length + unreadMessages.length;
  const filteredRequests = activeTab === 'messages' ? [] : requests;
  const filteredMessages = activeTab === 'requests' ? [] : unreadMessages;

  return (
    <div className="relative">
      <button
        onClick={() => setShowDropdown(!showDropdown)}
        className="relative p-2 text-white hover:bg-white hover:bg-opacity-10 rounded-lg transition-all"
      >
        <svg 
          className="w-6 h-6" 
          fill="none" 
          stroke="currentColor" 
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path 
            strokeLinecap="round" 
            strokeLinejoin="round" 
            strokeWidth={2} 
            d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" 
          />
        </svg>
        
        {totalCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-white text-red-600 text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold shadow-lg">
            {totalCount > 9 ? '9+' : totalCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {showDropdown && (
          <>
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="absolute right-0 mt-2 w-96 bg-white rounded-lg shadow-2xl border-2 border-gray-200 z-50 max-h-[500px] flex flex-col"
            >
              {/* Header */}
              <div className="p-4 border-b-2 border-gray-200">
                <h3 className="text-base font-bold text-gray-900 mb-3">Notifications</h3>
                <div className="flex gap-2">
                  <button
                    onClick={() => setActiveTab('all')}
                    className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition-colors ${
                      activeTab === 'all' 
                        ? 'bg-red-600 text-white' 
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    All ({totalCount})
                  </button>
                  <button
                    onClick={() => setActiveTab('requests')}
                    className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition-colors ${
                      activeTab === 'requests' 
                        ? 'bg-red-600 text-white' 
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    Requests ({requests.length})
                  </button>
                  <button
                    onClick={() => setActiveTab('messages')}
                    className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition-colors ${
                      activeTab === 'messages' 
                        ? 'bg-red-600 text-white' 
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    Messages ({unreadMessages.length})
                  </button>
                </div>
              </div>

              {/* Content */}
              <div className="flex-1 overflow-y-auto">
                {totalCount === 0 ? (
                  <div className="p-8 text-center">
                    <svg className="w-12 h-12 text-gray-300 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                    </svg>
                    <p className="text-sm text-gray-600 font-medium">No notifications</p>
                  </div>
                ) : (
                  <div>
                    {/* Connection Requests - GREEN ACCEPT, RED DECLINE */}
                    {filteredRequests.map((request) => (
                      <div key={`req-${request.id}`} className="p-4 border-b-2 border-gray-100 hover:bg-gray-50">
                        <div className="flex items-start gap-3 mb-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-red-600 to-red-700 rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0 shadow-lg">
                            {request.first_name?.[0]}{request.last_name?.[0]}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-bold text-gray-900 text-sm">
                              {request.first_name} {request.last_name}
                            </p>
                            <p className="text-xs text-gray-600 font-medium">wants to connect</p>
                            {request.current_position && (
                              <p className="text-xs text-gray-500 mt-1 truncate">
                                {request.current_position}
                                {request.company && ` at ${request.company}`}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex gap-2">
                          {/* GREEN ACCEPT BUTTON */}
                          <button
                            onClick={() => handleResponse(request.id, 'accepted')}
                            disabled={loading}
                            className="flex-1 py-2 bg-green-600 text-white text-xs font-bold rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 shadow-lg"
                          >
                            Accept
                          </button>
                          {/* RED DECLINE BUTTON */}
                          <button
                            onClick={() => handleResponse(request.id, 'declined')}
                            disabled={loading}
                            className="flex-1 py-2 bg-red-600 text-white text-xs font-bold rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 shadow-lg"
                          >
                            Decline
                          </button>
                        </div>
                      </div>
                    ))}

                    {/* Unread Messages */}
                    {filteredMessages.map((msg) => (
                      <button
                        key={`msg-${msg.id}`}
                        onClick={() => handleMessageClick(msg.sender_id)}
                        className="w-full p-4 border-b-2 border-gray-100 hover:bg-gray-50 text-left transition-colors"
                      >
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-gray-800 to-gray-900 rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0 shadow-lg">
                            {msg.first_name?.[0]}{msg.last_name?.[0]}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between mb-1">
                              <p className="font-bold text-gray-900 text-sm">
                                {msg.first_name} {msg.last_name}
                              </p>
                              <span className="bg-red-600 text-white text-xs px-2 py-0.5 rounded-full font-bold ml-2 shadow-lg">
                                {msg.unread_count}
                              </span>
                            </div>
                            <p className="text-xs text-gray-600 truncate font-medium">
                              {msg.last_message}
                            </p>
                            <p className="text-xs text-gray-500 mt-1">
                              {new Date(msg.last_message_time).toLocaleTimeString()}
                            </p>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
            
            <div
              onClick={() => setShowDropdown(false)}
              className="fixed inset-0 z-40"
            />
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
