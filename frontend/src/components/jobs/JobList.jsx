import JobCard from './JobCard';

export default function JobList({ jobs, selectedJob, onJobClick }) {
  return (
    <div className="space-y-4">
      {jobs.map((job) => (
        <JobCard
          key={job.id}
          job={job}
          isSelected={selectedJob?.id === job.id}
          onClick={() => onJobClick(job)}
        />
      ))}
    </div>
  );
}
