-- Sample data for testing KL Alumni Platform
USE kl_alumni_db;

-- Sample users (password for all: password123)
INSERT INTO users (email, password_hash, first_name, last_name, role, is_verified, is_active) VALUES
('rajesh.kumar@klu.edu.in', '$2b$10$rN7vqJZxhMXJHGYvZxVzj.xGz4dHvW8qQzKTlXz5oX7qZKpWXqJTq', 'Rajesh', 'Kumar', 'alumni', TRUE, TRUE),
('priya.sharma@klu.edu.in', '$2b$10$rN7vqJZxhMXJHGYvZxVzj.xGz4dHvW8qQzKTlXz5oX7qZKpWXqJTq', 'Priya', 'Sharma', 'alumni', TRUE, TRUE),
('amit.patel@klu.edu.in', '$2b$10$rN7vqJZxhMXJHGYvZxVzj.xGz4dHvW8qQzKTlXz5oX7qZKpWXqJTq', 'Amit', 'Patel', 'alumni', TRUE, TRUE),
('sneha.reddy@klu.edu.in', '$2b$10$rN7vqJZxhMXJHGYvZxVzj.xGz4dHvW8qQzKTlXz5oX7qZKpWXqJTq', 'Sneha', 'Reddy', 'alumni', TRUE, TRUE);

-- Sample alumni profiles
INSERT INTO alumni_profiles (user_id, phone, bio, current_company, current_position, location_city, batch_year, department, degree, skills) VALUES
(2, '+91-9876543210', 'Software Engineer passionate about technology', 'Microsoft', 'Senior Software Engineer', 'Bangalore', 2020, 'CSE', 'B.Tech', 'JavaScript, React, Node.js'),
(3, '+91-9876543211', 'Data scientist working on AI/ML projects', 'Google', 'Data Scientist', 'Hyderabad', 2019, 'CSE', 'B.Tech', 'Python, TensorFlow, Machine Learning'),
(4, '+91-9876543212', 'Entrepreneur and startup founder', 'Own Startup', 'Founder & CEO', 'Mumbai', 2018, 'ECE', 'B.Tech', 'Leadership, Product Management'),
(5, '+91-9876543213', 'Cloud architect at leading tech firm', 'Amazon', 'Cloud Architect', 'Pune', 2021, 'IT', 'B.Tech', 'AWS, Azure, Docker, Kubernetes');

-- Sample jobs
INSERT INTO jobs (title, company, location, job_type, description, salary_range, posted_by, status) VALUES
('Senior Software Engineer', 'Microsoft', 'Bangalore, India', 'Full-time', 'Looking for experienced software engineers to join our team.', '₹25-35 LPA', 2, 'active'),
('Data Scientist', 'Google', 'Hyderabad, India', 'Full-time', 'Join our AI/ML team to build next-generation products.', '₹30-40 LPA', 3, 'active'),
('Full Stack Developer', 'Amazon', 'Chennai, India', 'Full-time', 'Build scalable web applications using modern technologies.', '₹20-30 LPA', 2, 'active'),
('Product Manager', 'Flipkart', 'Bangalore, India', 'Full-time', 'Drive product strategy and roadmap for e-commerce platform.', '₹35-45 LPA', 4, 'active');

-- Sample events
INSERT INTO events (title, description, event_date, event_time, location, venue, event_type, organized_by) VALUES
('Tech Alumni Meetup 2025', 'Annual tech alumni networking event', '2025-12-15', '18:00:00', 'Bangalore', 'Microsoft Office', 'Networking', 2),
('Alumni Reunion Gala', 'Grand reunion for all KL alumni', '2025-11-20', '17:00:00', 'Vijayawada', 'KL University Campus', 'Reunion', 1),
('Career Workshop', 'Workshop on breaking into top tech companies', '2025-10-25', '14:00:00', 'Online', 'Zoom', 'Workshop', 3),
('Startup Pitch Night', 'Alumni entrepreneurs pitch their startups', '2025-11-05', '19:00:00', 'Hyderabad', 'T-Hub', 'Professional', 4);

-- Sample posts
INSERT INTO posts (content, author_id, post_type) VALUES
('Excited to share that I have been promoted to Senior Engineer at Microsoft! 🎉', 2, 'achievement'),
('Just launched our new product at Google. It was an incredible journey! 🚀', 3, 'announcement'),
('Looking for talented developers to join our startup. DM if interested!', 4, 'text'),
('Attended an amazing AI conference today. The future is exciting! 🤖', 5, 'text');

-- Sample donations
INSERT INTO donations (donor_id, amount, campaign_name, payment_status) VALUES
(2, 10000.00, 'Student Scholarship Fund', 'completed'),
(3, 25000.00, 'Infrastructure Development', 'completed'),
(4, 50000.00, 'Research & Innovation', 'completed'),
(5, 15000.00, 'Student Scholarship Fund', 'completed');

SELECT 'Sample data inserted successfully!' AS Message;
