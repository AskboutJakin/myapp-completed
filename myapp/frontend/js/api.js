// api.js
//
// This file is the ONLY place that talks to the backend.
// rooms.js / booking.js / my-bookings.js all call the functions below -
// they never use fetch() directly.
//
// Integrated version (Stage 3): every function calls the Express API.
// The app must be opened through the server (http://localhost:3000),
// not by double-clicking the HTML files.

// Parse a response; throw an Error with the server's message if it failed.
async function handleResponse(response) {
  let data = null;
  try {
    data = await response.json();
  } catch (e) {
    // response had no JSON body
  }
  if (!response.ok) {
    const message = (data && data.error) || `Request failed (${response.status})`;
    throw new Error(message);
  }
  return data;
}

// ---------- Rooms ----------

async function getRooms() {
  const response = await fetch("/api/rooms");
  return await handleResponse(response);
}

async function getRoomById(id) {
  const response = await fetch(`/api/rooms/${encodeURIComponent(id)}`);
  return await handleResponse(response);
}

// ---------- Bookings ----------

async function getBookings() {
  const response = await fetch("/api/bookings");
  return await handleResponse(response);
}

async function createBooking(bookingData) {
  // bookingData: { roomId, clubName, date, startTime, endTime, purpose }
  const response = await fetch("/api/bookings", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(bookingData),
  });
  return await handleResponse(response);
}

async function deleteBooking(id) {
  const response = await fetch(`/api/bookings/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
  return await handleResponse(response);
}
