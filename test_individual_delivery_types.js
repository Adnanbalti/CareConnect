const axios = require("axios");
const FormData = require("form-data");
const fs = require("fs");
const path = require("path");

// Individual test scripts for each delivery type
const BASE_URL = "http://localhost:3001";

class IndividualDeliveryTester {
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

  async createTestImage() {
    const testImagePath = path.join(__dirname, "test_image.jpg");
    const testImageData = Buffer.from("fake-image-data-for-testing");
    fs.writeFileSync(testImagePath, testImageData);
    return testImagePath;
  }

  async testSelfDeliveryOnly() {
    await this.log("=== TESTING SELF DELIVERY ONLY ===");

    try {
      // Authenticate donor
      const donorToken = await this.authenticateUser(
        "donor@test.com",
        "donor123"
      );
      if (!donorToken) throw new Error("Donor authentication failed");

      // Create self delivery donation
      const formData = new FormData();
      const donationData = {
        title: "Self Delivery Test Donation",
        description: "Testing self delivery flow only",
        foodType: "Food",
        foodCategory: "Fruits & Vegetables",
        foodName: "Test Vegetables",
        quantity: 2,
        quantityUnit: "kg",
        pickupAddress: "Test Address, Karachi",
        latitude: 24.8607,
        longitude: 67.0011,
        deliveryOption: "Self delivery",
        notes: "Self delivery test",
        isUrgent: false,
      };

      Object.keys(donationData).forEach((key) => {
        formData.append(key, donationData[key]);
      });

      // Add test image
      const imagePath = await this.createTestImage();
      formData.append("images", fs.createReadStream(imagePath));

      const response = await axios({
        method: "POST",
        url: `${BASE_URL}/api/donations`,
        data: formData,
        headers: {
          ...formData.getHeaders(),
          Authorization: `Bearer ${donorToken}`,
        },
      });

      if (response.data.donation) {
        await this.log(
          "Self delivery donation created successfully",
          "success"
        );
        await this.log(`Donation ID: ${response.data.donation._id}`, "success");
        await this.log(`Status: ${response.data.donation.status}`, "success");
        await this.log(
          `Verification Status: ${response.data.donation.verificationStatus}`,
          "success"
        );
        await this.log(
          `Delivery Option: ${response.data.donation.deliveryOption}`,
          "success"
        );

        // Clean up
        if (fs.existsSync(imagePath)) {
          fs.unlinkSync(imagePath);
        }

        return response.data.donation;
      }
    } catch (error) {
      await this.log(
        `Self delivery test failed: ${error.response?.data || error.message}`,
        "error"
      );
      return null;
    }
  }

  async testVolunteerDeliveryOnly() {
    await this.log("=== TESTING VOLUNTEER DELIVERY ONLY ===");

    try {
      // Authenticate donor
      const donorToken = await this.authenticateUser(
        "donor@test.com",
        "donor123"
      );
      if (!donorToken) throw new Error("Donor authentication failed");

      // Create volunteer delivery donation
      const formData = new FormData();
      const donationData = {
        title: "Volunteer Delivery Test Donation",
        description: "Testing volunteer delivery flow only",
        foodType: "Clothes",
        quantity: 5,
        quantityUnit: "items",
        pickupAddress: "Test Address, Karachi",
        latitude: 24.9,
        longitude: 67.1,
        deliveryOption: "Volunteer Delivery",
        notes: "Volunteer delivery test",
        isUrgent: false,
      };

      Object.keys(donationData).forEach((key) => {
        formData.append(key, donationData[key]);
      });

      // Add test image
      const imagePath = await this.createTestImage();
      formData.append("images", fs.createReadStream(imagePath));

      const response = await axios({
        method: "POST",
        url: `${BASE_URL}/api/donations`,
        data: formData,
        headers: {
          ...formData.getHeaders(),
          Authorization: `Bearer ${donorToken}`,
        },
      });

      if (response.data.donation) {
        await this.log(
          "Volunteer delivery donation created successfully",
          "success"
        );
        await this.log(`Donation ID: ${response.data.donation._id}`, "success");
        await this.log(`Status: ${response.data.donation.status}`, "success");
        await this.log(
          `Verification Status: ${response.data.donation.verificationStatus}`,
          "success"
        );
        await this.log(
          `Delivery Option: ${response.data.donation.deliveryOption}`,
          "success"
        );

        // Clean up
        if (fs.existsSync(imagePath)) {
          fs.unlinkSync(imagePath);
        }

        return response.data.donation;
      }
    } catch (error) {
      await this.log(
        `Volunteer delivery test failed: ${
          error.response?.data || error.message
        }`,
        "error"
      );
      return null;
    }
  }

  async testPaidDeliveryOnly() {
    await this.log("=== TESTING PAID DELIVERY ONLY ===");

    try {
      // Authenticate donor
      const donorToken = await this.authenticateUser(
        "donor@test.com",
        "donor123"
      );
      if (!donorToken) throw new Error("Donor authentication failed");

      // Create paid delivery donation
      const formData = new FormData();
      const donationData = {
        title: "Paid Delivery Test Donation",
        description: "Testing paid delivery flow only",
        foodType: "Medicine",
        quantity: 3,
        quantityUnit: "units",
        pickupAddress: "Test Address, Karachi",
        latitude: 24.8,
        longitude: 67.2,
        deliveryOption: "Paid Delivery",
        notes: "Paid delivery test",
        isUrgent: false,
      };

      Object.keys(donationData).forEach((key) => {
        formData.append(key, donationData[key]);
      });

      // Add test image
      const imagePath = await this.createTestImage();
      formData.append("images", fs.createReadStream(imagePath));

      const response = await axios({
        method: "POST",
        url: `${BASE_URL}/api/donations`,
        data: formData,
        headers: {
          ...formData.getHeaders(),
          Authorization: `Bearer ${donorToken}`,
        },
      });

      if (response.data.donation) {
        await this.log(
          "Paid delivery donation created successfully",
          "success"
        );
        await this.log(`Donation ID: ${response.data.donation._id}`, "success");
        await this.log(`Status: ${response.data.donation.status}`, "success");
        await this.log(
          `Verification Status: ${response.data.donation.verificationStatus}`,
          "success"
        );
        await this.log(
          `Delivery Option: ${response.data.donation.deliveryOption}`,
          "success"
        );
        await this.log(
          `Payment Amount: ${
            response.data.donation.paymentAmount || "Not set"
          }`,
          "success"
        );
        await this.log(
          `Delivery Distance: ${
            response.data.donation.deliveryDistance || "Not calculated"
          }`,
          "success"
        );

        // Clean up
        if (fs.existsSync(imagePath)) {
          fs.unlinkSync(imagePath);
        }

        return response.data.donation;
      }
    } catch (error) {
      await this.log(
        `Paid delivery test failed: ${error.response?.data || error.message}`,
        "error"
      );
      return null;
    }
  }

  async testAdminVerification() {
    await this.log("=== TESTING ADMIN VERIFICATION ===");

    try {
      // Authenticate admin
      const adminToken = await this.authenticateUser(
        "admin@careconnect.com",
        "admin123"
      );
      if (!adminToken) throw new Error("Admin authentication failed");

      // Get pending donations
      const response = await axios.get(
        `${BASE_URL}/api/donations/admin/pending`,
        {
          headers: {
            Authorization: `Bearer ${adminToken}`,
          },
        }
      );

      if (response.data.donations) {
        await this.log(
          `Found ${response.data.donations.length} pending donations`,
          "success"
        );

        // Verify first donation if available
        if (response.data.donations.length > 0) {
          const donation = response.data.donations[0];
          await this.log(`Verifying donation: ${donation._id}`, "info");

          const verifyResponse = await axios.patch(
            `${BASE_URL}/api/donations/${donation._id}/verify`,
            { notes: "Test verification - automated test" },
            {
              headers: {
                Authorization: `Bearer ${adminToken}`,
              },
            }
          );

          if (verifyResponse.data.message) {
            await this.log("Donation verified successfully", "success");
            return true;
          }
        }
      }
    } catch (error) {
      await this.log(
        `Admin verification test failed: ${
          error.response?.data || error.message
        }`,
        "error"
      );
      return false;
    }
  }

  async testPaymentFlow() {
    await this.log("=== TESTING PAYMENT FLOW ===");

    try {
      // Test payment calculation
      const response = await axios.post(`${BASE_URL}/api/payments/calculate`, {
        type: "donation",
        distance: 5.5,
        latitude: 24.8,
        longitude: 67.2,
        deliveryOption: "Paid Delivery",
      });

      if (response.data.paymentInfo) {
        await this.log("Payment calculation successful", "success");
        await this.log(
          `Fixed Amount: ${response.data.paymentInfo.fixedAmount}`,
          "success"
        );
        await this.log(
          `Delivery Charges: ${response.data.paymentInfo.deliveryCharges}`,
          "success"
        );
        await this.log(
          `Total Amount: ${response.data.paymentInfo.totalAmount}`,
          "success"
        );
        return response.data.paymentInfo;
      }
    } catch (error) {
      await this.log(
        `Payment flow test failed: ${error.response?.data || error.message}`,
        "error"
      );
      return null;
    }
  }

  async testDeliveryOffers() {
    await this.log("=== TESTING DELIVERY OFFERS ===");

    try {
      // Authenticate volunteer
      const volunteerToken = await this.authenticateUser(
        "volunteer@test.com",
        "volunteer123"
      );
      if (!volunteerToken) throw new Error("Volunteer authentication failed");

      // Get available deliveries
      const response = await axios.get(
        `${BASE_URL}/api/volunteers/available-deliveries`,
        {
          headers: {
            Authorization: `Bearer ${volunteerToken}`,
          },
        }
      );

      if (response.data.deliveries) {
        await this.log(
          `Found ${response.data.deliveries.length} available volunteer deliveries`,
          "success"
        );

        // Test creating an offer if deliveries available
        if (response.data.deliveries.length > 0) {
          const delivery = response.data.deliveries[0];
          await this.log(`Creating offer for delivery: ${delivery.id}`, "info");

          const offerResponse = await axios.post(
            `${BASE_URL}/api/volunteers/offers/donation/${delivery.id}`,
            {
              message: "Test volunteer offer",
              estimatedPickupTime: new Date(
                Date.now() + 2 * 60 * 60 * 1000
              ).toISOString(),
              estimatedDeliveryTime: new Date(
                Date.now() + 4 * 60 * 60 * 1000
              ).toISOString(),
            },
            {
              headers: {
                Authorization: `Bearer ${volunteerToken}`,
              },
            }
          );

          if (offerResponse.data.success) {
            await this.log("Volunteer offer created successfully", "success");
            return true;
          }
        }
      }
    } catch (error) {
      await this.log(
        `Delivery offers test failed: ${error.response?.data || error.message}`,
        "error"
      );
      return false;
    }
  }
}

// Command line interface
if (require.main === module) {
  const tester = new IndividualDeliveryTester();
  const testType = process.argv[2];

  switch (testType) {
    case "self":
      tester.testSelfDeliveryOnly();
      break;
    case "volunteer":
      tester.testVolunteerDeliveryOnly();
      break;
    case "paid":
      tester.testPaidDeliveryOnly();
      break;
    case "admin":
      tester.testAdminVerification();
      break;
    case "payment":
      tester.testPaymentFlow();
      break;
    case "offers":
      tester.testDeliveryOffers();
      break;
    case "all":
      (async () => {
        await tester.testSelfDeliveryOnly();
        await tester.testVolunteerDeliveryOnly();
        await tester.testPaidDeliveryOnly();
        await tester.testAdminVerification();
        await tester.testPaymentFlow();
        await tester.testDeliveryOffers();
      })();
      break;
    default:
      console.log(
        "Usage: node test_individual_delivery_types.js [self|volunteer|paid|admin|payment|offers|all]"
      );
  }
}

module.exports = IndividualDeliveryTester;
