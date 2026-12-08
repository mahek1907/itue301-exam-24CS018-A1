const appointmentEvents = require('../events/appointmentEvents');

function delay(milliseconds) {
  return new Promise(resolve => setTimeout(resolve, milliseconds));
}

async function sendReminder(appointment) {
  try {
    console.log(`[REMINDER] start ${new Date().toISOString()} appointmentNo=${appointment.appointmentNo}`);
    await delay(2000);
    console.log(`[REMINDER] done ${new Date().toISOString()} appointmentNo=${appointment.appointmentNo}`);
  } catch (error) {
    console.error(`[REMINDER] error ${new Date().toISOString()}: ${error.message}`);
  }
}

appointmentEvents.on('appointment-booked', appointment => {
  void sendReminder(appointment);
});
