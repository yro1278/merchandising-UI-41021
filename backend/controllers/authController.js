const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const UserModel = require('../models/userModel');
const AuditModel = require('../models/auditModel');
const { asyncHandler } = require('../middleware/errorHandler');
require('dotenv').config();

const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret_key';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '24h';

const AuthController = {
  login: asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }

    const user = await UserModel.findByEmail(email);
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    if (user.status === 'Suspended') {
      return res.status(403).json({ success: false, message: 'Account is suspended' });
    }

    await UserModel.updateLastLogin(user.id);

    const token = jwt.sign(
      { id: user.id, email: user.email, name: user.name, role: user.role },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    await AuditModel.create({
      log_id: `LOG-${Date.now()}`,
      user_name: user.name,
      role: user.role,
      action: 'User logged in',
      module: 'Auth',
      ip_address: req.ip,
      result: 'Success',
    });

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          department: user.department,
        },
      },
    });
  }),

  logout: asyncHandler(async (req, res) => {
    if (req.user) {
      await AuditModel.create({
        log_id: `LOG-${Date.now()}`,
        user_name: req.user.name,
        role: req.user.role,
        action: 'User logged out',
        module: 'Auth',
        ip_address: req.ip,
        result: 'Success',
      });
    }
    res.json({ success: true, message: 'Logged out successfully' });
  }),

  me: asyncHandler(async (req, res) => {
    const user = await UserModel.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    res.json({ success: true, data: user });
  }),

  register: asyncHandler(async (req, res) => {
    const { name, email, password, role, department } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email, and password are required' });
    }

    const existing = await UserModel.findByEmail(email);
    if (existing) {
      return res.status(409).json({ success: false, message: 'Email already registered' });
    }

    const user = await UserModel.create({ name, email, password, role, department });

    await AuditModel.create({
      log_id: `LOG-${Date.now()}`,
      user_name: req.user ? req.user.name : 'System',
      role: req.user ? req.user.role : 'System',
      action: `Created new user: ${name}`,
      module: 'User Mgmt.',
      ip_address: req.ip,
      result: 'Success',
    });

    res.status(201).json({ success: true, data: user });
  }),

  changePassword: asyncHandler(async (req, res) => {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, message: 'Current and new password are required' });
    }

    const user = await UserModel.findByEmail(req.user.email);
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Current password is incorrect' });
    }

    await UserModel.updatePassword(req.user.id, newPassword);
    res.json({ success: true, message: 'Password changed successfully' });
  }),
};

module.exports = AuthController;
