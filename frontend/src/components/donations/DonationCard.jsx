import { motion } from 'framer-motion';

export default function DonationCard({ campaign, index }) {
  const percentage = (campaign.raised / campaign.goal) * 100;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all overflow-hidden"
    >
      <div className={`bg-gradient-to-r ${campaign.color} p-6 text-white`}>
        <div className="text-5xl mb-3">{campaign.image}</div>
        <h4 className="text-xl font-bold mb-2">{campaign.title}</h4>
        <p className="text-sm text-white text-opacity-90">{campaign.description}</p>
      </div>
      
      <div className="p-6">
        <div className="mb-4">
          <div className="flex justify-between text-sm mb-2">
            <span className="font-semibold text-gray-900">
              ₹{(campaign.raised / 1000).toFixed(0)}K raised
            </span>
            <span className="text-gray-600">
              Goal: ₹{(campaign.goal / 1000).toFixed(0)}K
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${percentage}%` }}
              transition={{ duration: 1, delay: index * 0.1 }}
              className={`h-full bg-gradient-to-r ${campaign.color} rounded-full`}
            />
          </div>
          <div className="text-sm text-gray-600 mt-2">{percentage.toFixed(0)}% funded</div>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-gray-100">
          <span className="text-sm text-gray-600">{campaign.donors} donors</span>
          <button className="px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-semibold hover:shadow-lg transition-all text-sm">
            Donate Now
          </button>
        </div>
      </div>
    </motion.div>
  );
}
