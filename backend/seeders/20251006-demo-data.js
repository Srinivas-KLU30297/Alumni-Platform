'use strict';
const bcrypt = require('bcrypt');

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Hash a test password
    const hashedPassword = await bcrypt.hash('password123', 10);
    
    // Insert test users
    await queryInterface.bulkInsert('users', [
      {
        email: 'test1@klu.edu.in',
        password_hash: hashedPassword,
        first_name: 'Rajesh',
        last_name: 'Kumar',
        role: 'alumni',
        is_verified: true,
        is_active: true,
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        email: 'test2@klu.edu.in',
        password_hash: hashedPassword,
        first_name: 'Priya',
        last_name: 'Sharma',
        role: 'alumni',
        is_verified: true,
        is_active: true,
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        email: 'admin@klu.edu.in',
        password_hash: hashedPassword,
        first_name: 'Admin',
        last_name: 'User',
        role: 'admin',
        is_verified: true,
        is_active: true,
        created_at: new Date(),
        updated_at: new Date()
      }
    ]);

    // Get user IDs for profiles
    const users = await queryInterface.sequelize.query(
      'SELECT id FROM users WHERE email IN ("test1@klu.edu.in", "test2@klu.edu.in")',
      { type: Sequelize.QueryTypes.SELECT }
    );

    if (users.length >= 2) {
      // Insert alumni profiles
      await queryInterface.bulkInsert('alumni_profiles', [
        {
          user_id: users[0].id,
          student_id: 'KL2018CSE001',
          batch_year: 2018,
          graduation_date: '2018-05-15',
          department: 'Computer Science',
          degree: 'B.Tech',
          current_company: 'TechCorp',
          current_position: 'Software Engineer',
          industry: 'Technology',
          location_city: 'Bangalore',
          location_state: 'Karnataka',
          location_country: 'India',
          bio: 'Passionate software engineer',
          skills: '["JavaScript", "React", "Node.js"]',
          is_profile_public: true,
          created_at: new Date(),
          updated_at: new Date()
        },
        {
          user_id: users[1].id,
          student_id: 'KL2020ECE002',
          batch_year: 2020,
          graduation_date: '2020-05-15',
          department: 'Electronics',
          degree: 'B.Tech',
          current_company: 'InnovateX',
          current_position: 'Product Manager',
          industry: 'Technology',
          location_city: 'Hyderabad',
          location_state: 'Telangana',
          location_country: 'India',
          bio: 'Tech product enthusiast',
          skills: '["Product Management", "Analytics"]',
          is_profile_public: true,
          created_at: new Date(),
          updated_at: new Date()
        }
      ]);
    }
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('alumni_profiles', null, {});
    await queryInterface.bulkDelete('users', null, {});
  }
};
