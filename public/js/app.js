'use strict';

const $ = (selector) => document.querySelector(selector);
const money = (amount) => new Intl.NumberFormat('en-US').format(Number(amount));
let places = [];

function setFeedback(element, message, kind) {
  element.textContent = message;
  element.className = `alert ${kind}`;
  element.hidden = false;
}

function fillPlaceSelect(select, selectedValue = '') {
  select.replaceChildren();
  const placeholder = document.createElement('option');
  placeholder.value = '';
  placeholder.textContent = 'Select a location';
  select.append(placeholder);
  places.forEach((place) => {
    const option = document.createElement('option');
    option.value = place.id;
    option.textContent = place.name;
    select.append(option);
  });
  if (selectedValue) select.value = selectedValue;
}

async function loadPlaces() {
  const selects = ['#origin', '#destination', '#report-origin', '#report-destination'].map($);
  try {
    const response = await fetch('/api/places');
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Could not load locations.');
    places = data.places;
    selects.forEach((select) => fillPlaceSelect(select));
  } catch (error) {
    selects.forEach((select) => {
      select.replaceChildren(new Option('Unable to load locations', ''));
    });
    setFeedback($('#estimate-error'), error.message, 'error');
  }
}

$('#estimate-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = $('#estimate-button');
  const errorBox = $('#estimate-error');
  errorBox.hidden = true;
  const from = $('#origin').value;
  const to = $('#destination').value;
  if (!from || !to) return setFeedback(errorBox, 'Please select both locations.', 'error');
  if (from === to) return setFeedback(errorBox, 'Origin and destination must be different.', 'error');
  button.disabled = true;
  button.textContent = 'Calculating…';
  try {
    const params = new URLSearchParams({ from, to, type: $('#ride-type').value, period: $('#period').value });
    const response = await fetch(`/api/estimate?${params}`);
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Unable to calculate the fare.');
    $('#result-placeholder').hidden = true;
    $('#result-content').hidden = false;
    $('#result-price').textContent = money(data.recommendedPrice);
    $('#result-origin').textContent = data.origin.name;
    $('#result-destination').textContent = data.destination.name;
    $('#result-distance').textContent = `${data.distanceKm} km`;
    $('#result-range').textContent = `${money(data.priceRange.min)} – ${money(data.priceRange.max)} FCFA`;
    $('#result-count').textContent = data.reportCount;
    $('#result-message').textContent = data.message;
    const badge = $('#result-source');
    badge.textContent = data.isEstimate ? 'ESTIMATION · LIMITED DATA' : 'COMMUNITY MEDIAN';
    badge.className = `source-badge${data.isEstimate ? ' estimate' : ''}`;
  } catch (error) {
    setFeedback(errorBox, error.message, 'error');
  } finally {
    button.disabled = false;
    button.innerHTML = 'Get recommended price <span>→</span>';
  }
});

$('#report-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = $('#report-button');
  const feedback = $('#report-feedback');
  feedback.hidden = true;
  const payload = {
    originId: $('#report-origin').value,
    destinationId: $('#report-destination').value,
    rideType: $('#report-type').value,
    period: $('#report-period').value,
    price: Number($('#report-price').value)
  };
  if (!payload.originId || !payload.destinationId) return setFeedback(feedback, 'Please select both locations.', 'error');
  if (payload.originId === payload.destinationId) return setFeedback(feedback, 'Origin and destination must be different.', 'error');
  if (!Number.isInteger(payload.price) || payload.price < 100 || payload.price > 10000) return setFeedback(feedback, 'Enter a whole-number price between 100 and 10,000 FCFA.', 'error');
  button.disabled = true;
  button.textContent = 'Submitting…';
  try {
    const response = await fetch('/api/reports', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Unable to submit your report.');
    setFeedback(feedback, data.message, 'success');
    $('#report-price').value = '';
    // Show the updated recommendation for the trip that was just reported (no page reload).
    $('#origin').value = payload.originId;
    $('#destination').value = payload.destinationId;
    $('#ride-type').value = payload.rideType;
    $('#period').value = payload.period;
    $('#estimate-form').requestSubmit();
  } catch (error) {
    setFeedback(feedback, error.message, 'error');
  } finally {
    button.disabled = false;
    button.innerHTML = 'Submit my report <span>→</span>';
  }
});

$('#year').textContent = new Date().getFullYear();
loadPlaces();
