import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import DashboardLayout from '../components/layout/DashboardLayout';
import axios from 'axios';

export default function DonationsPage() {
  const [amount, setAmount] = useState('');
  const [purpose, setPurpose] = useState('');
  const [donations, setDonations] = useState([]);
  const [stats, setStats] = useState({ total: 0, amount: 0 });
  const [loading, setLoading] = useState(false);

  const currentUser = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    fetchDonations();
    fetchStats();
  }, []);

  const fetchDonations = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/donations', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setDonations(response.data);
    } catch (error) {
      console.error('Failed to fetch donations:', error);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/donations/stats', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setStats(response.data);
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  };

  const handleDonate = async (e) => {
    e.preventDefault();
    
    if (!amount || parseFloat(amount) <= 0) {
      alert('Please enter a valid amount');
      return;
    }

    setLoading(true);

    try {
      // Create order in backend
      const orderResponse = await axios.post(
        'http://localhost:5000/api/donations/create-order',
        { amount: parseFloat(amount), purpose },
        { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }
      );

      const { orderId, amount: orderAmount, currency, donationId } = orderResponse.data;

      // Configure Razorpay options with YOUR ACTUAL KEY
      const options = {
        key: 'rzp_test_RQE8PpeVPGVsUV', // YOUR RAZORPAY TEST KEY
        amount: orderAmount, // Amount in paise
        currency: currency,
        name: 'KL Alumni Network',
        description: purpose || 'Alumni Donation',
        image: 'https://kluniversity.in/logo.png', // KL University logo
        order_id: orderId,
        handler: async function (response) {
          try {
            // Verify payment in backend
            await axios.post(
              'http://localhost:5000/api/donations/verify-payment',
              {
                donationId: donationId,
                paymentId: response.razorpay_payment_id,
                orderId: response.razorpay_order_id,
                signature: response.razorpay_signature
              },
              { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }
            );

            alert('✅ Donation successful! Thank you for your contribution!');
            setAmount('');
            setPurpose('');
            fetchDonations();
            fetchStats();
          } catch (error) {
            console.error('Payment verification failed:', error);
            alert('❌ Payment verification failed. Please contact support.');
          }
        },
        prefill: {
          name: `${currentUser.first_name} ${currentUser.last_name}`,
          email: currentUser.email,
          contact: '' // Add phone number if available
        },
        notes: {
          purpose: purpose || 'General Donation',
          user_id: currentUser.id
        },
        theme: {
          color: '#DC2626' // Red color matching KL branding
        },
        modal: {
          ondismiss: function() {
            setLoading(false);
            console.log('Payment cancelled by user');
          }
        }
      };

      // Check if Razorpay is loaded
      if (!window.Razorpay) {
        alert('Razorpay SDK not loaded. Please refresh the page.');
        setLoading(false);
        return;
      }

      // Open Razorpay payment modal
      const razorpay = new window.Razorpay(options);
      
      razorpay.on('payment.failed', function (response) {
        alert('Payment failed: ' + response.error.description);
        setLoading(false);
      });

      razorpay.open();
      setLoading(false);

    } catch (error) {
      console.error('Donation failed:', error);
      alert('❌ Failed to initiate donation. Please try again.');
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Support KL University</h1>
          <p className="text-gray-600">Your contribution helps build a better future for our alma mater</p>
        </motion.div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-gradient-to-br from-red-600 to-red-700 text-white p-6 rounded-lg shadow-lg"
          >
            <p className="text-red-100 text-sm font-medium mb-2">Total Donations</p>
            <p className="text-4xl font-bold">{stats.total || 0}</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-gradient-to-br from-green-600 to-green-700 text-white p-6 rounded-lg shadow-lg"
          >
            <p className="text-green-100 text-sm font-medium mb-2">Total Amount</p>
            <p className="text-4xl font-bold">₹{stats.amount?.toLocaleString() || 0}</p>
          </motion.div>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Donation Form */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-lg shadow-lg p-6 border-2 border-gray-200"
          >
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Make a Donation</h2>
            
            <form onSubmit={handleDonate} className="space-y-6">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  Amount (₹) *
                </label>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="Enter amount (e.g., 500)"
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-red-600 focus:border-red-600 font-medium"
                  required
                  min="1"
                />
                <p className="text-xs text-gray-500 mt-2">Minimum amount: ₹1</p>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  Purpose (Optional)
                </label>
                <select
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-red-600 focus:border-red-600 font-medium"
                >
                  <option value="">Select purpose</option>
                  <option value="General Fund">General Fund</option>
                  <option value="Scholarship Fund">Scholarship Fund</option>
                  <option value="Infrastructure Development">Infrastructure Development</option>
                  <option value="Student Welfare">Student Welfare</option>
                  <option value="Research & Innovation">Research & Innovation</option>
                  <option value="Sports & Culture">Sports & Culture</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 bg-red-600 text-white font-bold rounded-lg hover:bg-red-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed shadow-lg"
              >
                {loading ? '🔄 Processing...' : '💳 Donate with Razorpay'}
              </button>

              <div className="flex items-center justify-center gap-2 text-xs text-gray-500">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                </svg>
                Secure payment powered by Razorpay
              </div>
            </form>

            {/* Test Card Info */}
            <div className="mt-6 p-4 bg-blue-50 border-2 border-blue-200 rounded-lg">
              <p className="text-xs font-bold text-blue-900 mb-2">🧪 Test Mode</p>
              <p className="text-xs text-blue-800 mb-2">Use these test cards:</p>
              <div className="space-y-1">
                <p className="text-xs font-mono text-blue-900">Card: 4111 1111 1111 1111</p>
                <p className="text-xs font-mono text-blue-900">CVV: Any 3 digits</p>
                <p className="text-xs font-mono text-blue-900">Expiry: Any future date</p>
              </div>
            </div>
          </motion.div>

          {/* Recent Donations */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-lg shadow-lg p-6 border-2 border-gray-200"
          >
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Recent Donations</h2>
            
            <div className="space-y-4 max-h-[500px] overflow-y-auto">
              {donations.length > 0 ? (
                donations.slice(0, 10).map((donation) => (
                  <div
                    key={donation.id}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border-2 border-gray-100 hover:border-red-200 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-red-600 to-red-700 rounded-full flex items-center justify-center text-white font-bold shadow-lg">
                        {donation.first_name?.[0]}{donation.last_name?.[0]}
                      </div>
                      <div>
                        <p className="font-bold text-gray-900 text-sm">
                          {donation.first_name} {donation.last_name}
                        </p>
                        {donation.purpose && (
                          <p className="text-xs text-gray-600 font-medium">{donation.purpose}</p>
                        )}
                        <p className="text-xs text-gray-500">
                          {new Date(donation.created_at).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric'
                          })}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-green-600 text-lg">
                        ₹{donation.amount?.toLocaleString()}
                      </p>
                      <p className={`text-xs font-medium ${
                        donation.status === 'completed' ? 'text-green-600' : 
                        donation.status === 'pending' ? 'text-yellow-600' : 
                        'text-red-600'
                      }`}>
                        {donation.status}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <svg className="w-16 h-16 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <p className="font-medium">No donations yet</p>
                  <p className="text-sm mt-2">Be the first to contribute!</p>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </DashboardLayout>
  );
}
