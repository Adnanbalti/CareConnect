const mongoose = require('mongoose');
const User = require('./models/User');
const Payment = require('./models/Payment');
require('dotenv').config();

async function migrateExistingPayments() {
  try {
    // Connect to MongoDB using the correct URI from .env
    const mongoUri = process.env.MONGO_URI || process.env.MONGODB_URI || 'mongodb://localhost:27017/Care Connect';
    await mongoose.connect(mongoUri);
    console.log('📦 Connected to MongoDB');

    // Find all users who have paid application fee but don't have Payment records
    const paidUsers = await User.find({
      applicationFeePaid: true,
      paymentStatus: 'paid'
    });

    console.log(`🔍 Found ${paidUsers.length} users with paid application fees`);

    if (paidUsers.length === 0) {
      console.log('✅ No users found with missing payment records');
      return;
    }

    let migratedCount = 0;
    let skippedCount = 0;

    for (const user of paidUsers) {
      try {
        // Check if Payment record already exists for this user
        const existingPayment = await Payment.findOne({
          userId: user._id,
          'metadata.type': 'registration_fee'
        });

        if (existingPayment) {
          console.log(`⏭️  Skipping ${user.name} - Payment record already exists`);
          skippedCount++;
          continue;
        }

        // Create Payment record for this user
        const paymentRecord = new Payment({
          userId: user._id,
          stripePaymentIntentId: `reg_${user._id}_migrated_${Date.now()}`,
          amount: user.paymentAmount || 500, // Use stored amount or default 500
          currency: 'pkr',
          status: 'completed',
          description: `Registration fee payment for ${user.role} (migrated)`,
          metadata: {
            type: 'registration_fee',
            userRole: user.role,
            userName: user.name,
            userEmail: user.email,
            migrated: true,
            migratedAt: new Date()
          },
          completedAt: user.updatedAt || user.createdAt, // Use user's update time as payment time
          createdAt: user.updatedAt || user.createdAt,
          updatedAt: new Date()
        });

        await paymentRecord.save();
        console.log(`✅ Created payment record for ${user.name} (${user.email}) - Amount: ${paymentRecord.amount} PKR`);
        migratedCount++;

      } catch (userError) {
        console.error(`❌ Error processing user ${user.name}:`, userError.message);
      }
    }

    console.log('\n📊 Migration Summary:');
    console.log(`✅ Successfully migrated: ${migratedCount} payments`);
    console.log(`⏭️  Skipped (already exists): ${skippedCount} payments`);
    console.log(`📋 Total processed: ${paidUsers.length} users`);

    // Verify the migration
    const totalPayments = await Payment.countDocuments();
    const registrationPayments = await Payment.countDocuments({ 'metadata.type': 'registration_fee' });
    
    console.log('\n🔍 Verification:');
    console.log(`💳 Total payments in database: ${totalPayments}`);
    console.log(`🎫 Registration fee payments: ${registrationPayments}`);

  } catch (error) {
    console.error('❌ Migration failed:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB');
  }
}

// Run the migration
console.log('🚀 Starting payment migration...\n');
migrateExistingPayments()
  .then(() => {
    console.log('\n✅ Migration completed successfully!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Migration failed:', error);
    process.exit(1);
  });
