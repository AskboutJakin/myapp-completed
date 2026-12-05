// booking.js
//
// Handles the "Book a Room" form on booking.html.

async function populateRoomSelect() {
  const select = document.getElementById("room-select");
  const statusEl = document.getElementById("form-status");

  try {
    const rooms = await getRooms();
    rooms.forEach((room) => {
      const option = document.createElement("option");
      option.value = room.id;
      option.textContent = `${room.name} (up to ${room.capacity})`;
      select.appendChild(option);
    });
  } catch (err) {
    statusEl.textContent = "Could not load rooms: " + err.message;
    statusEl.className = "status-message error";
  }
}

async function handleBookingSubmit(event) {
  event.preventDefault();

  const form = event.target;
  const statusEl = document.getElementById("form-status");

  const bookingData = {
    roomId: document.getElementById("room-select").value,
    clubName: document.getElementById("club-name").value.trim(),
    date: document.getElementById("date").value,
    startTime: document.getElementById("start-time").value,
    endTime: document.getElementById("end-time").value,
    purpose: document.getElementById("purpose").value.trim(),
  };

  // Client-side validation
  if (bookingData.endTime <= bookingData.startTime) {
    statusEl.textContent = "End time must be after start time.";
    statusEl.className = "status-message error";
    return;
  }

  try {
    await createBooking(bookingData);
    statusEl.textContent = "Booking created! See it under My Bookings.";
    statusEl.className = "status-message success";
    form.reset();
  } catch (err) {
    statusEl.textContent = err.message;
    statusEl.className = "status-message error";
  }
}

document.addEventListener("DOMContentLoaded", () => {
  // Don't allow picking dates in the past
  const today = new Date();
  const iso = new Date(today.getTime() - today.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
  document.getElementById("date").min = iso;

  populateRoomSelect();
  document
    .getElementById("booking-form")
    .addEventListener("submit", handleBookingSubmit);
});
