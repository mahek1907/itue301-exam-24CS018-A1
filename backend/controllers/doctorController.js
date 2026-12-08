const Doctor = require('../models/Doctor');
const User = require('../models/User');
const { TIME_SLOTS } = require('../constants/appointment');
const NodeCache = require('node-cache');

const cache = new NodeCache({ stdTTL: 60 });
const CACHE_KEY = 'doctors:all';

exports.getDoctors = async (req, res, next) => {
  try {
    const cachedDoctors = cache.get(CACHE_KEY);
    if (cachedDoctors) {
      res.set('X-Cache', 'HIT');
      return res.status(200).json({ success: true, count: cachedDoctors.length, doctors: cachedDoctors, timeSlots: TIME_SLOTS });
    }

    const doctors = await Doctor.find().select('name specialization consultationFee isAvailable').sort({ name: 1 });
    cache.set(CACHE_KEY, doctors);
    res.set('X-Cache', 'MISS');
    res.status(200).json({ success: true, count: doctors.length, doctors, timeSlots: TIME_SLOTS });
  }
  catch (err) { next(err); }
};

async function findDoctorForUser(userId) {
  let doctor = await Doctor.findOne({ userId }).select('name specialization consultationFee isAvailable');
  if (doctor) return doctor;

  const user = await User.findById(userId).select('name specialization role');
  if (!user || user.role !== 'doctor') return null;

  doctor = await Doctor.findOne({
    name: user.name,
    specialization: user.specialization,
    userId: { $exists: false }
  })
    .select('name specialization consultationFee isAvailable');
  if (!doctor) return null;
  doctor.userId = user._id;
  await doctor.save();
  return doctor;
}

exports.getMyDoctorProfile = async (req, res, next) => {
  try {
    const doctor = await findDoctorForUser(req.user.id);
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found.' });
    res.status(200).json({ success: true, doctor });
  } catch (err) { next(err); }
};

exports.updateMyAvailability = async (req, res, next) => {
  try {
    if (typeof req.body.isAvailable !== 'boolean') {
      return res.status(400).json({ success: false, message: 'isAvailable must be a boolean.' });
    }

    const doctor = await findDoctorForUser(req.user.id);
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor profile not found for this account.' });
    doctor.isAvailable = req.body.isAvailable;
    await doctor.save();
    cache.del(CACHE_KEY);
    res.status(200).json({ success: true, message: 'Doctor availability updated.', doctor });
  } catch (err) { next(err); }
};

exports.toggleAvailability = async (req, res, next) => {
  try {
    const doctor = await findDoctorForUser(req.user.id);
    if (!doctor || doctor._id.toString() !== req.params.id) {
      return res.status(403).json({ success: false, message: 'You can update availability only for your own doctor profile.' });
    }
    doctor.isAvailable = typeof req.body.isAvailable === 'boolean' ? req.body.isAvailable : !doctor.isAvailable;
    await doctor.save();
    cache.del(CACHE_KEY);
    res.status(200).json({ success: true, message: 'Doctor availability updated.', doctor });
  } catch (err) { next(err); }
};
