const express = require('express');
const router = express.Router();
const CloudController = require('../controllers/cloudController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.get('/stats', CloudController.getStats);
router.put('/stats', CloudController.updateStats);
router.get('/backups', CloudController.getBackupHistory);
router.post('/sync', CloudController.triggerSync);

module.exports = router;
