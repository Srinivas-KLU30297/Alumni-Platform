import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';

export default function LandingPage() {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [imageError, setImageError] = useState(false);

  const features = [
    {
      icon: '👥',
      title: 'Alumni Directory',
      description: 'Connect with thousands of KL alumni worldwide'
    },
    {
      icon: '💼',
      title: 'Job Board',
      description: 'Exclusive job opportunities from alumni network'
    },
    {
      icon: '📅',
      title: 'Events & Reunions',
      description: 'Stay updated with alumni events and meetups'
    },
    {
      icon: '💬',
      title: 'Social Feed',
      description: 'Share achievements and stay connected'
    }
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="bg-black shadow-2xl sticky top-0 z-50 border-b-2 border-red-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            {/* Logo */}
            <div className="flex items-center space-x-3 cursor-pointer" onClick={() => navigate('/')}>
              <img 
                src="/kl-logo.png" 
                alt="KL University" 
                className="w-12 h-12 object-contain"
              />
              <div>
                <h1 className="text-2xl font-bold text-white">KL Alumni</h1>
                <p className="text-xs text-red-500">Connect. Grow. Succeed.</p>
              </div>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-4">
              <button
                onClick={() => navigate('/login')}
                className="px-6 py-2 text-white font-semibold hover:text-red-500 transition-colors"
              >
                Sign In
              </button>
              <button
                onClick={() => navigate('/register')}
                className="px-6 py-3 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-xl font-semibold hover:shadow-lg hover:shadow-red-500/50 transition-all"
              >
                Get Started
              </button>
            </div>

            {/* Mobile menu button */}
            <div className="md:hidden">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 rounded-lg text-white hover:bg-gray-900"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  {mobileMenuOpen ? (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  ) : (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  )}
                </svg>
              </button>
            </div>
          </div>

          {/* Mobile menu */}
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="md:hidden py-4 space-y-3"
            >
              <button
                onClick={() => {
                  navigate('/login');
                  setMobileMenuOpen(false);
                }}
                className="block w-full text-left px-4 py-2 text-white font-semibold hover:bg-gray-900 rounded-lg"
              >
                Sign In
              </button>
              <button
                onClick={() => {
                  navigate('/register');
                  setMobileMenuOpen(false);
                }}
                className="block w-full px-4 py-3 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-xl font-semibold text-center"
              >
                Get Started
              </button>
            </motion.div>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h1 className="text-5xl md:text-6xl font-bold text-black mb-6">
              Welcome to{' '}
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-red-600 to-black">
                KL Alumni Network
              </span>
            </h1>
            <p className="text-xl text-gray-700 mb-8">
              Connect with thousands of KL University alumni, explore career opportunities, 
              and stay engaged with your alma mater.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <button
                onClick={() => navigate('/register')}
                className="px-8 py-4 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-xl font-semibold text-lg hover:shadow-2xl hover:shadow-red-500/50 transition-all transform hover:scale-105"
              >
                Join Now - It's Free!
              </button>
              <button
                onClick={() => navigate('/login')}
                className="px-8 py-4 border-2 border-black text-black rounded-xl font-semibold text-lg hover:bg-black hover:text-white transition-all"
              >
                Sign In
              </button>
            </div>
            
            {/* Stats */}
            <div className="grid grid-cols-3 gap-6 mt-12">
              <div>
                <h3 className="text-3xl font-bold text-red-600">10K+</h3>
                <p className="text-gray-700">Alumni</p>
              </div>
              <div>
                <h3 className="text-3xl font-bold text-black">500+</h3>
                <p className="text-gray-700">Jobs Posted</p>
              </div>
              <div>
                <h3 className="text-3xl font-bold text-red-600">100+</h3>
                <p className="text-gray-700">Events</p>
              </div>
            </div>
          </motion.div>

          {/* Right Content - Hero Image with heroki-logo */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative"
          >
            <div className="relative w-full h-96 rounded-3xl overflow-hidden shadow-2xl border-4 border-black bg-gradient-to-br from-gray-100 to-gray-200">
              {!imageError ? (
                <img 
                  src="/heroki-logo.jpg" 
                  alt="KL University" 
                  className="w-full h-full object-cover"
                  onError={() => setImageError(true)}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <div className="text-center p-8">
                    <img 
                      src="/kl-logo.png" 
                      alt="KL University" 
                      className="w-32 h-32 object-contain mx-auto mb-4"
                    />
                    <h3 className="text-3xl font-bold text-gray-800 mb-2">KL University</h3>
                    <p className="text-gray-600">Alumni Network Platform</p>
                  </div>
                </div>
              )}
              <div className="absolute -bottom-6 -right-6 w-32 h-32 bg-red-600 rounded-full opacity-40 animate-blob"></div>
              <div className="absolute -top-6 -left-6 w-32 h-32 bg-black rounded-full opacity-40 animate-blob animation-delay-2000"></div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Features Section */}
      <div className="bg-gray-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-black mb-4">
              Everything you need to stay connected
            </h2>
            <p className="text-xl text-gray-700">
              Powerful features to help you network, grow, and succeed
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl hover:shadow-red-500/30 transition-all cursor-pointer transform hover:-translate-y-2 border-2 border-transparent hover:border-red-600"
              >
                <div className="text-5xl mb-4">{feature.icon}</div>
                <h3 className="text-xl font-bold text-black mb-2">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="bg-gradient-to-r from-black to-red-900 rounded-3xl p-12 text-center text-white shadow-2xl">
          <h2 className="text-4xl font-bold mb-4">Ready to reconnect?</h2>
          <p className="text-xl mb-8 opacity-90">
            Join thousands of KL alumni who are already part of our vibrant community
          </p>
          <button
            onClick={() => navigate('/register')}
            className="px-12 py-4 bg-white text-red-600 rounded-xl font-bold text-lg hover:shadow-2xl transition-all transform hover:scale-105"
          >
            Create Your Free Account
          </button>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-black text-white py-12 border-t-4 border-red-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <div className="flex items-center space-x-3 mb-4">
                <img 
                  src="/herokl-logo.png" 
                  alt="KL University" 
                  className="w-10 h-10 object-contain"
                />
                <h3 className="text-xl font-bold">KL Alumni</h3>
              </div>
              <p className="text-gray-400">
                Connecting KL University alumni worldwide since 2010
              </p>
            </div>
            <div>
              <h4 className="font-bold mb-4 text-red-500">Quick Links</h4>
              <ul className="space-y-2 text-gray-400">
                <li><button onClick={() => navigate('/login')} className="hover:text-red-500 transition-colors">Sign In</button></li>
                <li><button onClick={() => navigate('/register')} className="hover:text-red-500 transition-colors">Register</button></li>
                <li><a href="#" className="hover:text-red-500 transition-colors">About Us</a></li>
                <li><a href="#" className="hover:text-red-500 transition-colors">Contact</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4 text-red-500">Contact</h4>
              <p className="text-gray-400">
                KL University<br />
                Vaddeswaram, Guntur<br />
                Andhra Pradesh, India<br />
                <a href="mailto:alumni@klu.edu.in" className="hover:text-red-500 transition-colors">alumni@klu.edu.in</a>
              </p>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>© 2025 KL Alumni Platform. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
