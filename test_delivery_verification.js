const axios = require("axios");

// Test script specifically for delivery verification and admin panel
const BASE_URL = "http://localhost:3001";

class DeliveryVerificationTester {
  constructor() {
    this.tokens = {};
  }

  async log(message, type = "info") {
    const timestamp = new Date().toISOString();
    const prefix = type === "error" ? "❌" : type === "success" ? "✅" : "ℹ️";
    console.log(`${prefix} [${timestamp}] ${message}`);
  }

  async authenticateUser(email, password) {
    try {
      const response = await axios.post(`${BASE_URL}/api/auth/login`, {
        email,
        password,
      });

      if (response.data.token) {
        this.tokens[email] = response.data.token;
        await this.log(`Authenticated: ${email}`, "success");
        return response.data.token;
      }
    } catch (error) {
      await this.log(
        `Authentication failed for ${email}: ${
          error.response?.data || error.message
        }`,
        "error"
      );
      return null;
    }
  }

  async testDonationVerificationFlow() {
    await this.log("=== TESTING DONATION VERIFICATION FLOW ===");

    try {
      // Authenticate admin
      const adminToken = await this.authenticateUser(
        "admin@careconnect.com",
        "admin123"
      );
      if (!adminToken) throw new Error("Admin authentication failed");

      // 1. Get pending donations
      await this.log("Step 1: Getting pending donations...");
      const pendingResponse = await axios.get(
        `${BASE_URL}/api/donations/admin/pending`,
        {
          headers: { Authorization: `Bearer ${adminToken}` },
        }
      );

      if (pendingResponse.data.donations) {
        await this.log(
          `Found ${pendingResponse.data.donations.length} pending donations`,
          "success"
        );

        // 2. Verify first donation
        if (pendingResponse.data.donations.length > 0) {
          const donation = pendingResponse.data.donations[0];
          await this.log(`Step 2: Verifying donation ${donation._id}...`);

          const verifyResponse = await axios.patch(
            `${BASE_URL}/api/donations/${donation._id}/verify`,
            { notes: "Test verification - automated test" },
            { headers: { Authorization: `Bearer ${adminToken}` } }
          );

          if (verifyResponse.data.message) {
            await this.log("Donation verified successfully", "success");

            // 3. Check donation status after verification
            await this.log(
              "Step 3: Checking donation status after verification..."
            );
            const statusResponse = await axios.get(
              `${BASE_URL}/api/donations/${donation._id}`,
              {
                headers: { Authorization: `Bearer ${adminToken}` },
              }
            );

            if (statusResponse.data.donation) {
              const updatedDonation = statusResponse.data.donation;
              await this.log(
                `Updated Status: ${updatedDonation.status}`,
                "success"
              );
              await this.log(
                `Verification Status: ${updatedDonation.verificationStatus}`,
                "success"
              );
              await this.log(
                `Delivery Option: ${updatedDonation.deliveryOption}`,
                "success"
              );

              return {
                success: true,
                donationId: donation._id,
                status: updatedDonation.status,
                verificationStatus: updatedDonation.verificationStatus,
                deliveryOption: updatedDonation.deliveryOption,
              };
            }
          }
        }
      }
    } catch (error) {
      await this.log(
        `Donation verification test failed: ${
          error.response?.data || error.message
        }`,
        "error"
      );
      return { success: false, error: error.message };
    }
  }

  async testDeliveryManagementFlow() {
    await this.log("=== TESTING DELIVERY MANAGEMENT FLOW ===");

    try {
      // Authenticate admin
      const adminToken = await this.authenticateUser(
        "admin@careconnect.com",
        "admin123"
      );
      if (!adminToken) throw new Error("Admin authentication failed");

      // 1. Get all deliveries
      await this.log("Step 1: Getting all deliveries...");
      const deliveriesResponse = await axios.get(
        `${BASE_URL}/api/admin/delivery/deliveries`,
        {
          headers: { Authorization: `Bearer ${adminToken}` },
        }
      );

      if (deliveriesResponse.data.deliveries) {
        await this.log(
          `Found ${deliveriesResponse.data.deliveries.length} deliveries`,
          "success"
        );

        // 2. Get delivery statistics
        await this.log("Step 2: Getting delivery statistics...");
        const statsResponse = await axios.get(
          `${BASE_URL}/api/admin/delivery/analytics`,
          {
            headers: { Authorization: `Bearer ${adminToken}` },
          }
        );

        if (statsResponse.data.analytics) {
          const analytics = statsResponse.data.analytics;
          await this.log(
            "Delivery analytics retrieved successfully",
            "success"
          );
          await this.log(
            `Total Deliveries: ${analytics.totalDeliveries || "N/A"}`,
            "success"
          );
          await this.log(
            `Completed Deliveries: ${analytics.completedDeliveries || "N/A"}`,
            "success"
          );
          await this.log(
            `Total Earnings: ${
              analytics.earningsOverview?.totalEarnings || "N/A"
            }`,
            "success"
          );
        }

        // 3. Get payout requests
        await this.log("Step 3: Getting payout requests...");
        const payoutsResponse = await axios.get(
          `${BASE_URL}/api/admin/delivery/payouts`,
          {
            headers: { Authorization: `Bearer ${adminToken}` },
          }
        );

        if (payoutsResponse.data.payoutRequests) {
          await this.log(
            `Found ${payoutsResponse.data.payoutRequests.length} payout requests`,
            "success"
          );
        }

        return {
          success: true,
          deliveries: deliveriesResponse.data.deliveries.length,
          analytics: statsResponse.data.analytics,
          payouts: payoutsResponse.data.payoutRequests?.length || 0,
        };
      }
    } catch (error) {
      await this.log(
        `Delivery management test failed: ${
          error.response?.data || error.message
        }`,
        "error"
      );
      return { success: false, error: error.message };
    }
  }

  async testVolunteerDeliveryFlow() {
    await this.log("=== TESTING VOLUNTEER DELIVERY FLOW ===");

    try {
      // Authenticate volunteer
      const volunteerToken = await this.authenticateUser(
        "volunteer@test.com",
        "volunteer123"
      );
      if (!volunteerToken) throw new Error("Volunteer authentication failed");

      // 1. Get available volunteer deliveries
      await this.log("Step 1: Getting available volunteer deliveries...");
      const availableResponse = await axios.get(
        `${BASE_URL}/api/volunteers/available-deliveries`,
        {
          headers: { Authorization: `Bearer ${volunteerToken}` },
        }
      );

      if (availableResponse.data.deliveries) {
        await this.log(
          `Found ${availableResponse.data.deliveries.length} available volunteer deliveries`,
          "success"
        );

        // 2. Create volunteer offer
        if (availableResponse.data.deliveries.length > 0) {
          const delivery = availableResponse.data.deliveries[0];
          await this.log(
            `Step 2: Creating volunteer offer for delivery ${delivery.id}...`
          );

          const offerResponse = await axios.post(
            `${BASE_URL}/api/volunteers/offers/donation/${delivery.id}`,
            {
              message: "Test volunteer offer for verification",
              estimatedPickupTime: new Date(
                Date.now() + 2 * 60 * 60 * 1000
              ).toISOString(),
              estimatedDeliveryTime: new Date(
                Date.now() + 4 * 60 * 60 * 1000
              ).toISOString(),
            },
            { headers: { Authorization: `Bearer ${volunteerToken}` } }
          );

          if (offerResponse.data.success) {
            await this.log("Volunteer offer created successfully", "success");

            // 3. Get volunteer dashboard stats
            await this.log("Step 3: Getting volunteer dashboard stats...");
            const statsResponse = await axios.get(
              `${BASE_URL}/api/volunteers/dashboard-stats`,
              {
                headers: { Authorization: `Bearer ${volunteerToken}` },
              }
            );

            if (statsResponse.data.stats) {
              const stats = statsResponse.data.stats;
              await this.log(
                `Total Points: ${stats.totalPoints || 0}`,
                "success"
              );
              await this.log(
                `Completed Deliveries: ${stats.completedDeliveries || 0}`,
                "success"
              );
              await this.log(
                `Available Opportunities: ${stats.availableOpportunities || 0}`,
                "success"
              );
            }

            return {
              success: true,
              offerId: offerResponse.data.offerId,
              availableDeliveries: availableResponse.data.deliveries.length,
              stats: statsResponse.data.stats,
            };
          }
        }
      }
    } catch (error) {
      await this.log(
        `Volunteer delivery test failed: ${
          error.response?.data || error.message
        }`,
        "error"
      );
      return { success: false, error: error.message };
    }
  }

  async testPaidDeliveryFlow() {
    await this.log("=== TESTING PAID DELIVERY FLOW ===");

    try {
      // Authenticate delivery person
      const deliveryToken = await this.authenticateUser(
        "delivery@test.com",
        "delivery123"
      );
      if (!deliveryToken)
        throw new Error("Delivery person authentication failed");

      // 1. Get available paid deliveries
      await this.log("Step 1: Getting available paid deliveries...");
      const availableResponse = await axios.get(
        `${BASE_URL}/api/deliveries/available`,
        {
          headers: { Authorization: `Bearer ${deliveryToken}` },
        }
      );

      if (availableResponse.data.deliveries) {
        await this.log(
          `Found ${availableResponse.data.deliveries.length} available paid deliveries`,
          "success"
        );

        // 2. Create delivery offer
        if (availableResponse.data.deliveries.length > 0) {
          const delivery = availableResponse.data.deliveries[0];
          await this.log(
            `Step 2: Creating delivery offer for delivery ${delivery.id}...`
          );

          const offerResponse = await axios.post(
            `${BASE_URL}/api/delivery-offers/donation/${delivery.id}`,
            {
              message: "Test delivery offer for verification",
              estimatedPickupTime: new Date(
                Date.now() + 2 * 60 * 60 * 1000
              ).toISOString(),
              estimatedDeliveryTime: new Date(
                Date.now() + 4 * 60 * 60 * 1000
              ).toISOString(),
            },
            { headers: { Authorization: `Bearer ${deliveryToken}` } }
          );

          if (offerResponse.data.success) {
            await this.log("Delivery offer created successfully", "success");

            // 3. Get delivery dashboard stats
            await this.log("Step 3: Getting delivery dashboard stats...");
            const statsResponse = await axios.get(
              `${BASE_URL}/api/deliveries/dashboard-stats`,
              {
                headers: { Authorization: `Bearer ${deliveryToken}` },
              }
            );

            if (statsResponse.data.stats) {
              const stats = statsResponse.data.stats;
              await this.log(
                `Total Earned: ${stats.totalEarned || 0}`,
                "success"
              );
              await this.log(
                `Completed Deliveries: ${stats.completedDeliveries || 0}`,
                "success"
              );
              await this.log(
                `Available Deliveries: ${stats.availableDeliveries || 0}`,
                "success"
              );
            }

            return {
              success: true,
              offerId: offerResponse.data.offerId,
              availableDeliveries: availableResponse.data.deliveries.length,
              stats: statsResponse.data.stats,
            };
          }
        }
      }
    } catch (error) {
      await this.log(
        `Paid delivery test failed: ${error.response?.data || error.message}`,
        "error"
      );
      return { success: false, error: error.message };
    }
  }

  async runAllVerificationTests() {
    await this.log("Starting comprehensive delivery verification testing...");

    const results = {
      donationVerification: await this.testDonationVerificationFlow(),
      deliveryManagement: await this.testDeliveryManagementFlow(),
      volunteerDelivery: await this.testVolunteerDeliveryFlow(),
      paidDelivery: await this.testPaidDeliveryFlow(),
    };

    // Print summary
    await this.log("=== VERIFICATION TEST SUMMARY ===");
    Object.keys(results).forEach((testName) => {
      const result = results[testName];
      const status = result.success ? "✅ PASSED" : "❌ FAILED";
      console.log(`${status} ${testName}`);
      if (!result.success && result.error) {
        console.log(`   Error: ${result.error}`);
      }
    });

    return results;
  }
}

// Command line interface
if (require.main === module) {
  const tester = new DeliveryVerificationTester();
  const testType = process.argv[2];

  switch (testType) {
    case "verification":
      tester.testDonationVerificationFlow();
      break;
    case "management":
      tester.testDeliveryManagementFlow();
      break;
    case "volunteer":
      tester.testVolunteerDeliveryFlow();
      break;
    case "paid":
      tester.testPaidDeliveryFlow();
      break;
    case "all":
      tester.runAllVerificationTests();
      break;
    default:
      console.log(
        "Usage: node test_delivery_verification.js [verification|management|volunteer|paid|all]"
      );
  }
}

module.exports = DeliveryVerificationTester;
