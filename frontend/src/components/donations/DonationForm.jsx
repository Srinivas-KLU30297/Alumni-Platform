import { useState } from 'react';
import { motion } from 'framer-motion';

export default function DonationForm({ onSubmit }) {
  const [amount, setAmount] = useState('');
  const [customAmount, setCustomAmount] = useState('');
  const [campaign, setCampaign] = useState('');

  const suggestedAmounts = [1000, 5000, 10000, 25000, 50000];

  const handleSubmit = (e) => {
    e.preventDefault();
    const finalAmount = amount === 'custom' ? customAmount : amount;
    onSubmit({ amount: finalAmount, campaign });
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-white rounded-2xl shadow-lg p-6"
    >
      <h3 className="text-2xl font-bold text-gray-900 mb-6">Make a Donation</h3>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-3">Select Amount</label>
          <div className="grid grid-cols-2 gap-3">
            {suggestedAmounts.map((amt) => (
              <button
                key={amt}
                type="button"
                onClick={() => setAmount(amt)}
                className={`py-3 px-4 rounded-xl font-semibold transition-all ${
                  amount === amt
                    ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg'
                    : 'bg-gray-100 text-gray-900 hover:bg-gray-200'
                }`}
              >
                ₹{(amt / 1000).toFixed(0)}K
              </button>
            ))}
            <button
              type="button"
              onClick={() => setAmount('custom')}
              className={`col-span-2 py-3 px-4 rounded-xl font-semibold transition-all ${
                amount === 'custom'
                  ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg'
                  : 'bg-gray-100 text-gray-900 hover:bg-gray-200'
              }`}
            >
              Custom Amount
            </button>
          </div>
        </div>

        {amount === 'custom' && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
          >
            <label className="block text-sm font-semibold text-gray-700 mb-2">Enter Amount (₹)</label>
            <input
              type="number"
              value={customAmount}
              onChange={(e) => setCustomAmount(e.target.value)}
              placeholder="Enter custom amount"
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500"
            />
          </motion.div>
        )}

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Select Campaign</label>
          <select
            value={campaign}
            onChange={(e) => setCampaign(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500"
            required
          >
            <option value="">Choose a campaign</option>
            <option value="scholarship">Student Scholarship Fund</option>
            <option value="infrastructure">Infrastructure Development</option>
            <option value="research">Research & Innovation</option>
            <option value="sports">Sports & Recreation</option>
          </select>
        </div>

        <button
          type="submit"
          className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-4 px-4 rounded-xl font-bold text-lg hover:shadow-xl transition-all"
        >
          Proceed to Payment
        </button>
      </form>
    </motion.div>
  );
}
