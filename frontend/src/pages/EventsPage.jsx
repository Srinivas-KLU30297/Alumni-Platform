import { motion } from 'framer-motion';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function EventsPage() {
  const navigate = useNavigate();
  const [viewMode, setViewMode] = useState('upcoming');
  const [selectedEvent, setSelectedEvent] = useState(null);

  const events = [
    {
      id: 1,
      title: "Tech Alumni Meetup 2025",
      date: "March 15, 2025",
      time: "6:00 PM - 9:00 PM",
      location: "Bangalore, India",
      venue: "Microsoft Office, Manyata Tech Park",
      type: "Networking",
      attendees: 156,
      image: "🎉",
      organizer: "Rajesh Kumar",
      description: "Join us for an evening of networking with tech alumni. Share experiences, make connections, and explore collaboration opportunities.",
      isVirtual: false,
      registrationFee: "Free",
      tags: ["Technology", "Networking", "Career"]
    },
    {
      id: 2,
      title: "Alumni Reunion Gala",
      date: "April 20, 2025",
      time: "5:00 PM - 11:00 PM",
      location: "Vijayawada, India",
      venue: "KL University Campus",
      type: "Reunion",
      attendees: 450,
      image: "🎓",
      organizer: "Alumni Association",
      description: "Annual alumni reunion celebrating 15 years of KL University. Reconnect with old friends, meet faculty, and celebrate achievements.",
      isVirtual: false,
      registrationFee: "₹500",
      tags: ["Reunion", "Celebration", "Campus"]
    },
    {
      id: 3,
      title: "Career Workshop: Breaking into Tech",
      date: "March 25, 2025",
      time: "2:00 PM - 5:00 PM",
      location: "Online",
      venue: "Zoom",
      type: "Workshop",
      attendees: 234,
      image: "💼",
      organizer: "Priya Sharma",
      description: "Expert-led workshop on breaking into top tech companies. Resume tips, interview prep, and networking strategies.",
      isVirtual: true,
      registrationFee: "Free",
      tags: ["Career", "Workshop", "Technology"]
    },
    {
      id: 4,
      title: "Startup Pitch Night",
      date: "April 5, 2025",
      time: "7:00 PM - 10:00 PM",
      location: "Hyderabad, India",
      venue: "T-Hub, Raidurg",
      type: "Professional",
      attendees: 89,
      image: "🚀",
      organizer: "Amit Patel",
      description: "Watch KL alumni pitch their startups to investors. Network with entrepreneurs and explore investment opportunities.",
      isVirtual: false,
      registrationFee: "₹300",
      tags: ["Startup", "Entrepreneurship", "Networking"]
    },
    {
      id: 5,
      title: "Sports Day & Family Picnic",
      date: "May 10, 2025",
      time: "9:00 AM - 6:00 PM",
      location: "Vijayawada, India",
      venue: "KL Sports Complex",
      type: "Social",
      attendees: 320,
      image: "⚽",
      organizer: "Sports Committee",
      description: "Family-friendly sports day with cricket, badminton, and fun activities. Bring your family for a day of fun!",
      isVirtual: false,
      registrationFee: "₹200 per family",
      tags: ["Sports", "Family", "Recreation"]
    },
    {
      id: 6,
      title: "Women in Tech Panel Discussion",
      date: "March 30, 2025",
      time: "4:00 PM - 6:00 PM",
      location: "Online",
      venue: "Google Meet",
      type: "Seminar",
      attendees: 178,
      image: "👩‍💻",
      organizer: "Sneha Reddy",
      description: "Inspiring panel discussion featuring successful women alumni in tech leadership roles.",
      isVirtual: true,
      registrationFee: "Free",
      tags: ["Technology", "Women", "Leadership"]
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate('/dashboard')}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Events & Reunions</h1>
                <p className="text-sm text-gray-600">Connect with alumni through exciting events</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setViewMode('upcoming')}
                className={`px-4 py-2 rounded-lg font-semibold transition-all ${viewMode === 'upcoming'
                    ? 'bg-red-600 text-white'
                    : 'text-gray-600 hover:bg-gray-100'
                  }`}
              >
                Upcoming
              </button>
              <button
                onClick={() => setViewMode('past')}
                className={`px-4 py-2 rounded-lg font-semibold transition-all ${viewMode === 'past'
                    ? 'bg-red-600 text-white'
                    : 'text-gray-600 hover:bg-gray-100'
                  }`}
              >
                Past Events
              </button>
              <button className="px-6 py-2 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-lg font-semibold hover:shadow-lg transition-all">
                Create Event
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {events.map((event, index) => (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                onClick={() => setSelectedEvent(event)}
                className={`bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all overflow-hidden cursor-pointer ${selectedEvent?.id === event.id ? 'ring-2 ring-red-500' : ''
                  }`}
              >
                <div className="bg-gradient-to-r from-red-600 to-red-700 p-6 text-white">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-4">
                      <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center text-4xl">
                        {event.image}
                      </div>
                      <div>
                        <h3 className="text-2xl font-bold mb-2">{event.title}</h3>
                        <div className="flex items-center space-x-4 text-sm text-red-100">
                          <span className="flex items-center">
                            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            {event.date}
                          </span>
                          <span className="flex items-center">
                            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            {event.time}
                          </span>
                        </div>
                      </div>
                    </div>
                    {event.isVirtual && (
                      <span className="px-3 py-1 bg-white bg-opacity-20 rounded-full text-xs font-medium">
                        Virtual
                      </span>
                    )}
                  </div>
                </div>

                <div className="p-6">
                  <div className="flex items-center text-gray-600 mb-4">
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    </svg>
                    <span>{event.venue}, {event.location}</span>
                  </div>

                  <p className="text-gray-600 mb-4 line-clamp-2">{event.description}</p>

                  <div className="flex flex-wrap gap-2 mb-4">
                    {event.tags.map((tag) => (
                      <span key={tag} className="px-3 py-1 bg-red-50 text-red-600 rounded-full text-xs font-medium">
                        {tag}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                    <div className="flex items-center space-x-4 text-sm text-gray-600">
                      <span className="flex items-center">
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                        {event.attendees} attending
                      </span>
                      <span className="font-semibold text-green-600">{event.registrationFee}</span>
                    </div>
                    <button className="px-6 py-2 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-lg font-semibold hover:shadow-lg transition-all">
                      Register
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="lg:col-span-1">
            {selectedEvent ? (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-white rounded-2xl shadow-lg overflow-hidden sticky top-24"
              >
                <div className="bg-gradient-to-r from-red-600 to-red-700 p-6 text-white text-center">
                  <div className="w-24 h-24 bg-white rounded-2xl flex items-center justify-center text-5xl mx-auto mb-4">
                    {selectedEvent.image}
                  </div>
                  <h3 className="text-xl font-bold mb-2">{selectedEvent.title}</h3>
                  <span className="px-4 py-1 bg-white bg-opacity-20 rounded-full text-sm font-medium">
                    {selectedEvent.type}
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
                    <p className="text-gray-900 font-medium">{selectedEvent.date}</p>
                    <p className="text-gray-600 text-sm">{selectedEvent.time}</p>
                  </div>

                  <div>
                    <h4 className="text-sm font-semibold text-gray-700 mb-2 flex items-center">
                      <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      </svg>
                      Location
                    </h4>
                    <p className="text-gray-900 font-medium">{selectedEvent.venue}</p>
                    <p className="text-gray-600 text-sm">{selectedEvent.location}</p>
                  </div>

                  <div>
                    <h4 className="text-sm font-semibold text-gray-700 mb-2">Registration Fee</h4>
                    <p className="text-gray-900 font-bold text-lg">{selectedEvent.registrationFee}</p>
                  </div>

                  <div>
                    <h4 className="text-sm font-semibold text-gray-700 mb-2">Attendees</h4>
                    <p className="text-gray-900"><span className="font-bold text-2xl">{selectedEvent.attendees}</span> registered</p>
                  </div>

                  <div>
                    <h4 className="text-sm font-semibold text-gray-700 mb-2">Organized by</h4>
                    <p className="text-gray-900">{selectedEvent.organizer}</p>
                  </div>

                  <div>
                    <h4 className="text-sm font-semibold text-gray-700 mb-2">About</h4>
                    <p className="text-gray-600 text-sm leading-relaxed">{selectedEvent.description}</p>
                  </div>

                  <button className="w-full bg-gradient-to-r from-red-600 to-red-700 text-white py-3 px-4 rounded-xl font-semibold hover:shadow-lg transition-all mb-2">
                    Register Now
                  </button>
                  <button className="w-full border-2 border-gray-300 text-gray-700 py-3 px-4 rounded-xl font-semibold hover:bg-gray-50 transition-all">
                    Add to Calendar
                  </button>
                </div>
              </motion.div>
            ) : (
              <div className="bg-white rounded-2xl shadow-lg p-6 sticky top-24 text-center">
                <div className="w-20 h-20 bg-gray-100 rounded-2xl flex items-center justify-center text-4xl mx-auto mb-4">
                  📅
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Select an Event</h3>
                <p className="text-gray-600 text-sm">Click on any event to view details</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
