const { Sequelize } = require('sequelize');
const config = require('./config/config.json');

async function testBasicConnection() {
  const sequelize = new Sequelize(config.development);
  
  try {
    await sequelize.authenticate();
    console.log('✅ Basic database connection successful!');
    
    // Test raw queries
    const [results] = await sequelize.query('SHOW TABLES');
    console.log('✅ Tables found:', results.map(row => Object.values(row)[0]));
    
    // Test user count
    const [users] = await sequelize.query('SELECT COUNT(*) as count FROM users');
    console.log(`✅ Users in database: ${users[0].count}`);
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await sequelize.close();
  }
}

testBasicConnection();
