// Stage 2: Bookings API
//
// Endpoints to implement in this file:
//   GET    /api/bookings       -> return the full list of bookings
//   POST   /api/bookings       -> create a new booking, save it to bookings.json
//   DELETE /api/bookings/:id   -> remove a booking by id
//
// A booking object looks like this:
// {
//   "id": "b1",              // generate with Date.now().toString()
//   "roomId": "r1",
//   "clubName": "Chess Club",
//   "date": "2026-10-01",
//   "startTime": "14:00",
//   "endTime": "15:00",
//   "purpose": "Weekly meeting"
// }

const express = require("express");
const router = express.Router();
const { readData, writeData } = require("../utils/jsonStore");

const REQUIRED_FIELDS = ["roomId", "clubName", "date", "startTime", "endTime"];
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

// Two bookings overlap if they are in the same room, on the same date,
// and one starts before the other ends. ("HH:MM" strings compare correctly.)
function overlaps(a, b) {
  return (
    a.roomId === b.roomId &&
    a.date === b.date &&
    a.startTime < b.endTime &&
    b.startTime < a.endTime
  );
}

// GET /api/bookings
router.get("/", (req, res) => {
  res.json(readData("bookings.json"));
});

// POST /api/bookings
router.post("/", (req, res) => {
  const body = req.body || {};

  const missing = REQUIRED_FIELDS.filter(
    (f) => typeof body[f] !== "string" || body[f].trim() === ""
  );
  if (missing.length > 0) {
    return res
      .status(400)
      .json({ error: `Missing required field(s): ${missing.join(", ")}` });
  }

  const newBooking = {
    id: Date.now().toString(),
    roomId: body.roomId.trim(),
    clubName: body.clubName.trim(),
    date: body.date.trim(),
    startTime: body.startTime.trim(),
    endTime: body.endTime.trim(),
    purpose: typeof body.purpose === "string" ? body.purpose.trim() : "",
  };

  if (!DATE_RE.test(newBooking.date)) {
    return res.status(400).json({ error: "Date must be in YYYY-MM-DD format" });
  }
  if (!TIME_RE.test(newBooking.startTime) || !TIME_RE.test(newBooking.endTime)) {
    return res.status(400).json({ error: "Times must be in HH:MM format" });
  }
  if (newBooking.endTime <= newBooking.startTime) {
    return res.status(400).json({ error: "End time must be after start time" });
  }

  const rooms = readData("rooms.json");
  if (!rooms.some((r) => r.id === newBooking.roomId)) {
    return res.status(400).json({ error: "Unknown room" });
  }

  const bookings = readData("bookings.json");
  if (bookings.some((b) => overlaps(b, newBooking))) {
    return res
      .status(409)
      .json({ error: "That room is already booked for an overlapping time" });
  }

  // Keep ids unique even if two bookings are created in the same millisecond
  while (bookings.some((b) => b.id === newBooking.id)) {
    newBooking.id = String(Number(newBooking.id) + 1);
  }

  bookings.push(newBooking);
  writeData("bookings.json", bookings);
  res.status(201).json(newBooking);
});

// DELETE /api/bookings/:id
router.delete("/:id", (req, res) => {
  const bookings = readData("bookings.json");
  const remaining = bookings.filter((b) => b.id !== req.params.id);

  if (remaining.length === bookings.length) {
    return res.status(404).json({ error: "Booking not found" });
  }

  writeData("bookings.json", remaining);
  res.status(200).json({ message: "Booking canceled" });
});

module.exports = router;
