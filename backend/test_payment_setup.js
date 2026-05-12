#!/usr/bin/env node

// Payment System Test Script for Zero Food Waste App
console.log('🧪 Testing Payment System Setup...\n');

// Load environment variables from current directory
require('dotenv').config();

// Test Stripe connection
async function testStripeConnection() {
    try {
        // Check if Stripe key exists
        if (!process.env.STRIPE_SECRET_KEY) {
            console.error('❌ STRIPE_SECRET_KEY not found in environment variables');
            console.log('Available env vars:', Object.keys(process.env).filter(key => key.includes('STRIPE')));
            return false;
        }

        console.log('📋 Environment Check:');
        console.log('✓ STRIPE_SECRET_KEY:', process.env.STRIPE_SECRET_KEY ? `${process.env.STRIPE_SECRET_KEY.slice(0, 15)}...` : '❌ NOT SET');
        console.log('✓ STRIPE_PUBLISHABLE_KEY:', process.env.STRIPE_PUBLISHABLE_KEY ? `${process.env.STRIPE_PUBLISHABLE_KEY.slice(0, 15)}...` : '❌ NOT SET');
        console.log('✓ STRIPE_CURRENCY:', process.env.STRIPE_CURRENCY || 'pkr');
        console.log('✓ NODE_ENV:', process.env.NODE_ENV || 'development');
        console.log('');

        // Initialize Stripe with explicit key
        const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

        // Test API connection
        console.log('🔌 Testing Stripe API...');
        const testIntent = await stripe.paymentIntents.create({
            amount: 50000, // 500 PKR in paisa
            currency: 'pkr',
            description: 'Test Registration Fee',
            metadata: { test: 'true', type: 'registration_fee' }
        });

        console.log('✅ Stripe connection successful!');
        console.log('   Test Payment Intent ID:', testIntent.id);
        console.log('   Amount:', testIntent.amount / 100, 'PKR');
        console.log('   Status:', testIntent.status);

        // Clean up test intent
        await stripe.paymentIntents.cancel(testIntent.id);
        console.log('✅ Test payment intent cancelled\n');

        return true;
    } catch (error) {
        console.error('❌ Stripe connection failed:', error.message);
        console.error('Error type:', error.type);
        if (error.type === 'StripeAuthenticationError') {
            console.error('   → Check your STRIPE_SECRET_KEY in .env file');
            console.error('   → Make sure it starts with "sk_test_" for test mode');
        }
        return false;
    }
}

// Display payment flows
function displayPaymentFlows() {
    console.log('💳 Your Payment Flows:\n');

    console.log('📝 Flow 1: Registration Payments');
    console.log('   Who pays: Requesters & Delivery Personnel');
    console.log('   Amount: 500 PKR (one-time)');
    console.log('   When: During user registration');
    console.log('   After payment: → Email OTP verification → Dashboard');
    console.log('');

    console.log('🚚 Flow 2: Paid Delivery Services');
    console.log('   Who pays: Donors & Requesters');
    console.log('   Amount: Distance-based charges');
    console.log('   Rates:');
    console.log('     • 0-3 km: 50 PKR');
    console.log('     • 3-5 km: 100 PKR');
    console.log('     • 5+ km: 50 PKR per km');
    console.log('   Commission: 10% to platform, 90% to delivery person');
    console.log('');
}

// Display test cards
function displayTestCards() {
    console.log('🧪 Stripe Test Cards:\n');

    console.log('✅ SUCCESS CARD (Payment succeeds):');
    console.log('   Number: 4242 4242 4242 4242');
    console.log('   Expiry: 12/25');
    console.log('   CVC: 123');
    console.log('   Name: Test User');
    console.log('');

    console.log('❌ DECLINED CARD (Payment fails):');
    console.log('   Number: 4000 0000 0000 0002');
    console.log('   Expiry: 12/25');
    console.log('   CVC: 123');
    console.log('   Name: Test User');
    console.log('');

    console.log('💸 INSUFFICIENT FUNDS CARD:');
    console.log('   Number: 4000 0000 0000 9995');
    console.log('   Expiry: 12/25');
    console.log('   CVC: 123');
    console.log('   Name: Test User');
    console.log('');
}

// Display testing instructions
function displayTestingInstructions() {
    console.log('🚀 Testing Instructions:\n');

    console.log('1️⃣ Test Registration Payment:');
    console.log('   • Register as "Requester" or "Delivery Personnel"');
    console.log('   • Fill registration form');
    console.log('   • Payment screen shows: 500 PKR');
    console.log('   • Use success card: 4242 4242 4242 4242');
    console.log('   • Should redirect to email OTP verification');
    console.log('');

    console.log('2️⃣ Test Delivery Payment:');
    console.log('   • Login as Donor');
    console.log('   • Create donation with "Paid Delivery"');
    console.log('   • Enter pickup/delivery addresses');
    console.log('   • Payment screen shows: distance-based charges');
    console.log('   • Complete payment → should redirect to donor dashboard');
    console.log('');

    console.log('3️⃣ Test Request Payment:');
    console.log('   • Login as Requester (after registration payment)');
    console.log('   • Create request with "Paid Delivery"');
    console.log('   • Payment shows: 100 PKR + delivery charges');
    console.log('   • Complete payment → should redirect to requester dashboard');
    console.log('');
}

// Display monitoring info
function displayMonitoring() {
    console.log('📊 Monitoring Your Payments:\n');

    console.log('🔍 Backend Logs:');
    console.log('   tail -f logs/app.log | grep "💳"');
    console.log('');

    console.log('🗄️ Database Records:');
    console.log('   Collection: payments');
    console.log('   Fields: stripePaymentIntentId, amount, status, commission');
    console.log('');

    console.log('🎛️ Admin Panel:');
    console.log('   URL: http://localhost:5173');
    console.log('   Features: View payments, statistics, commission tracking');
    console.log('');
}

// Main execution
async function main() {
    displayPaymentFlows();
    displayTestCards();

    const stripeWorking = await testStripeConnection();

    if (stripeWorking) {
        displayTestingInstructions();
        displayMonitoring();

        console.log('🎉 Payment System Status: READY FOR TESTING!');
        console.log('');
        console.log('Next Steps:');
        console.log('1. Start backend server: npm start');
        console.log('2. Start Flutter app');
        console.log('3. Test registration payments');
        console.log('4. Test delivery payments');
        console.log('5. Monitor results in admin panel');
    } else {
        console.log('❌ Please fix Stripe configuration before testing');
        console.log('');
        console.log('Debug steps:');
        console.log('1. Check .env file exists in backend directory');
        console.log('2. Verify STRIPE_SECRET_KEY starts with "sk_test_"');
        console.log('3. Restart terminal and try again');
    }
}

main().catch(console.error);
