require("dotenv").config();
const express = require("express");
const { checkAvailability, createBooking } = require("./src/vapiTools");

const app = express();
app.use(express.json());

// Health check
app.get("/", (req, res) => {
  res.send("Dental Voice Agent is running!");
});

// VAPI calls this to check available slots
app.post("/check-availability", async (req, res) => {
  const { date } = req.body;
  const result = await checkAvailability(date);
  res.json(result);
});

// VAPI calls this to book an appointment
app.post("/book-appointment", async (req, res) => {
  const { name, phone, email, date, time, reason } = req.body;
  const result = await createBooking(name, phone, email, date, time, reason);
  res.json(result);
});

// VAPI webhook - called when call ends
app.post("/vapi-webhook", async (req, res) => {
  const { message } = req.body;

  if (message.type === "end-of-call-report") {
    console.log("Call ended:", message.call.id);
    console.log("Summary:", message.summary);
  }

  res.json({ received: true });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});