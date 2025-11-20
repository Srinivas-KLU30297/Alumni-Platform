import { useState } from 'react';
import AlumniCard from './AlumniCard';
import AlumniFilters from './AlumniFilters';

export default function AlumniDirectory() {
  const [viewMode, setViewMode] = useState('grid');
  const [alumni] = useState([
    {
      id: 1,
      name: "Rajesh Kumar",
      avatar: "👨‍💼",
      position: "Senior Software Engineer",
      company: "Microsoft",
      location: "Bangalore, India",
      connections: 456,
      skills: ["React", "Node.js", "AWS"]
    },
    // Add more alumni...
  ]);

  const handleConnect = (id) => {
    console.log('Connect with alumni:', id);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
      <div className="lg:col-span-1">
        <AlumniFilters />
      </div>
      
      <div className="lg:col-span-3">
        <div className="flex items-center justify-between mb-6">
          <p className="text-gray-600">
            Showing <span className="font-semibold">{alumni.length}</span> alumni
          </p>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-lg ${viewMode === 'grid' ? 'bg-blue-100 text-blue-600' : 'text-gray-600'}`}
            >
              Grid
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-lg ${viewMode === 'list' ? 'bg-blue-100 text-blue-600' : 'text-gray-600'}`}
            >
              List
            </button>
          </div>
        </div>

        <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 gap-6' : 'space-y-4'}>
          {alumni.map((person) => (
            <AlumniCard key={person.id} alumni={person} onConnect={handleConnect} />
          ))}
        </div>
      </div>
    </div>
  );
}
