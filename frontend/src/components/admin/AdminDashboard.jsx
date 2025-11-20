import { motion } from 'framer-motion';
import { useState } from 'react';

export default function AdminDashboard() {
  const [stats] = useState({
    totalUsers: 25432,
    activeJobs: 456,
    upcomingEvents: 34,
    totalDonations: 1700000,
    newRegistrations: 156,
    jobApplications: 892
  });

  const recentActivities = [
    { user: 'Rajesh Kumar', action: 'posted a new job', time: '2 hours ago', icon: '💼' },
    { user: 'Priya Sharma', action: 'created an event', time: '4 hours ago', icon: '📅' },
    { user: 'Amit Patel', action: 'made a donation', time: '6 hours ago', icon: '💰' },
    { user: 'Sneha Reddy', action: 'joined the platform', time: '8 hours ago', icon: '👋' }
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard
          title="Total Users"
          value={stats.totalUsers.toLocaleString()}
          icon="👥"
          color="from-blue-500 to-blue-600"
          change="+12%"
        />
        <StatCard
          title="Active Jobs"
          value={stats.activeJobs}
          icon="💼"
          color="from-green-500 to-green-600"
          change="+8%"
        />
        <StatCard
          title="Upcoming Events"
          value={stats.upcomingEvents}
          icon="📅"
          color="from-purple-500 to-purple-600"
          change="+5%"
        />
        <StatCard
          title="Total Donations"
          value={`₹${(stats.totalDonations / 100000).toFixed(1)}L`}
          icon="💰"
          color="from-yellow-500 to-yellow-600"
          change="+23%"
        />
        <StatCard
          title="New Registrations"
          value={stats.newRegistrations}
          icon="✨"
          color="from-pink-500 to-pink-600"
          change="+15%"
        />
        <StatCard
          title="Job Applications"
          value={stats.jobApplications}
          icon="📝"
          color="from-indigo-500 to-indigo-600"
          change="+18%"
        />
      </div>

      <div className="bg-white rounded-2xl shadow-lg p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-6">Recent Activities</h3>
        <div className="space-y-4">
          {recentActivities.map((activity, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="flex items-center space-x-4 p-4 rounded-xl hover:bg-gray-50"
            >
              <div className="text-3xl">{activity.icon}</div>
              <div className="flex-1">
                <p className="text-gray-900">
                  <span className="font-semibold">{activity.user}</span>{' '}
                  <span className="text-gray-600">{activity.action}</span>
                </p>
                <p className="text-sm text-gray-500">{activity.time}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, color, change }) {
  return (
    <motion.div
      whileHover={{ y: -5 }}
      className="bg-white rounded-2xl shadow-lg p-6"
    >
      <div className="flex items-start justify-between mb-4">
        <div className={`w-12 h-12 bg-gradient-to-br ${color} rounded-xl flex items-center justify-center text-2xl`}>
          {icon}
        </div>
        <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">
          {change}
        </span>
      </div>
      <h3 className="text-3xl font-bold text-gray-900 mb-1">{value}</h3>
      <p className="text-gray-600 text-sm">{title}</p>
    </motion.div>
  );
}
