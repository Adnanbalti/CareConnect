const axios = require("axios");

// Test configuration
const BASE_URL = "http://127.0.0.1:3001";
const USERS = {
  donor: {
    email: "talhaqureshi00123@gmail.com",
    password: "Qwerty12345", // Correct password for all users
    role: "donor",
  },
  requestor: {
    email: "qureshitalha0321@gmail.com",
    password: "password123",
    role: "requester",
  },
  delivery: {
    email: "usman.abid00321@gmail.com",
    password: "password123",
    role: "delivery_person",
  },
  volunteer: {
    email: "talhaabidqureshi123@gmail.com",
    password: "password123",
    role: "volunteer",
  },
};

let authTokens = {};

// Helper function to make authenticated requests
async function makeRequest(method, endpoint, data = null, userType = "donor") {
  const token = authTokens[userType];
  if (!token) {
    throw new Error(`No auth token for ${userType}`);
  }

  const config = {
    method,
    url: `${BASE_URL}${endpoint}`,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  };

  if (data) {
    config.data = data;
  }

  try {
    const response = await axios(config);
    return response.data;
  } catch (error) {
    console.error(
      `❌ Request failed for ${userType}:`,
      error.response?.data || error.message
    );
    throw error;
  }
}

// Test user login
async function testLogin(userType) {
  console.log(
    `\n🔐 Testing login for ${userType} (${USERS[userType].email})...`
  );

  try {
    const response = await axios.post(`${BASE_URL}/api/auth/login`, {
      email: USERS[userType].email,
      password: USERS[userType].password,
    });

    if (response.data.success && response.data.token) {
      authTokens[userType] = response.data.token;
      console.log(`✅ ${userType} login successful`);
      return true;
    } else {
      console.log(`❌ ${userType} login failed:`, response.data);
      return false;
    }
  } catch (error) {
    console.log(
      `❌ ${userType} login error:`,
      error.response?.data || error.message
    );
    return false;
  }
}

// Test donor dashboard and donation creation
async function testDonorFlow() {
  console.log("\n🎯 Testing DONOR FLOW...");

  try {
    // Test donor dashboard
    console.log("📊 Testing donor dashboard...");
    const dashboardStats = await makeRequest(
      "GET",
      "/api/donations/dashboard-stats",
      null,
      "donor"
    );
    console.log("✅ Donor dashboard stats:", dashboardStats);

    // Test donation creation
    console.log("📝 Testing donation creation...");
    const donationData = {
      title: "Test Food Donation",
      description: "Fresh vegetables and fruits for testing",
      foodType: "Food",
      foodCategory: "Vegetables",
      quantity: 5,
      quantityUnit: "kg",
      pickupAddress: "Test Address, Karachi",
      latitude: 24.8607,
      longitude: 67.0011,
      deliveryOption: "Volunteer Delivery",
      images: [],
    };

    const donationResponse = await makeRequest(
      "POST",
      "/api/donations",
      donationData,
      "donor"
    );
    console.log("✅ Donation created:", donationResponse);

    return donationResponse.donation?._id;
  } catch (error) {
    console.log("❌ Donor flow failed:", error.message);
    return null;
  }
}

// Test requestor flow
async function testRequestorFlow() {
  console.log("\n🎯 Testing REQUESTOR FLOW...");

  try {
    // Test requestor dashboard
    console.log("📊 Testing requestor dashboard...");
    const dashboardStats = await makeRequest(
      "GET",
      "/api/requests/dashboard-stats",
      null,
      "requestor"
    );
    console.log("✅ Requestor dashboard stats:", dashboardStats);

    // Test request creation
    console.log("📝 Testing request creation...");
    const requestData = {
      title: "Test Food Request",
      description: "Need food for family",
      foodType: "Food",
      quantity: 3,
      quantityUnit: "kg",
      neededBy: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      pickupAddress: "Test Request Address, Karachi",
      latitude: 24.8607,
      longitude: 67.0011,
      deliveryOption: "Volunteer Delivery",
      isUrgent: false,
    };

    const requestResponse = await makeRequest(
      "POST",
      "/api/requests",
      requestData,
      "requestor"
    );
    console.log("✅ Request created:", requestResponse);

    return requestResponse.request?._id;
  } catch (error) {
    console.log("❌ Requestor flow failed:", error.message);
    return null;
  }
}

// Test volunteer flow
async function testVolunteerFlow() {
  console.log("\n🎯 Testing VOLUNTEER FLOW...");

  try {
    // Test volunteer dashboard
    console.log("📊 Testing volunteer dashboard...");
    const dashboardStats = await makeRequest(
      "GET",
      "/api/delivery-offers/volunteer-dashboard-stats",
      null,
      "volunteer"
    );
    console.log("✅ Volunteer dashboard stats:", dashboardStats);

    // Test getting available volunteer opportunities
    console.log("🔍 Testing available volunteer opportunities...");
    const volunteerDonations = await makeRequest(
      "GET",
      "/api/donations/volunteer-deliveries",
      null,
      "volunteer"
    );
    console.log(
      "✅ Volunteer donations available:",
      volunteerDonations.requests?.length || 0
    );

    const volunteerRequests = await makeRequest(
      "GET",
      "/api/requests/volunteer-deliveries",
      null,
      "volunteer"
    );
    console.log(
      "✅ Volunteer requests available:",
      volunteerRequests.requests?.length || 0
    );

    // Test creating volunteer offer
    if (volunteerDonations.requests?.length > 0) {
      console.log("🤝 Testing volunteer offer creation...");
      const donationId = volunteerDonations.requests[0]._id;
      const offerData = {
        message: "I can help deliver this donation",
        estimatedPickupTime: new Date(
          Date.now() + 2 * 60 * 60 * 1000
        ).toISOString(),
        estimatedDeliveryTime: new Date(
          Date.now() + 4 * 60 * 60 * 1000
        ).toISOString(),
      };

      const offerResponse = await makeRequest(
        "POST",
        `/api/delivery-offers/donation/${donationId}`,
        offerData,
        "volunteer"
      );
      console.log("✅ Volunteer offer created:", offerResponse);
    }

    return true;
  } catch (error) {
    console.log("❌ Volunteer flow failed:", error.message);
    return false;
  }
}

// Test delivery person flow
async function testDeliveryFlow() {
  console.log("\n🎯 Testing DELIVERY PERSON FLOW...");

  try {
    // Test delivery dashboard
    console.log("📊 Testing delivery dashboard...");
    const dashboardStats = await makeRequest(
      "GET",
      "/api/delivery-offers/volunteer-dashboard-stats",
      null,
      "delivery"
    );
    console.log("✅ Delivery dashboard stats:", dashboardStats);

    // Test getting available delivery opportunities
    console.log("🔍 Testing available delivery opportunities...");
    const paidDeliveries = await makeRequest(
      "GET",
      "/api/donations/paid-deliveries",
      null,
      "delivery"
    );
    console.log(
      "✅ Paid deliveries available:",
      paidDeliveries.requests?.length || 0
    );

    return true;
  } catch (error) {
    console.log("❌ Delivery flow failed:", error.message);
    return false;
  }
}

// Test payment flow
async function testPaymentFlow() {
  console.log("\n🎯 Testing PAYMENT FLOW...");

  try {
    // Test payment preview calculation
    console.log("💰 Testing payment preview calculation...");
    const paymentPreview = await makeRequest(
      "POST",
      "/api/payments/calculate-preview",
      {
        type: "request",
        distance: 5.0,
        deliveryOption: "Paid Delivery",
      },
      "requestor"
    );

    console.log("✅ Payment preview:", paymentPreview);

    return true;
  } catch (error) {
    console.log("❌ Payment flow failed:", error.message);
    return false;
  }
}

// Main test function
async function runCompleteFlowTest() {
  console.log("🚀 Starting Complete Flow Test...");
  console.log("=====================================");

  // Test all user logins
  console.log("\n🔐 PHASE 1: Testing User Logins...");
  const loginResults = {};

  for (const userType of Object.keys(USERS)) {
    loginResults[userType] = await testLogin(userType);
  }

  // Check if all logins successful
  const allLoginsSuccessful = Object.values(loginResults).every(
    (result) => result
  );
  if (!allLoginsSuccessful) {
    console.log("❌ Some logins failed. Cannot proceed with flow tests.");
    return;
  }

  console.log("\n✅ All user logins successful!");

  // Test individual flows
  console.log("\n🎯 PHASE 2: Testing Individual User Flows...");

  const donorResult = await testDonorFlow();
  const requestorResult = await testRequestorFlow();
  const volunteerResult = await testVolunteerFlow();
  const deliveryResult = await testDeliveryFlow();
  const paymentResult = await testPaymentFlow();

  // Summary
  console.log("\n📊 TEST SUMMARY:");
  console.log("================");
  console.log(`✅ Donor Flow: ${donorResult ? "SUCCESS" : "FAILED"}`);
  console.log(`✅ Requestor Flow: ${requestorResult ? "SUCCESS" : "FAILED"}`);
  console.log(`✅ Volunteer Flow: ${volunteerResult ? "SUCCESS" : "FAILED"}`);
  console.log(`✅ Delivery Flow: ${deliveryResult ? "SUCCESS" : "FAILED"}`);
  console.log(`✅ Payment Flow: ${paymentResult ? "SUCCESS" : "FAILED"}`);

  const successCount = [
    donorResult,
    requestorResult,
    volunteerResult,
    deliveryResult,
    paymentResult,
  ].filter(Boolean).length;
  console.log(
    `\n🎉 Overall Success Rate: ${successCount}/5 (${
      (successCount / 5) * 100
    }%)`
  );

  if (successCount === 5) {
    console.log("🎉 ALL TESTS PASSED! Complete flow is working correctly.");
  } else {
    console.log("⚠️ Some tests failed. Check the logs above for details.");
  }
}

// Run the test
runCompleteFlowTest().catch(console.error);
