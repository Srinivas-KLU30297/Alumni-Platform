import { motion } from 'framer-motion';
import { useConnectionRequests } from '../hooks/useConnectionRequests';
import { useNavigate } from 'react-router-dom';

export default function ConnectionNotificationFAB() {
  const { pendingCount } = useConnectionRequests();
  const navigate = useNavigate();

  if (pendingCount === 0) return null;

  return (
    <motion.button
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.9 }}
      onClick={() => navigate('/connection-requests')}
      className="fixed bottom-6 right-6 z-50 bg-red-600 text-white rounded-full w-16 h-16 flex items-center justify-center shadow-2xl hover:bg-red-700 transition-all"
    >
      <div className="relative">
        <span className="text-2xl">🔔</span>
        <span className="absolute -top-2 -right-2 bg-white text-red-600 text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center animate-pulse">
          {pendingCount}
        </span>
      </div>
    </motion.button>
  );
}
