const InventoryModel = require('../models/inventoryModel');
const { asyncHandler } = require('../middleware/errorHandler');

const InventoryController = {
  getAll: asyncHandler(async (req, res) => {
    const { category, status, search, limit, offset } = req.query;
    const data = await InventoryModel.findAll({ category, status, search, limit, offset });
    res.json({ success: true, data });
  }),

  getById: asyncHandler(async (req, res) => {
    const item = await InventoryModel.findById(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Item not found' });
    res.json({ success: true, data: item });
  }),

  getBySku: asyncHandler(async (req, res) => {
    const item = await InventoryModel.findBySku(req.params.sku);
    if (!item) return res.status(404).json({ success: false, message: 'Item not found' });
    res.json({ success: true, data: item });
  }),

  create: asyncHandler(async (req, res) => {
    const item = await InventoryModel.create(req.body);
    res.status(201).json({ success: true, data: item });
  }),

  update: asyncHandler(async (req, res) => {
    const item = await InventoryModel.update(req.params.id, req.body);
    if (!item) return res.status(404).json({ success: false, message: 'Item not found' });
    res.json({ success: true, data: item });
  }),

  delete: asyncHandler(async (req, res) => {
    const item = await InventoryModel.findById(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Item not found' });
    await InventoryModel.delete(req.params.id);
    res.json({ success: true, message: 'Item deleted successfully' });
  }),

  getSummary: asyncHandler(async (_req, res) => {
    const data = await InventoryModel.getSummary();
    res.json({ success: true, data });
  }),

  getLowStock: asyncHandler(async (_req, res) => {
    const data = await InventoryModel.getLowStock();
    res.json({ success: true, data });
  }),
};

module.exports = InventoryController;
