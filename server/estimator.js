'use strict';

const EARTH_RADIUS_KM = 6371;

function haversineDistanceKm(lat1, lon1, lat2, lon2) {
  const toRad = (degrees) => (degrees * Math.PI) / 180;
  const dLat = toRad(Number(lat2) - Number(lat1));
  const dLon = toRad(Number(lon2) - Number(lon1));
  const a = Math.sin(dLat / 2) ** 2
    + Math.cos(toRad(Number(lat1))) * Math.cos(toRad(Number(lat2)))
    * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(Math.min(1, a)));
}

function median(values) {
  if (!Array.isArray(values) || values.length === 0) {
    throw new Error('Median requires at least one value.');
  }
  const sorted = values.map(Number).sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2
    ? sorted[middle]
    : (sorted[middle - 1] + sorted[middle]) / 2;
}

function roundToNearest50(amount) {
  return Math.round(Number(amount) / 50) * 50;
}

function calculateFallbackFare(distanceKm, rideType, period) {
  let fare;
  if (rideType === 'place') {
    fare = 300 + Math.max(0, distanceKm - 3) * 50;
  } else if (rideType === 'course') {
    fare = 2000 + distanceKm * 250;
  } else {
    throw new Error('Invalid ride type.');
  }
  if (period === 'night') fare *= 1.2;
  return roundToNearest50(fare);
}

function calculateRecommendation({ reports, distanceKm, rideType, period }) {
  if (reports.length >= 3) {
    const prices = reports.map((report) => Number(report.price));
    return {
      recommendedPrice: roundToNearest50(median(prices)),
      priceRange: { min: roundToNearest50(Math.min(...prices)), max: roundToNearest50(Math.max(...prices)) },
      reportCount: reports.length,
      source: 'community',
      isEstimate: false,
      message: 'Based on the median of prices reported by the community.'
    };
  }
  const fallback = calculateFallbackFare(distanceKm, rideType, period);
  return {
    recommendedPrice: fallback,
    // No real data: show a +/-20% band around the formula.
    priceRange: { min: roundToNearest50(fallback * 0.8), max: roundToNearest50(fallback * 1.2) },
    reportCount: reports.length,
    source: 'estimate',
    isEstimate: true,
    message: 'Estimation only: fewer than 3 matching reports are available.'
  };
}

module.exports = {
  haversineDistanceKm,
  median,
  roundToNearest50,
  calculateFallbackFare,
  calculateRecommendation
};
