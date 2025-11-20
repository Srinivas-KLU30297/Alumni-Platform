import { motion } from 'framer-motion';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function JobBoardPage() {
  const navigate = useNavigate();
  const [selectedJob, setSelectedJob] = useState(null);

  const jobs = [
    {
      id: 1,
      title: "Senior Software Engineer",
      company: "Microsoft",
      logo: "🏢",
      location: "Bangalore, India",
      type: "Full-time",
      salary: "₹25-35 LPA",
      experience: "5-8 years",
      skills: ["React", "Node.js", "AWS", "Docker"],
      postedBy: "Rajesh Kumar",
      postedDate: "2 days ago",
      applicants: 45,
      description: "We are looking for an experienced software engineer to join our cloud platforms team...",
      remote: true
    },
    {
      id: 2,
      title: "Product Manager",
      company: "Google",
      logo: "🔷",
      location: "Hyderabad, India",
      type: "Full-time",
      salary: "₹30-45 LPA",
      experience: "3-5 years",
      skills: ["Product Strategy", "Analytics", "Agile", "UX"],
      postedBy: "Priya Sharma",
      postedDate: "1 week ago",
      applicants: 67,
      description: "Join our product team to build innovative solutions for millions of users...",
      remote: false
    },
    {
      id: 3,
      title: "Data Scientist",
      company: "Amazon",
      logo: "📦",
      location: "Seattle, USA",
      type: "Full-time",
      salary: "$120k-160k",
      experience: "2-4 years",
      skills: ["Python", "Machine Learning", "SQL", "TensorFlow"],
      postedBy: "Sneha Reddy",
      postedDate: "3 days ago",
      applicants: 89,
      description: "Work on cutting-edge ML models to enhance customer experience...",
      remote: true
    },
    {
      id: 4,
      title: "DevOps Engineer",
      company: "Netflix",
      logo: "🎬",
      location: "Los Angeles, USA",
      type: "Full-time",
      salary: "$130k-180k",
      experience: "4-7 years",
      skills: ["Kubernetes", "CI/CD", "AWS", "Terraform"],
      postedBy: "Amit Patel",
      postedDate: "5 days ago",
      applicants: 34,
      description: "Help us scale our infrastructure to serve 200+ million subscribers...",
      remote: true
    },
    {
      id: 5,
      title: "Frontend Developer",
      company: "Atlassian",
      logo: "⚡",
      location: "Sydney, Australia",
      type: "Full-time",
      salary: "AUD 100k-140k",
      experience: "2-5 years",
      skills: ["React", "TypeScript", "CSS", "GraphQL"],
      postedBy: "Vikram Singh",
      postedDate: "1 day ago",
      applicants: 56,
      description: "Build beautiful, performant interfaces for millions of developers...",
      remote: true
    },
    {
      id: 6,
      title: "Backend Engineer Intern",
      company: "Stripe",
      logo: "💳",
      location: "San Francisco, USA",
      type: "Internship",
      salary: "$8k/month",
      experience: "0-1 years",
      skills: ["Java", "Spring Boot", "PostgreSQL", "Redis"],
      postedBy: "Anjali Gupta",
      postedDate: "4 days ago",
      applicants: 123,
      description: "6-month internship building payment infrastructure...",
      remote: false
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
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
                <h1 className="text-2xl font-bold text-gray-900">Job Board</h1>
                <p className="text-sm text-gray-600">Exclusive opportunities from KL alumni</p>
              </div>
            </div>
            <button className="px-6 py-2 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-lg font-semibold hover:shadow-lg transition-all">
              Post a Job
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Job List */}
          <div className="lg:col-span-2 space-y-4">
            {jobs.map((job, index) => (
              <motion.div
                key={job.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                onClick={() => setSelectedJob(job)}
                className={`bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all p-6 cursor-pointer ${selectedJob?.id === job.id ? 'ring-2 ring-red-500' : ''
                  }`}
              >
                <div className="flex items-start space-x-4">
                  <div className="w-16 h-16 bg-gradient-to-br from-red-50 to-red-100 rounded-2xl flex items-center justify-center text-3xl flex-shrink-0">
                    {job.logo}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className="text-xl font-bold text-gray-900 mb-1">{job.title}</h3>
                        <p className="text-red-600 font-semibold">{job.company}</p>
                      </div>
                      {job.remote && (
                        <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">
                          Remote
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-3 mb-3 text-sm text-gray-600">
                      <span className="flex items-center">
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        </svg>
                        {job.location}
                      </span>
                      <span className="flex items-center">
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        {job.type}
                      </span>
                      <span className="flex items-center">
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        {job.salary}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-2 mb-3">
                      {job.skills.map((skill) => (
                        <span key={skill} className="px-3 py-1 bg-red-50 text-red-600 rounded-full text-xs font-medium">
                          {skill}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                      <span className="text-sm text-gray-500">
                        Posted by <span className="font-semibold text-gray-900">{job.postedBy}</span> • {job.postedDate}
                      </span>
                      <span className="text-sm text-gray-500">{job.applicants} applicants</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Job Details Sidebar */}
          <div className="lg:col-span-1">
            {selectedJob ? (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-white rounded-2xl shadow-lg p-6 sticky top-24"
              >
                <div className="text-center mb-6">
                  <div className="w-20 h-20 bg-gradient-to-br from-red-50 to-red-100 rounded-2xl flex items-center justify-center text-4xl mx-auto mb-4">
                    {selectedJob.logo}
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">{selectedJob.title}</h3>
                  <p className="text-red-600 font-semibold mb-1">{selectedJob.company}</p>
                  <p className="text-gray-500 text-sm">{selectedJob.location}</p>
                </div>

                <div className="space-y-4 mb-6">
                  <div>
                    <h4 className="text-sm font-semibold text-gray-700 mb-2">Salary Range</h4>
                    <p className="text-gray-900 font-bold text-lg">{selectedJob.salary}</p>
                  </div>

                  <div>
                    <h4 className="text-sm font-semibold text-gray-700 mb-2">Experience Required</h4>
                    <p className="text-gray-900">{selectedJob.experience}</p>
                  </div>

                  <div>
                    <h4 className="text-sm font-semibold text-gray-700 mb-2">Job Type</h4>
                    <p className="text-gray-900">{selectedJob.type}</p>
                  </div>

                  <div>
                    <h4 className="text-sm font-semibold text-gray-700 mb-2">Required Skills</h4>
                    <div className="flex flex-wrap gap-2">
                      {selectedJob.skills.map((skill) => (
                        <span key={skill} className="px-3 py-1 bg-red-50 text-red-600 rounded-full text-xs font-medium">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="text-sm font-semibold text-gray-700 mb-2">Description</h4>
                    <p className="text-gray-600 text-sm">{selectedJob.description}</p>
                  </div>
                </div>

                <button className="w-full bg-gradient-to-r from-red-600 to-red-700 text-white py-3 px-4 rounded-xl font-semibold hover:shadow-lg transition-all mb-3">
                  Apply Now
                </button>
                <button className="w-full border-2 border-gray-300 text-gray-700 py-3 px-4 rounded-xl font-semibold hover:bg-gray-50 transition-all">
                  Save Job
                </button>
              </motion.div>
            ) : (
              <div className="bg-white rounded-2xl shadow-lg p-6 sticky top-24 text-center">
                <div className="w-20 h-20 bg-gray-100 rounded-2xl flex items-center justify-center text-4xl mx-auto mb-4">
                  💼
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Select a Job</h3>
                <p className="text-gray-600 text-sm">Click on any job to view details</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
