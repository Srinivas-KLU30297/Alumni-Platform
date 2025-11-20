import { motion } from 'framer-motion';

export default function JobDetails({ job }) {
  if (!job) {
    return (
      <div className="bg-white rounded-2xl shadow-lg p-6 sticky top-24 text-center">
        <div className="w-20 h-20 bg-gray-100 rounded-2xl flex items-center justify-center text-4xl mx-auto mb-4">
          💼
        </div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Select a Job</h3>
        <p className="text-gray-600 text-sm">Click on any job to view details</p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="bg-white rounded-2xl shadow-lg p-6 sticky top-24"
    >
      <div className="text-center mb-6">
        <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-purple-100 rounded-2xl flex items-center justify-center text-4xl mx-auto mb-4">
          {job.logo}
        </div>
        <h3 className="text-2xl font-bold text-gray-900 mb-2">{job.title}</h3>
        <p className="text-blue-600 font-semibold mb-1">{job.company}</p>
        <p className="text-gray-500 text-sm">{job.location}</p>
      </div>

      <div className="space-y-4 mb-6">
        <div>
          <h4 className="text-sm font-semibold text-gray-700 mb-2">Salary Range</h4>
          <p className="text-gray-900 font-bold text-lg">{job.salary}</p>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-gray-700 mb-2">Experience Required</h4>
          <p className="text-gray-900">{job.experience}</p>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-gray-700 mb-2">Job Type</h4>
          <p className="text-gray-900">{job.type}</p>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-gray-700 mb-2">Required Skills</h4>
          <div className="flex flex-wrap gap-2">
            {job.skills?.map((skill) => (
              <span key={skill} className="px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-xs font-medium">
                {skill}
              </span>
            ))}
          </div>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-gray-700 mb-2">Description</h4>
          <p className="text-gray-600 text-sm leading-relaxed">{job.description}</p>
        </div>
      </div>

      <button className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 px-4 rounded-xl font-semibold hover:shadow-lg transition-all mb-3">
        Apply Now
      </button>
      <button className="w-full border-2 border-gray-300 text-gray-700 py-3 px-4 rounded-xl font-semibold hover:bg-gray-50 transition-all">
        Save Job
      </button>
    </motion.div>
  );
}
