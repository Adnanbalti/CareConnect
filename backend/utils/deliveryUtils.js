// Centralized delivery fee calculation utility
const calculateDeliveryFee = (distance) => {
  if (distance <= 3) {
    // 0-3 km → 50 PKR
    return 50;
  } else if (distance <= 5) {
    // 3-5 km → 100 PKR
    return 100;
  } else {
    // Beyond 5 km → 100 PKR (for first 5km) + 20 PKR per additional km
    const additionalKm = Math.ceil(distance - 5);
    return 100 + additionalKm * 20;
  }
};

// Calculate distance between two coordinates using Haversine formula
const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Earth's radius in kilometers
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; // Distance in kilometers
};

// Get center coordinates (configurable)
const getCenterCoordinates = () => {
  return {
    latitude: 24.8607,
    longitude: 67.0011,
  };
};

module.exports = {
  calculateDeliveryFee,
  calculateDistance,
  getCenterCoordinates,
};
