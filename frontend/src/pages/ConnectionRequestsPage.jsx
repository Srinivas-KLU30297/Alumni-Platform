import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import { API_URL } from '../config';

export default function ConnectionRequestsPage() {
  const [pendingRequests, setPendingRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchPendingRequests();
    // Auto-refresh every 10 seconds
    const interval = setInterval(fetchPendingRequests, 10000);
    return () => clearInterval(interval);
  }, []);

  const fetchPendingRequests = async () => {
    try {
      const token = localStorage.getItem('token');

      const response = await axios.get(`${API_URL}/connections/requests`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      console.log('📥 Pending requests:', response.data);
      setPendingRequests(response.data);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching requests:', err);
      setError('Failed to load connection requests');
      setLoading(false);
    }
  };

  const handleRequest = async (requestId, status) => {
    try {
      const token = localStorage.getItem('token');

      await axios.put(
        `${API_URL}/connections/request/${requestId}`,
        { status },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // Refresh data
      await fetchPendingRequests();

      alert(`Connection ${status}!`);
    } catch (err) {
      console.error('Error handling request:', err);
      alert('Failed to update connection request');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header with Notification Badge */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center gap-4">
            <h1 className="text-4xl font-bold text-gray-900">Connection Requests</h1>
            {pendingRequests.length > 0 && (
              <span className="bg-red-600 text-white text-xl font-bold rounded-full px-4 py-2 animate-pulse">
                {pendingRequests.length} New
              </span>
            )}
          </div>
          <p className="text-gray-600 mt-2">Review and manage pending connection requests</p>
        </motion.div>

        {error && (
          <div className="bg-red-50 border-2 border-red-200 rounded-lg p-4 mb-6">
            <p className="text-red-700 font-bold">{error}</p>
          </div>
        )}

        {/* Pending Requests */}
        <div className="space-y-4">
          {pendingRequests.length === 0 ? (
            <div className="bg-white rounded-lg shadow-sm border-2 border-gray-100 p-12 text-center">
              <div className="text-6xl mb-4">🔔</div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">No Pending Requests</h3>
              <p className="text-gray-600">You don't have any connection requests at the moment</p>
            </div>
          ) : (
            pendingRequests.map((request) => (
              <motion.div
                key={request.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-white rounded-lg shadow-md border-2 border-gray-100 p-6 hover:shadow-lg transition-all"
              >
                <div className="flex items-center justify-between flex-wrap gap-4">
                  <div className="flex items-center gap-4">
                    {/* Profile Picture */}
                    <div className="w-16 h-16 bg-gradient-to-br from-red-600 to-red-700 rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-2xl font-bold text-white">
                        {request.first_name?.[0]}{request.last_name?.[0]}
                      </span>
                    </div>

                    {/* User Info */}
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">
                        {request.first_name} {request.last_name}
                      </h3>
                      <p className="text-gray-600">{request.current_position || 'Alumni'}</p>
                      <p className="text-sm text-gray-500">{request.department || request.email}</p>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-3">
                    <button
                      onClick={() => handleRequest(request.id, 'accepted')}
                      className="px-6 py-3 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 transition-all shadow-md"
                    >
                      ✓ Accept
                    </button>
                    <button
                      onClick={() => handleRequest(request.id, 'declined')}
                      className="px-6 py-3 bg-red-600 text-white font-bold rounded-lg hover:bg-red-700 transition-all shadow-md"
                    >
                      ✗ Decline
                    </button>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>

        {/* Back Button */}
        <div className="mt-8">
          <button
            onClick={() => window.history.back()}
            className="px-6 py-3 bg-gray-600 text-white font-bold rounded-lg hover:bg-gray-700 transition-all"
          >
            ← Back to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
}
