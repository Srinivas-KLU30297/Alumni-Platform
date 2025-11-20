// Sample test data for unit and integration tests

const testUsers = [
  {
    email: 'test1@klu.edu.in',
    password: 'password123',
    firstName: 'Test',
    lastName: 'User1',
    role: 'alumni'
  },
  {
    email: 'test2@klu.edu.in',
    password: 'password123',
    firstName: 'Test',
    lastName: 'User2',
    role: 'alumni'
  },
  {
    email: 'admin@klu.edu.in',
    password: 'admin123',
    firstName: 'Admin',
    lastName: 'User',
    role: 'admin'
  }
];

const testJobs = [
  {
    title: 'Software Engineer',
    company: 'Test Company',
    location: 'Bangalore',
    jobType: 'Full-time',
    description: 'Test job description',
    salary: '10-15 LPA',
    isRemote: false
  },
  {
    title: 'Data Scientist',
    company: 'Test Corp',
    location: 'Hyderabad',
    jobType: 'Full-time',
    description: 'Test job description for data science role',
    salary: '15-20 LPA',
    isRemote: true
  }
];

const testEvents = [
  {
    title: 'Test Event 1',
    description: 'Test event description',
    eventDate: '2025-12-31',
    eventTime: '18:00:00',
    location: 'Vijayawada',
    venue: 'Test Venue',
    eventType: 'Networking',
    isVirtual: false
  },
  {
    title: 'Test Event 2',
    description: 'Virtual test event',
    eventDate: '2025-11-15',
    eventTime: '15:00:00',
    location: 'Online',
    venue: 'Zoom',
    eventType: 'Workshop',
    isVirtual: true
  }
];

const testPosts = [
  {
    content: 'This is a test post',
    postType: 'text'
  },
  {
    content: 'Another test post with more content',
    postType: 'announcement'
  }
];

module.exports = {
  testUsers,
  testJobs,
  testEvents,
  testPosts
};
