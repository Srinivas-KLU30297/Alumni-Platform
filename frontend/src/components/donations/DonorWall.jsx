import { motion } from 'framer-motion';

export default function DonorWall({ donors }) {
  return (
    <div className="bg-white rounded-2xl shadow-lg p-8">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-2xl font-bold text-gray-900">Wall of Honor</h3>
        <span className="text-sm text-gray-600">Top Contributors</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        {donors.map((donor, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.1 }}
            className="text-center"
          >
            <div className="w-20 h-20 bg-gradient-to-br from-yellow-100 to-orange-100 rounded-full flex items-center justify-center text-4xl mx-auto mb-3 border-4 border-yellow-400">
              {donor.avatar}
            </div>
            <h4 className="font-bold text-gray-900 mb-1">{donor.name}</h4>
            <p className="text-lg font-bold text-yellow-600">₹{(donor.amount / 1000).toFixed(0)}K</p>
            <p className="text-xs text-gray-500">{donor.date}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
