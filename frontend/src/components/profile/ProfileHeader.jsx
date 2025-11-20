export default function ProfileHeader({ user, onEdit }) {
  return (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 h-32 relative">
        <button
          onClick={onEdit}
          className="absolute top-4 right-4 px-4 py-2 bg-white text-gray-900 rounded-lg font-semibold hover:shadow-lg transition-all"
        >
          Edit Profile
        </button>
      </div>
      <div className="px-8 pb-6">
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
    </div>
  );
}
