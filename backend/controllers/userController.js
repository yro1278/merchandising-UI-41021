const UserModel = require('../models/userModel');
const { asyncHandler } = require('../middleware/errorHandler');

const UserController = {
  getAll: asyncHandler(async (req, res) => {
    const data = await UserModel.findAll();
    res.json({ success: true, data });
  }),

  getById: asyncHandler(async (req, res) => {
    const user = await UserModel.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, data: user });
  }),

  create: asyncHandler(async (req, res) => {
    const { name, email, password, role, department } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email, and password are required' });
    }
    const existing = await UserModel.findByEmail(email);
    if (existing) {
      return res.status(409).json({ success: false, message: 'Email already registered' });
    }
    const user = await UserModel.create({ name, email, password, role, department });
    res.status(201).json({ success: true, data: user });
  }),

  update: asyncHandler(async (req, res) => {
    const user = await UserModel.update(req.params.id, req.body);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, data: user });
  }),

  delete: asyncHandler(async (req, res) => {
    await UserModel.delete(req.params.id);
    res.json({ success: true, message: 'User deleted successfully' });
  }),

  getCount: asyncHandler(async (_req, res) => {
    const count = await UserModel.count();
    const byStatus = await UserModel.countByStatus();
    res.json({ success: true, data: { total: count, byStatus } });
  }),
};

module.exports = UserController;
