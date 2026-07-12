const CloudModel = require('../models/cloudModel');
const { asyncHandler } = require('../middleware/errorHandler');

const CloudController = {
  getStats: asyncHandler(async (_req, res) => {
    const data = await CloudModel.getStats();
    res.json({ success: true, data });
  }),

  updateStats: asyncHandler(async (req, res) => {
    const data = await CloudModel.updateStats(req.body);
    res.json({ success: true, data });
  }),

  getBackupHistory: asyncHandler(async (req, res) => {
    const limit = req.query.limit || 10;
    const data = await CloudModel.getBackupHistory(limit);
    res.json({ success: true, data });
  }),

  triggerSync: asyncHandler(async (_req, res) => {
    const data = await CloudModel.triggerSync();
    res.json({ success: true, data });
  }),
};

module.exports = CloudController;
