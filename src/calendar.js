const { google } = require("googleapis");
const path = require("path");

const auth = new google.auth.GoogleAuth({
  keyFile: path.join(__dirname, "../service-account.json"),
  scopes: ["https://www.googleapis.com/auth/calendar"],
});

const calendar = google.calendar({ version: "v3", auth });
const CALENDAR_ID = process.env.GOOGLE_CALENDAR_ID;

// Check available slots for a given date
async function getAvailableSlots(date) {
  const startOfDay = new Date(date);
  startOfDay.setHours(8, 0, 0, 0);

  const endOfDay = new Date(date);
  endOfDay.setHours(17, 0, 0, 0);

  const response = await calendar.freebusy.query({
    requestBody: {
      timeMin: startOfDay.toISOString(),
      timeMax: endOfDay.toISOString(),
      items: [{ id: CALENDAR_ID }],
    },
  });

  const busy = response.data.calendars[CALENDAR_ID].busy;
  const slots = [];

  for (let hour = 8; hour < 17; hour++) {
    const slotStart = new Date(date);
    slotStart.setHours(hour, 0, 0, 0);
    const slotEnd = new Date(date);
    slotEnd.setHours(hour + 1, 0, 0, 0);

    const isBusy = busy.some((b) => {
      return new Date(b.start) < slotEnd && new Date(b.end) > slotStart;
    });

    if (!isBusy) {
      slots.push(`${hour}:00 - ${hour + 1}:00`);
    }
  }

  return slots;
}

// Book an appointment
async function bookAppointment(name, phone, date, time, reason) {
  const [hour] = time.split(":");
  const start = new Date(date);
  start.setHours(parseInt(hour), 0, 0, 0);

  const end = new Date(date);
  end.setHours(parseInt(hour) + 1, 0, 0, 0);

  const event = await calendar.events.insert({
    calendarId: CALENDAR_ID,
    requestBody: {
      summary: `Dental Appointment - ${name}`,
      description: `Patient: ${name}\nPhone: ${phone}\nReason: ${reason}`,
      start: { dateTime: start.toISOString() },
      end: { dateTime: end.toISOString() },
    },
  });

  return event.data;
}

module.exports = { getAvailableSlots, bookAppointment };