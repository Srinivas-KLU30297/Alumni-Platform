import { motion } from 'framer-motion';

export default function ProfileView({ user }) {
  const stats = [
    { label: "Connections", value: "234", icon: "🤝" },
    { label: "Posts", value: "45", icon: "💬" },
    { label: "Events", value: "12", icon: "📅" },
    { label: "Jobs Applied", value: "8", icon: "💼" }
  ];

  return (
    <div className="space-y-6">
      {/* Profile Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl shadow-lg overflow-hidden"
      >
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 h-32"></div>
        <div className="px-8 pb-8">
          <div className="-mt-16 mb-4">
            <div className="w-32 h-32 bg-gradient-to-br from-green-400 to-blue-500 rounded-2xl shadow-2xl flex items-center justify-center text-white font-bold text-5xl border-4 border-white">
              {user?.firstName?.[0]}{user?.lastName?.[0]}
            </div>
          </div>

          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            {user?.firstName} {user?.lastName}
          </h2>
          <p className="text-blue-600 font-semibold text-lg mb-1">{user?.currentPosition}</p>
          <p className="text-gray-600 mb-2">{user?.currentCompany}</p>
          <p className="text-gray-500 flex items-center">
            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            </svg>
            {user?.location}
          </p>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white rounded-2xl shadow-lg p-6 text-center"
          >
            <div className="text-3xl mb-2">{stat.icon}</div>
            <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
            <div className="text-sm text-gray-600">{stat.label}</div>
          </motion.div>
        ))}
      </div>

      {/* About */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl shadow-lg p-8"
      >
        <h3 className="text-xl font-bold text-gray-900 mb-4">About</h3>
        <p className="text-gray-600 leading-relaxed">{user?.bio}</p>
      </motion.div>
    </div>
  );
}
