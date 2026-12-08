const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const makeToken = user => jwt.sign({ id: user._id.toString(), role: user.role }, process.env.JWT_SECRET, { expiresIn: '1h' });
exports.register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (!name || typeof email !== 'string' || typeof password !== 'string' || !email.trim()) {
      return res.status(400).json({ success: false, message: 'Name, email and password are required.' });
    }
    if (password.length < 6) return res.status(400).json({ success: false, message: 'Password must contain at least 6 characters.' });
    const normalized = email.toLowerCase().trim();
    if (await User.findOne({ email: normalized })) return res.status(409).json({ success: false, message: 'An account with this email already exists.' });
    const user = await User.create({
      name,
      email: normalized,
      password: await bcrypt.hash(password, 12),
      phone: req.body.phone,
      role: 'patient'
    });
    res.status(201).json({ success: true, message: 'Patient account registered successfully.', token: makeToken(user), user: { id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (err) { next(err); }
};
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }
    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
    if (!user || !(await bcrypt.compare(password, user.password))) return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    res.status(200).json({ success: true, message: 'Login successful.', token: makeToken(user), user: { id: user._id, name: user.name, email: user.email, role: user.role, specialization: user.specialization } });
  } catch (err) { next(err); }
};
