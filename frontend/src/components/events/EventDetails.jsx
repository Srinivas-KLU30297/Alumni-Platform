export default function EventDetails({ event }) {
  return (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6 text-white text-center">
        <div className="w-24 h-24 bg-white rounded-2xl flex items-center justify-center text-5xl mx-auto mb-4">
          {event.image}
        </div>
        <h3 className="text-xl font-bold mb-2">{event.title}</h3>
        <span className="px-4 py-1 bg-white bg-opacity-20 rounded-full text-sm font-medium">
          {event.type}
        </span>
      </div>

      <div className="p-6 space-y-4">
        <div>
          <h4 className="text-sm font-semibold text-gray-700 mb-2 flex items-center">
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            Date & Time
          </h4>
          <p className="text-gray-900 font-medium">{event.date}</p>
          <p className="text-gray-600 text-sm">{event.time}</p>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-gray-700 mb-2 flex items-center">
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            </svg>
            Location
          </h4>
          <p className="text-gray-900 font-medium">{event.venue}</p>
          <p className="text-gray-600 text-sm">{event.location}</p>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-gray-700 mb-2">Registration Fee</h4>
          <p className="text-gray-900 font-bold text-lg">{event.registrationFee}</p>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-gray-700 mb-2">Attendees</h4>
          <p className="text-gray-900"><span className="font-bold text-2xl">{event.attendees}</span> registered</p>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-gray-700 mb-2">Organized by</h4>
          <p className="text-gray-900">{event.organizer}</p>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-gray-700 mb-2">About</h4>
          <p className="text-gray-600 text-sm leading-relaxed">{event.description}</p>
        </div>

        <button className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 px-4 rounded-xl font-semibold hover:shadow-lg transition-all mb-2">
          Register Now
        </button>
        <button className="w-full border-2 border-gray-300 text-gray-700 py-3 px-4 rounded-xl font-semibold hover:bg-gray-50 transition-all">
          Add to Calendar
        </button>
      </div>
    </div>
  );
}
