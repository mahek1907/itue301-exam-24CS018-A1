require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Doctor = require('../models/Doctor');
const User = require('../models/User');

const doctors = [
  { name: 'Dr. A. Sharma', specialization: 'General Physician', consultationFee: 500, isAvailable: true, email: 'doctor.sharma@medislot.test' },
  { name: 'Dr. R. Patel', specialization: 'Cardiologist', consultationFee: 1200, isAvailable: true, email: 'doctor.patel@medislot.test' },
  { name: 'Dr. S. Iyer', specialization: 'Dermatologist', consultationFee: 900, isAvailable: false, email: 'doctor.iyer@medislot.test' }
];

(async () => {
  try {
    const uri = process.env.MONGODB_URI || process.env.MONGO_URI;
    if (!uri) throw new Error('MONGODB_URI or MONGO_URI is missing from .env');
    await mongoose.connect(uri);

    const passwordOverride = process.env.SEED_DOCTOR_PASSWORD || process.argv[3];
    const primaryEmailOverride = process.env.SEED_DOCTOR_EMAIL || process.argv[2];
    const primaryEmail = (primaryEmailOverride || doctors[0].email).toLowerCase().trim();
    const accountEmails = [];

    for (const [index, seed] of doctors.entries()) {
      const email = index === 0 ? primaryEmail : seed.email;
      const nameOverride = process.env.SEED_DOCTOR_NAME || process.argv[4];
      const name = index === 0 && nameOverride ? nameOverride : seed.name;
      const doctor = await Doctor.findOneAndUpdate(
        { name: seed.name, specialization: seed.specialization },
        { $set: { name: seed.name, specialization: seed.specialization, consultationFee: seed.consultationFee, isAvailable: seed.isAvailable } },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );

      let user = doctor.userId ? await User.findById(doctor.userId) : null;
      if (!user) user = await User.findOne({ email });
      if (!user) user = await User.findOne({ name: seed.name, specialization: seed.specialization, role: 'doctor' });
      if (user && user.role !== 'doctor') {
        throw new Error('A seed doctor profile is linked to a non-doctor account.');
      }

      if (user) {
        if (index === 0 && primaryEmailOverride) user.email = email;
        if (index === 0 && nameOverride) user.name = name;
        if (passwordOverride) user.password = await bcrypt.hash(passwordOverride, 12);
      } else {
        const hashedPassword = await bcrypt.hash(passwordOverride || 'Doctor@123', 12);
        user = new User({
          name,
          email,
          password: hashedPassword,
          role: 'doctor',
          specialization: seed.specialization
        });
      }
      await user.save();

      doctor.userId = user._id;
      await doctor.save();
      accountEmails.push(user.email);
    }

    console.log(`Seeded or updated ${doctors.length} doctors and linked doctor login accounts.`);
    console.log(`Doctor login emails: ${accountEmails.join(', ')}`);
    console.log('New demo accounts use Doctor@123 unless SEED_DOCTOR_PASSWORD is set; existing doctor passwords are preserved unless explicitly overridden.');
  } catch (err) {
    console.error(`Doctor seeding failed: ${err.message}`);
    process.exitCode = 1;
  } finally {
    if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
  }
})();
