const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
require('dotenv').config();

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI || 'mongodb+srv://talhaabid400_db_user:talhaqureshi@cluster0.q5oqr9j.mongodb.net/zerofoodwaste')
  .then(() => console.log('✅ Connected to MongoDB'))
  .catch(err => console.error('❌ MongoDB connection error:', err));

// Import User model
const User = require('./models/User');

async function setupAdminData() {
  try {
    console.log('\n🚀 === SETTING UP ADMIN PANEL DATA ===\n');
    
    // 1. Create admin user
    await User.deleteOne({ email: 'talhaabid400@gmail.com' });
    console.log('🗑️ Removed existing admin user');

    const adminUser = new User({
      name: 'Admin User',
      email: 'talhaabid400@gmail.com',
      password: 'Admin123!',
      role: 'admin',
      status: 'approved',
      isEmailVerified: true,
      applicationFeePaid: true,
      cnicNumber: '1234567890123',
      phone: '03303903079',
      address: 'Central Karachi'
    });

    await adminUser.save();
    console.log('✅ Admin user created successfully!');
    console.log('   Email: talhaabid400@gmail.com');
    console.log('   Password: Admin123!');

    // 2. Create sample test users for admin panel
  
    // Remove existing test users
    await User.deleteMany({ 
      email: { $in: testUsers.map(u => u.email) } 
    });
    console.log('🗑️ Removed existing test users');

    // Create test users
    for (const userData of testUsers) {
      const user = new User(userData);
      await user.save();
      console.log(`✅ Created test user: ${userData.name} (${userData.email}) - Status: ${userData.status}`);
    }

    // 3. Show final statistics
    const totalUsers = await User.countDocuments();
    const pendingUsers = await User.countDocuments({ status: 'pending' });
    const approvedUsers = await User.countDocuments({ status: 'approved' });
    const rejectedUsers = await User.countDocuments({ status: 'rejected' });

    console.log('\n📊 === FINAL DATABASE STATISTICS ===');
    console.log(`Total users: ${totalUsers}`);
    console.log(`Pending users: ${pendingUsers}`);
    console.log(`Approved users: ${approvedUsers}`);
    console.log(`Rejected users: ${rejectedUsers}`);

    console.log('\n🎉 Admin panel setup complete!');
    console.log('📝 Next steps:');
    console.log('1. Make sure backend server is running (node server.js)');
    console.log('2. Login to admin panel with: talhaabid400@gmail.com / Admin123!');
    console.log('3. Check http://localhost:5173/ - you should now see users');

  } catch (error) {
    console.error('❌ Setup error:', error.message);
  } finally {
    mongoose.connection.close();
  }
}

setupAdminData();
