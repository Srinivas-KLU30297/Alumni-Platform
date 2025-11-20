import { useState } from 'react';

export default function Analytics() {
  const [timeframe, setTimeframe] = useState('week');

  const metrics = {
    pageViews: 45234,
    uniqueVisitors: 12456,
    avgSessionDuration: '5m 32s',
    bounceRate: '34.5%'
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Analytics Dashboard</h2>
        <select
          value={timeframe}
          onChange={(e) => setTimeframe(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
        >
          <option value="day">Today</option>
          <option value="week">This Week</option>
          <option value="month">This Month</option>
          <option value="year">This Year</option>
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard title="Page Views" value={metrics.pageViews.toLocaleString()} icon="👁️" />
        <MetricCard title="Unique Visitors" value={metrics.uniqueVisitors.toLocaleString()} icon="👤" />
        <MetricCard title="Avg Session" value={metrics.avgSessionDuration} icon="⏱️" />
        <MetricCard title="Bounce Rate" value={metrics.bounceRate} icon="📊" />
      </div>

      <div className="bg-white rounded-2xl shadow-lg p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-4">Traffic Overview</h3>
        <div className="h-64 flex items-center justify-center text-gray-500">
          Chart visualization would go here (integrate Chart.js or Recharts)
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4">Top Pages</h3>
          <div className="space-y-3">
            {[
              { page: '/dashboard', views: 12345 },
              { page: '/jobs', views: 8976 },
              { page: '/alumni', views: 7654 },
              { page: '/events', views: 5432 }
            ].map((item, index) => (
              <div key={index} className="flex justify-between items-center">
                <span className="text-gray-700">{item.page}</span>
                <span className="font-semibold text-gray-900">{item.views.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4">User Locations</h3>
          <div className="space-y-3">
            {[
              { location: 'India', users: 18234 },
              { location: 'United States', users: 4567 },
              { location: 'United Kingdom', users: 2345 },
              { location: 'Canada', users: 1234 }
            ].map((item, index) => (
              <div key={index} className="flex justify-between items-center">
                <span className="text-gray-700">{item.location}</span>
                <span className="font-semibold text-gray-900">{item.users.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function MetricCard({ title, value, icon }) {
  return (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <div className="flex items-center justify-between mb-2">
        <span className="text-2xl">{icon}</span>
      </div>
      <h3 className="text-3xl font-bold text-gray-900 mb-1">{value}</h3>
      <p className="text-gray-600 text-sm">{title}</p>
    </div>
  );
}
