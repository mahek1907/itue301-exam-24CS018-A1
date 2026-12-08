const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const User = require('../models/User');
const appointmentEvents = require('../events/appointmentEvents');
const { randomBytes } = require('crypto');

async function findDoctorForUser(userId) {
  let doctor = await Doctor.findOne({ userId });
  if (doctor) return doctor;

  const user = await User.findById(userId).select('name specialization role');
  if (!user || user.role !== 'doctor') return null;
  doctor = await Doctor.findOne({
    name: user.name,
    specialization: user.specialization,
    userId: { $exists: false }
  });
  if (!doctor) return null;

  doctor.userId = user._id;
  await doctor.save();
  return doctor;
}

exports.createAppointment = async (req, res, next) => {
  try {
    const { doctorId, date, timeSlot, visitType } = req.body;
    const doctor = await Doctor.findById(doctorId);
    if (!doctor) return res.status(400).json({ success: false, message: 'Doctor does not exist.' });
    if (!doctor.isAvailable) return res.status(400).json({ success: false, message: 'This doctor is currently unavailable.' });

    const appointmentDate = new Date(`${date}T00:00:00.000Z`);
    const existingAppointment = await Appointment.findOne({
      doctorId: doctor._id,
      date: appointmentDate,
      timeSlot,
      status: { $ne: 'cancelled' }
    });
    if (existingAppointment) {
      return res.status(409).json({ success: false, message: 'This appointment slot is already booked. Please choose another slot.' });
    }

    const normalizedVisitType = visitType || 'in-person';
    const fee = normalizedVisitType === 'video' ? Math.round(doctor.consultationFee * 0.8) : doctor.consultationFee;
    const appointment = await Appointment.create({
      appointmentNo: `MS${Date.now()}${randomBytes(4).toString('hex').toUpperCase()}`,
      patientId: req.user.id,
      doctorId: doctor._id,
      date: appointmentDate,
      timeSlot,
      visitType: normalizedVisitType,
      fee
    });

    const populated = await Appointment.findById(appointment._id)
      .populate('doctorId', 'name specialization consultationFee');
    const responseAppointment = { ...populated.toObject(), doctorName: doctor.name };
    appointmentEvents.emit('appointment-booked', {
      appointmentNo: appointment.appointmentNo,
      doctorName: doctor.name,
      date: appointment.date,
      timeSlot: appointment.timeSlot
    });
    res.status(201).json({ success: true, message: 'Appointment booked successfully.', appointment: responseAppointment });
  } catch (err) {
    if (err.code === 11000 && (err.keyPattern?.doctorId || err.message.includes('doctorId_1_date_1_timeSlot_1'))) {
      return res.status(409).json({ success: false, message: 'This appointment slot is already booked. Please choose another slot.' });
    }
    next(err);
  }
};

exports.getMyAppointments = async (req, res, next) => {
  try {
    const appointments = await Appointment.find({ patientId: req.user.id })
      .populate('doctorId', 'name specialization consultationFee')
      .sort({ date: -1, createdAt: -1 });
    res.status(200).json({ success: true, count: appointments.length, appointments: appointments.map(a => ({ ...a.toObject(), doctorName: a.doctorId?.name || 'Doctor' })) });
  } catch (err) { next(err); }
};

exports.cancelAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found.' });
    if (appointment.patientId.toString() !== req.user.id) return res.status(403).json({ success: false, message: 'You can cancel only your own appointments.' });
    if (appointment.status !== 'booked') return res.status(400).json({ success: false, message: 'Only booked appointments can be cancelled.' });
    appointment.status = 'cancelled'; await appointment.save();
    const updated = await Appointment.findById(appointment._id).populate('doctorId', 'name specialization');
    res.status(200).json({ success: true, message: 'Appointment cancelled.', appointment: updated });
  } catch (err) { next(err); }
};

exports.getDoctorAppointments = async (req, res, next) => {
  try {
    const doctor = await findDoctorForUser(req.user.id);
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor profile not found for this account.' });

    const appointments = await Appointment.find({ doctorId: doctor._id })
      .populate('patientId', 'name email phone')
      .populate('doctorId', 'name specialization')
      .sort({ date: 1, timeSlot: 1, createdAt: 1 });

    const today = new Date();
    const todayUtc = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
    const summary = {
      total: appointments.length,
      today: appointments.filter(appointment => appointment.date.getTime() === todayUtc.getTime()).length,
      booked: appointments.filter(appointment => appointment.status === 'booked').length,
      completed: appointments.filter(appointment => appointment.status === 'completed').length,
      todayDate: todayUtc.toISOString().slice(0, 10)
    };

    res.status(200).json({ success: true, count: appointments.length, summary, doctor: { _id: doctor._id, name: doctor.name, specialization: doctor.specialization, isAvailable: doctor.isAvailable }, appointments });
  } catch (err) { next(err); }
};

exports.updateAppointmentStatus = async (req, res, next) => {
  try {
    const allowedTransitions = { booked: 'checked-in', 'checked-in': 'in-consultation', 'in-consultation': 'completed' };
    const doctor = await findDoctorForUser(req.user.id);
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor profile not found for this account.' });

    const appointment = await Appointment.findOne({ _id: req.params.id, doctorId: doctor._id });
    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found.' });
    const nextStatus = allowedTransitions[appointment.status];
    if (!nextStatus || (req.body.status !== undefined && req.body.status !== nextStatus)) {
      return res.status(400).json({ success: false, message: 'Appointment status must advance by exactly one allowed step.' });
    }
    appointment.status = nextStatus; await appointment.save();
    const updated = await Appointment.findById(appointment._id).populate('patientId', 'name email').populate('doctorId', 'name specialization');
    res.status(200).json({ success: true, message: `Appointment status changed to ${updated.status}.`, appointment: updated });
  } catch (err) { next(err); }
};
