const { getAvailableSlots, bookAppointment } = require("./calendar");
const { sendSMS, sendEmail } = require("./notify");

// Check available slots for a date
async function checkAvailability(date) {
  try {
    const slots = await getAvailableSlots(date);
    if (slots.length === 0) {
      return { available: false, message: "No available slots on this date." };
    }
    return { available: true, slots };
  } catch (error) {
    return { error: error.message };
  }
}

// Book an appointment and send notifications
async function createBooking(name, phone, email, date, time, reason) {
  try {
    const appointment = await bookAppointment(name, phone, date, time, reason);

    // Send SMS
    await sendSMS(phone, name, date, time);

    // Send email if provided
    if (email) {
      await sendEmail(email, name, date, time, reason);
    }

    return {
      success: true,
      message: `Appointment booked for ${name} on ${date} at ${time}. Confirmation sent!`,
      appointmentId: appointment.id,
    };
  } catch (error) {
    return { error: error.message };
  }
}

module.exports = { checkAvailability, createBooking };