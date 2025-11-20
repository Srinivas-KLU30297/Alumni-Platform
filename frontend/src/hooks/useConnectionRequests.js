import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_URL } from '../config';

export function useConnectionRequests() {
  const [pendingCount, setPendingCount] = useState(0);

  useEffect(() => {
    fetchPendingCount();
    
    // Auto-refresh every 15 seconds
    const interval = setInterval(fetchPendingCount, 15000);
    
    return () => clearInterval(interval);
  }, []);

  const fetchPendingCount = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;
      
      const response = await axios.get(`${API_URL}/api/connections/requests`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setPendingCount(response.data.length);
    } catch (err) {
      console.error('Error fetching pending requests count:', err);
    }
  };

  return { pendingCount, refresh: fetchPendingCount };
}
