import { motion } from 'framer-motion';

export default function AlumniCard({ alumni, onConnect }) {
  return (
    <motion.div
      whileHover={{ y: -5 }}
      className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all overflow-hidden"
    >
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 h-24"></div>
      <div className="px-6 pb-6">
        <div className="-mt-12 mb-4">
          <div className="w-24 h-24 bg-white rounded-2xl shadow-xl flex items-center justify-center text-5xl border-4 border-white">
            {alumni.avatar}
          </div>
        </div>
        
        <h3 className="text-xl font-bold text-gray-900 mb-1">{alumni.name}</h3>
        <p className="text-blue-600 font-semibold mb-2">{alumni.position}</p>
        <p className="text-gray-600 text-sm mb-1">{alumni.company}</p>
        <p className="text-gray-500 text-sm mb-3 flex items-center">
          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
          </svg>
          {alumni.location}
        </p>

        <div className="flex flex-wrap gap-2 mb-4">
          {alumni.skills?.slice(0, 3).map((skill) => (
            <span key={skill} className="px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-xs font-medium">
              {skill}
            </span>
          ))}
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-gray-100">
          <span className="text-sm text-gray-500">
            <span className="font-semibold text-gray-900">{alumni.connections}</span> connections
          </span>
          <button
            onClick={() => onConnect(alumni.id)}
            className="px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-semibold hover:shadow-lg transition-all text-sm"
          >
            Connect
          </button>
        </div>
      </div>
    </motion.div>
  );
}
