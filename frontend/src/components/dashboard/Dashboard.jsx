import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import StatsCard from './StatsCard';
import RecentActivity from './RecentActivity';

export default function Dashboard() {
  const navigate = useNavigate();

  const stats = [
    { label: "Connections", value: "234", icon: "🤝", color: "from-blue-500 to-blue-600" },
    { label: "Events Attended", value: "12", icon: "📅", color: "from-purple-500 to-purple-600" },
    { label: "Job Applications", value: "8", icon: "💼", color: "from-green-500 to-green-600" },
    { label: "Posts", value: "45", icon: "💬", color: "from-pink-500 to-pink-600" }
  ];

  const recentActivities = [
    { type: "connection", user: "Rajesh Kumar", action: "accepted your connection request", time: "2 hours ago", avatar: "👨‍💼" },
    { type: "job", user: "TechCorp", action: "posted a new job opening", time: "5 hours ago", avatar: "💼" },
    { type: "event", user: "Alumni Meetup", action: "new event in your area", time: "1 day ago", avatar: "📅" },
    { type: "post", user: "Priya Sharma", action: "shared a post", time: "2 days ago", avatar: "👩‍💼" }
  ];

  return (
    <div className="space-y-8">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <StatsCard key={stat.label} {...stat} index={index} />
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <QuickActionCard
          title="Find Alumni"
          description="Connect with fellow graduates"
          icon="👥"
          color="from-blue-600 to-blue-700"
          onClick={() => navigate('/alumni')}
        />
        <QuickActionCard
          title="Browse Jobs"
          description="Explore career opportunities"
          icon="💼"
          color="from-purple-600 to-purple-700"
          onClick={() => navigate('/jobs')}
        />
        <QuickActionCard
          title="Upcoming Events"
          description="Join meetups and reunions"
          icon="📅"
          color="from-pink-600 to-pink-700"
          onClick={() => navigate('/events')}
        />
      </div>

      {/* Recent Activity */}
      <RecentActivity activities={recentActivities} />
    </div>
  );
}

function QuickActionCard({ title, description, icon, color, onClick }) {
  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={`bg-gradient-to-r ${color} text-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all text-left`}
    >
      <div className="flex items-center justify-between mb-4">
        <span className="text-4xl">{icon}</span>
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
        </svg>
      </div>
      <h3 className="text-xl font-bold mb-2">{title}</h3>
      <p className="text-white text-opacity-90">{description}</p>
    </motion.button>
  );
}
