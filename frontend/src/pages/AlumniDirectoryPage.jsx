import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import DashboardLayout from '../components/layout/DashboardLayout';
import axios from 'axios';

export default function AlumniDirectoryPage() {
  const [alumni, setAlumni] = useState([]);
  const [filteredAlumni, setFilteredAlumni] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [connectionStatuses, setConnectionStatuses] = useState({});

  const currentUser = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    fetchAlumni();
  }, []);

  useEffect(() => {
    filterAlumni();
  }, [searchQuery, alumni]);

  const fetchAlumni = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/users', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      
      const otherUsers = response.data.filter(user => user.id !== currentUser.id);
      setAlumni(otherUsers);
      setFilteredAlumni(otherUsers);
      
      otherUsers.forEach(user => {
        fetchConnectionStatus(user.id);
      });
    } catch (error) {
      console.error('Failed to fetch alumni:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchConnectionStatus = async (userId) => {
    try {
      const response = await axios.get(`http://localhost:5000/api/connections/status/${userId}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setConnectionStatuses(prev => ({
        ...prev,
        [userId]: response.data.status
      }));
    } catch (error) {
      console.error('Failed to fetch connection status:', error);
    }
  };

  const filterAlumni = () => {
    if (!searchQuery.trim()) {
      setFilteredAlumni(alumni);
      return;
    }

    const query = searchQuery.toLowerCase();
    const filtered = alumni.filter(user => {
      const fullName = `${user.first_name} ${user.last_name}`.toLowerCase();
      const position = (user.current_position || '').toLowerCase();
      const company = (user.company || '').toLowerCase();
      
      return fullName.includes(query) || 
             position.includes(query) || 
             company.includes(query);
    });
    
    setFilteredAlumni(filtered);
  };

  const handleConnect = async (userId) => {
    try {
      await axios.post(
        'http://localhost:5000/api/connections/request',
        { receiverId: userId },
        { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }
      );
      
      setConnectionStatuses(prev => ({
        ...prev,
        [userId]: 'pending'
      }));
      
      alert('Connection request sent successfully');
    } catch (error) {
      alert('Failed to send connection request');
    }
  };

  const getConnectionButton = (userId, status) => {
    if (status === 'connected') {
      return (
        <button
          disabled
          className="px-4 py-2 bg-green-50 text-green-700 text-sm font-bold rounded-lg cursor-not-allowed border-2 border-green-200"
        >
          Connected
        </button>
      );
    } else if (status === 'pending') {
      return (
        <button
          disabled
          className="px-4 py-2 bg-yellow-50 text-yellow-700 text-sm font-bold rounded-lg cursor-not-allowed border-2 border-yellow-200"
        >
          Pending
        </button>
      );
    } else {
      return (
        <button
          onClick={() => handleConnect(userId)}
          className="px-4 py-2 bg-red-600 text-white text-sm font-bold rounded-lg hover:bg-red-700 transition-colors shadow-lg"
        >
          Connect
        </button>
      );
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Alumni Directory</h1>
            <p className="text-sm text-gray-600 mt-1">
              {filteredAlumni.length} {filteredAlumni.length === 1 ? 'alumni' : 'alumni'} found
            </p>
          </div>
        </div>

        {/* Search Bar */}
        <div className="bg-white border-2 border-gray-200 rounded-lg p-4 shadow-lg">
          <div className="relative">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, company, or position..."
              className="w-full pl-10 pr-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-red-600 focus:border-red-600 text-sm font-medium"
            />
          </div>
        </div>

        {/* Alumni Grid */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin rounded-full h-16 w-16 border-4 border-red-600 border-t-transparent"></div>
          </div>
        ) : filteredAlumni.length === 0 ? (
          <div className="bg-white border-2 border-gray-200 rounded-lg p-12 text-center shadow-lg">
            <svg className="w-16 h-16 text-gray-300 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            <p className="text-gray-600 text-sm font-medium">No alumni found matching your search</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredAlumni.map((user) => (
              <motion.div
                key={user.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-white border-2 border-gray-200 rounded-lg p-5 hover:border-red-600 hover:shadow-lg transition-all"
              >
                <div className="flex items-start mb-4">
                  <div className="w-14 h-14 bg-gradient-to-br from-red-600 to-red-700 rounded-full flex items-center justify-center text-white font-bold text-lg mr-4 flex-shrink-0 shadow-lg">
                    {user.first_name?.[0]}{user.last_name?.[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-gray-900 text-base truncate">
                      {user.first_name} {user.last_name}
                    </h3>
                    <p className="text-xs text-gray-600 truncate">{user.email}</p>
                  </div>
                </div>

                {(user.current_position || user.company) && (
                  <div className="mb-4 pb-4 border-b-2 border-gray-100">
                    {user.current_position && (
                      <p className="text-sm font-bold text-gray-900 truncate">
                        {user.current_position}
                      </p>
                    )}
                    {user.company && (
                      <p className="text-xs text-gray-600 truncate mt-1">
                        {user.company}
                      </p>
                    )}
                  </div>
                )}

                {user.graduation_year && (
                  <p className="text-xs text-gray-600 font-medium mb-4">
                    Batch of {user.graduation_year}
                  </p>
                )}

                <div>
                  {getConnectionButton(user.id, connectionStatuses[user.id])}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
