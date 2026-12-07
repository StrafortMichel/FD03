'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {
  haversineDistanceKm, median, roundToNearest50,
  calculateFallbackFare, calculateRecommendation
} = require('../server/estimator');

test('Haversine distance is zero for identical coordinates', () => {
  assert.equal(haversineDistanceKm(3.8667, 11.5167, 3.8667, 11.5167), 0);
});

test('Haversine distance returns a plausible positive distance', () => {
  const distance = haversineDistanceKm(3.8667, 11.5167, 3.8329, 11.5231);
  assert.ok(distance > 3 && distance < 4);
});

test('median handles odd and even sample sizes', () => {
  assert.equal(median([500, 300, 400]), 400);
  assert.equal(median([500, 300, 400, 600]), 450);
});

test('prices are rounded to nearest 50 FCFA', () => {
  assert.equal(roundToNearest50(1124), 1100);
  assert.equal(roundToNearest50(1126), 1150);
});

test('shared-place fallback charges only distance beyond 3 km', () => {
  assert.equal(calculateFallbackFare(2, 'place', 'day'), 300);
  assert.equal(calculateFallbackFare(5, 'place', 'day'), 400);
});

test('private-course fallback and night multiplier are applied', () => {
  assert.equal(calculateFallbackFare(4, 'course', 'day'), 3000);
  assert.equal(calculateFallbackFare(4, 'course', 'night'), 3600);
});

test('3 or more reports use their median, not the mean', () => {
  const result = calculateRecommendation({
    reports: [{ price: 500 }, { price: 500 }, { price: 5000 }],
    distanceKm: 2, rideType: 'place', period: 'day'
  });
  assert.equal(result.recommendedPrice, 500);
  assert.equal(result.source, 'community');
  assert.equal(result.isEstimate, false);
});

test('fewer than 3 reports use the fallback and clearly label it an estimate', () => {
  const result = calculateRecommendation({
    reports: [{ price: 500 }, { price: 600 }],
    distanceKm: 5, rideType: 'place', period: 'night'
  });
  assert.equal(result.recommendedPrice, 500); // (300 + (5-3)*50) * 1.2 = 480, rounded to 500
  assert.equal(result.source, 'estimate');
  assert.equal(result.isEstimate, true);
});

test('recommendation includes a price range (community: min/max, estimate: +/-20%)', () => {
  const { calculateRecommendation } = require('../server/estimator');
  const community = calculateRecommendation({ reports: [{ price: 500 }, { price: 550 }, { price: 500 }], distanceKm: 5, rideType: 'place', period: 'day' });
  assert.deepEqual(community.priceRange, { min: 500, max: 550 });
  const estimate = calculateRecommendation({ reports: [], distanceKm: 5, rideType: 'course', period: 'day' });
  assert.equal(estimate.recommendedPrice, 3250);
  assert.deepEqual(estimate.priceRange, { min: 2600, max: 3900 });
});
