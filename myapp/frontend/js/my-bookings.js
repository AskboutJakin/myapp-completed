// my-bookings.js
//
// Renders the list of bookings on my-bookings.html and lets the
// user cancel a booking.

// Escape user-entered text before putting it into innerHTML
function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text == null ? "" : String(text);
  return div.innerHTML;
}

function bookingToHtml(booking, roomName) {
  return `
    <div class="booking-item">
      <div>
        <h3>${escapeHtml(roomName)}</h3>
        <p><strong>Club:</strong> ${escapeHtml(booking.clubName)}</p>
        <p><strong>When:</strong> ${escapeHtml(booking.date)},
           ${escapeHtml(booking.startTime)} &ndash; ${escapeHtml(booking.endTime)}</p>
        ${booking.purpose ? `<p><strong>Purpose:</strong> ${escapeHtml(booking.purpose)}</p>` : ""}
      </div>
      <button type="button" data-id="${escapeHtml(booking.id)}">Cancel</button>
    </div>
  `;
}

async function renderBookings() {
  const container = document.getElementById("bookings-list");

  try {
    const [bookings, rooms] = await Promise.all([getBookings(), getRooms()]);

    if (!bookings || bookings.length === 0) {
      container.innerHTML =
        '<p>No bookings yet. <a href="booking.html">Book a room</a> to get started!</p>';
      return;
    }

    const roomNames = {};
    rooms.forEach((r) => (roomNames[r.id] = r.name));

    // Soonest first
    const sorted = [...bookings].sort((a, b) =>
      (a.date + a.startTime).localeCompare(b.date + b.startTime)
    );

    container.innerHTML = sorted
      .map((b) => bookingToHtml(b, roomNames[b.roomId] || b.roomId))
      .join("");

    container.querySelectorAll("button[data-id]").forEach((button) => {
      button.addEventListener("click", () =>
        handleCancelClick(button.dataset.id)
      );
    });
  } catch (err) {
    container.innerHTML = `<p class="status-message error">Could not load bookings: ${escapeHtml(err.message)}</p>`;
  }
}

async function handleCancelClick(bookingId) {
  if (!confirm("Cancel this booking?")) return;
  try {
    await deleteBooking(bookingId);
  } catch (err) {
    alert("Could not cancel booking: " + err.message);
  }
  await renderBookings();
}

document.addEventListener("DOMContentLoaded", renderBookings);
