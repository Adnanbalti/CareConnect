const axios = require("axios");
const FormData = require("form-data");
const fs = require("fs");
const path = require("path");

// Test Configuration
const BASE_URL = "http://localhost:3001";
const ADMIN_EMAIL = "admin@careconnect.com";
const ADMIN_PASSWORD = "admin123";
const DONOR_EMAIL = "donor@test.com";
const DONOR_PASSWORD = "donor123";
const VOLUNTEER_EMAIL = "volunteer@test.com";
const VOLUNTEER_PASSWORD = "volunteer123";
const DELIVERY_EMAIL = "delivery@test.com";
const DELIVERY_PASSWORD = "delivery123";

// Test Data
const testDonations = {
  selfDelivery: {
    title: "Test Self Delivery Donation",
    description: "Fresh vegetables for self delivery test",
    foodType: "Food",
    foodCategory: "Fruits & Vegetables",
    foodName: "Mixed Vegetables",
    quantity: 5,
    quantityUnit: "kg",
    pickupAddress: "Test Address, Karachi",
    latitude: 24.8607,
    longitude: 67.0011,
    deliveryOption: "Self delivery",
    notes: "Self delivery test donation",
    isUrgent: false,
  },
  volunteerDelivery: {
    title: "Test Volunteer Delivery Donation",
    description: "Clothes for volunteer delivery test",
    foodType: "Clothes",
    quantity: 10,
    quantityUnit: "items",
    pickupAddress: "Test Address, Karachi",
    latitude: 24.9,
    longitude: 67.1,
    deliveryOption: "Volunteer Delivery",
    notes: "Volunteer delivery test donation",
    isUrgent: false,
  },
  paidDelivery: {
    title: "Test Paid Delivery Donation",
    description: "Medicine for paid delivery test",
    foodType: "Medicine",
    quantity: 3,
    quantityUnit: "units",
    pickupAddress: "Test Address, Karachi",
    latitude: 24.8,
    longitude: 67.2,
    deliveryOption: "Paid Delivery",
    notes: "Paid delivery test donation",
    isUrgent: false,
  },
};

class DonationFlowTester {
  constructor() {
    this.tokens = {};
    this.testResults = {};
    this.createdDonations = [];
  }

  async log(message, type = "info") {
    const timestamp = new Date().toISOString();
    const prefix = type === "error" ? "❌" : type === "success" ? "✅" : "ℹ️";
    console.log(`${prefix} [${timestamp}] ${message}`);
  }

  async makeRequest(method, url, data = null, headers = {}) {
    try {
      const config = {
        method,
        url: `${BASE_URL}${url}`,
        headers: {
          "Content-Type": "application/json",
          ...headers,
        },
      };

      if (data) {
        config.data = data;
      }

      const response = await axios(config);
      return { success: true, data: response.data, status: response.status };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data || error.message,
        status: error.response?.status || 500,
      };
    }
  }

  async authenticateUser(email, password, userType) {
    await this.log(`Authenticating ${userType}...`);

    const result = await this.makeRequest("POST", "/api/auth/login", {
      email,
      password,
    });

    if (result.success && result.data.token) {
      this.tokens[userType] = result.data.token;
      await this.log(`${userType} authenticated successfully`, "success");
      return true;
    } else {
      await this.log(
        `Failed to authenticate ${userType}: ${result.error}`,
        "error"
      );
      return false;
    }
  }

  async createTestImage() {
    // Create a simple test image file
    const testImagePath = path.join(__dirname, "test_image.jpg");
    const testImageData = Buffer.from("fake-image-data-for-testing");
    fs.writeFileSync(testImagePath, testImageData);
    return testImagePath;
  }

  async createDonation(donationData, userType) {
    await this.log(`Creating ${donationData.deliveryOption} donation...`);

    const formData = new FormData();

    // Add all donation fields
    Object.keys(donationData).forEach((key) => {
      if (donationData[key] !== null && donationData[key] !== undefined) {
        formData.append(key, donationData[key]);
      }
    });

    // Add test image
    const imagePath = await this.createTestImage();
    formData.append("images", fs.createReadStream(imagePath));

    try {
      const response = await axios({
        method: "POST",
        url: `${BASE_URL}/api/donations`,
        data: formData,
        headers: {
          ...formData.getHeaders(),
          Authorization: `Bearer ${this.tokens[userType]}`,
        },
      });

      if (response.data.donation) {
        this.createdDonations.push(response.data.donation);
        await this.log(
          `${donationData.deliveryOption} donation created successfully`,
          "success"
        );
        return { success: true, donation: response.data.donation };
      }
    } catch (error) {
      await this.log(
        `Failed to create donation: ${error.response?.data || error.message}`,
        "error"
      );
      return { success: false, error: error.response?.data || error.message };
    } finally {
      // Clean up test image
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    }
  }

  async verifyDonation(donationId) {
    await this.log(`Verifying donation ${donationId}...`);

    const result = await this.makeRequest(
      "PATCH",
      `/api/donations/${donationId}/verify`,
      {
        notes: "Test verification - automated test",
      },
      {
        Authorization: `Bearer ${this.tokens.admin}`,
      }
    );

    if (result.success) {
      await this.log(`Donation ${donationId} verified successfully`, "success");
      return true;
    } else {
      await this.log(`Failed to verify donation: ${result.error}`, "error");
      return false;
    }
  }

  async getAvailableDeliveries(userType) {
    await this.log(`Getting available deliveries for ${userType}...`);

    const endpoint =
      userType === "volunteer"
        ? "/api/volunteers/available-deliveries"
        : "/api/deliveries/available";
    const result = await this.makeRequest("GET", endpoint, null, {
      Authorization: `Bearer ${this.tokens[userType]}`,
    });

    if (result.success) {
      await this.log(
        `Found ${result.data.deliveries?.length || 0} available deliveries`,
        "success"
      );
      return result.data.deliveries || [];
    } else {
      await this.log(
        `Failed to get available deliveries: ${result.error}`,
        "error"
      );
      return [];
    }
  }

  async createDeliveryOffer(donationId, userType) {
    await this.log(`Creating delivery offer for donation ${donationId}...`);

    const endpoint =
      userType === "volunteer"
        ? `/api/volunteers/offers/donation/${donationId}`
        : `/api/delivery-offers/donation/${donationId}`;

    const result = await this.makeRequest(
      "POST",
      endpoint,
      {
        message: `Test ${userType} offer for donation ${donationId}`,
        estimatedPickupTime: new Date(
          Date.now() + 2 * 60 * 60 * 1000
        ).toISOString(),
        estimatedDeliveryTime: new Date(
          Date.now() + 4 * 60 * 60 * 1000
        ).toISOString(),
      },
      {
        Authorization: `Bearer ${this.tokens[userType]}`,
      }
    );

    if (result.success) {
      await this.log(`Delivery offer created successfully`, "success");
      return result.data;
    } else {
      await this.log(
        `Failed to create delivery offer: ${result.error}`,
        "error"
      );
      return null;
    }
  }

  async approveDeliveryOffer(offerId, userType) {
    await this.log(`Approving delivery offer ${offerId}...`);

    const endpoint =
      userType === "volunteer"
        ? `/api/volunteers/offers/${offerId}/approve`
        : `/api/delivery-offers/${offerId}/approve`;

    const result = await this.makeRequest(
      "POST",
      endpoint,
      {
        message: "Test approval - automated test",
      },
      {
        Authorization: `Bearer ${this.tokens.donor}`,
      }
    );

    if (result.success) {
      await this.log(`Delivery offer approved successfully`, "success");
      return true;
    } else {
      await this.log(
        `Failed to approve delivery offer: ${result.error}`,
        "error"
      );
      return false;
    }
  }

  async testSelfDeliveryFlow() {
    await this.log("=== TESTING SELF DELIVERY FLOW ===");

    try {
      // 1. Create self delivery donation
      const donationResult = await this.createDonation(
        testDonations.selfDelivery,
        "donor"
      );
      if (!donationResult.success) {
        throw new Error("Failed to create self delivery donation");
      }

      const donationId = donationResult.donation._id;
      this.testResults.selfDelivery = { donationId, steps: [] };

      // 2. Admin verification
      const verified = await this.verifyDonation(donationId);
      this.testResults.selfDelivery.steps.push({
        step: "verification",
        success: verified,
      });

      // 3. Check donation status
      const statusResult = await this.makeRequest(
        "GET",
        `/api/donations/${donationId}`,
        null,
        {
          Authorization: `Bearer ${this.tokens.donor}`,
        }
      );

      if (
        statusResult.success &&
        statusResult.data.donation.verificationStatus === "verified"
      ) {
        this.testResults.selfDelivery.steps.push({
          step: "status_check",
          success: true,
        });
        await this.log("Self delivery flow completed successfully", "success");
      } else {
        this.testResults.selfDelivery.steps.push({
          step: "status_check",
          success: false,
        });
        throw new Error("Donation not verified");
      }
    } catch (error) {
      await this.log(`Self delivery flow failed: ${error.message}`, "error");
      this.testResults.selfDelivery = { error: error.message };
    }
  }

  async testVolunteerDeliveryFlow() {
    await this.log("=== TESTING VOLUNTEER DELIVERY FLOW ===");

    try {
      // 1. Create volunteer delivery donation
      const donationResult = await this.createDonation(
        testDonations.volunteerDelivery,
        "donor"
      );
      if (!donationResult.success) {
        throw new Error("Failed to create volunteer delivery donation");
      }

      const donationId = donationResult.donation._id;
      this.testResults.volunteerDelivery = { donationId, steps: [] };

      // 2. Admin verification
      const verified = await this.verifyDonation(donationId);
      this.testResults.volunteerDelivery.steps.push({
        step: "verification",
        success: verified,
      });

      // 3. Volunteer sees available deliveries
      const availableDeliveries = await this.getAvailableDeliveries(
        "volunteer"
      );
      const targetDelivery = availableDeliveries.find(
        (d) => d.id === donationId
      );
      this.testResults.volunteerDelivery.steps.push({
        step: "available_deliveries",
        success: !!targetDelivery,
      });

      if (!targetDelivery) {
        throw new Error("Volunteer delivery not found in available deliveries");
      }

      // 4. Volunteer creates offer
      const offerResult = await this.createDeliveryOffer(
        donationId,
        "volunteer"
      );
      this.testResults.volunteerDelivery.steps.push({
        step: "create_offer",
        success: !!offerResult,
      });

      if (!offerResult) {
        throw new Error("Failed to create volunteer offer");
      }

      // 5. Donor approves offer
      const approved = await this.approveDeliveryOffer(
        offerResult.offerId || offerResult._id,
        "volunteer"
      );
      this.testResults.volunteerDelivery.steps.push({
        step: "approve_offer",
        success: approved,
      });

      if (approved) {
        await this.log(
          "Volunteer delivery flow completed successfully",
          "success"
        );
      } else {
        throw new Error("Failed to approve volunteer offer");
      }
    } catch (error) {
      await this.log(
        `Volunteer delivery flow failed: ${error.message}`,
        "error"
      );
      this.testResults.volunteerDelivery = { error: error.message };
    }
  }

  async testPaidDeliveryFlow() {
    await this.log("=== TESTING PAID DELIVERY FLOW ===");

    try {
      // 1. Create paid delivery donation
      const donationResult = await this.createDonation(
        testDonations.paidDelivery,
        "donor"
      );
      if (!donationResult.success) {
        throw new Error("Failed to create paid delivery donation");
      }

      const donationId = donationResult.donation._id;
      this.testResults.paidDelivery = { donationId, steps: [] };

      // 2. Admin verification
      const verified = await this.verifyDonation(donationId);
      this.testResults.paidDelivery.steps.push({
        step: "verification",
        success: verified,
      });

      // 3. Delivery person sees available deliveries
      const availableDeliveries = await this.getAvailableDeliveries("delivery");
      const targetDelivery = availableDeliveries.find(
        (d) => d.id === donationId
      );
      this.testResults.paidDelivery.steps.push({
        step: "available_deliveries",
        success: !!targetDelivery,
      });

      if (!targetDelivery) {
        throw new Error("Paid delivery not found in available deliveries");
      }

      // 4. Delivery person creates offer
      const offerResult = await this.createDeliveryOffer(
        donationId,
        "delivery"
      );
      this.testResults.paidDelivery.steps.push({
        step: "create_offer",
        success: !!offerResult,
      });

      if (!offerResult) {
        throw new Error("Failed to create delivery offer");
      }

      // 5. Donor approves offer
      const approved = await this.approveDeliveryOffer(
        offerResult.offerId || offerResult._id,
        "delivery"
      );
      this.testResults.paidDelivery.steps.push({
        step: "approve_offer",
        success: approved,
      });

      if (approved) {
        await this.log("Paid delivery flow completed successfully", "success");
      } else {
        throw new Error("Failed to approve delivery offer");
      }
    } catch (error) {
      await this.log(`Paid delivery flow failed: ${error.message}`, "error");
      this.testResults.paidDelivery = { error: error.message };
    }
  }

  async runAllTests() {
    await this.log("Starting comprehensive donation flow testing...");

    // Authenticate all users
    const authResults = await Promise.all([
      this.authenticateUser(ADMIN_EMAIL, ADMIN_PASSWORD, "admin"),
      this.authenticateUser(DONOR_EMAIL, DONOR_PASSWORD, "donor"),
      this.authenticateUser(VOLUNTEER_EMAIL, VOLUNTEER_PASSWORD, "volunteer"),
      this.authenticateUser(DELIVERY_EMAIL, DELIVERY_PASSWORD, "delivery"),
    ]);

    if (!authResults.every((result) => result)) {
      await this.log("Authentication failed for some users", "error");
      return;
    }

    // Run all delivery type tests
    await this.testSelfDeliveryFlow();
    await this.testVolunteerDeliveryFlow();
    await this.testPaidDeliveryFlow();

    // Print summary
    await this.printTestSummary();
  }

  async printTestSummary() {
    await this.log("=== TEST SUMMARY ===");

    Object.keys(this.testResults).forEach((deliveryType) => {
      const result = this.testResults[deliveryType];
      console.log(`\n${deliveryType.toUpperCase()}:`);

      if (result.error) {
        console.log(`  ❌ FAILED: ${result.error}`);
      } else {
        console.log(`  ✅ Donation ID: ${result.donationId}`);
        result.steps.forEach((step) => {
          const status = step.success ? "✅" : "❌";
          console.log(`  ${status} ${step.step}`);
        });
      }
    });

    // Overall success rate
    const totalTests = Object.keys(this.testResults).length;
    const successfulTests = Object.values(this.testResults).filter(
      (result) => !result.error
    ).length;
    const successRate = ((successfulTests / totalTests) * 100).toFixed(1);

    await this.log(
      `Overall Success Rate: ${successRate}% (${successfulTests}/${totalTests})`
    );
  }
}

// Run the tests
if (require.main === module) {
  const tester = new DonationFlowTester();
  tester.runAllTests().catch(console.error);
}

module.exports = DonationFlowTester;
