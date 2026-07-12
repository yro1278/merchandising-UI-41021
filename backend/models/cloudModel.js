const { pool } = require('../config/database');

const CloudModel = {
  async getStats() {
    const [rows] = await pool.query('SELECT * FROM cloud_stats LIMIT 1');
    return rows[0];
  },

  async updateStats(data) {
    const fields = [];
    const values = [];
    if (data.storage_used !== undefined) { fields.push('storage_used = ?'); values.push(data.storage_used); }
    if (data.storage_total !== undefined) { fields.push('storage_total = ?'); values.push(data.storage_total); }
    if (data.last_backup !== undefined) { fields.push('last_backup = ?'); values.push(data.last_backup); }
    if (data.sync_status !== undefined) { fields.push('sync_status = ?'); values.push(data.sync_status); }
    if (data.backup_retention !== undefined) { fields.push('backup_retention = ?'); values.push(data.backup_retention); }

    if (fields.length > 0) {
      await pool.query(`UPDATE cloud_stats SET ${fields.join(', ')} WHERE id = 1`);
    }
    return this.getStats();
  },

  async getBackupHistory(limit) {
    const [rows] = await pool.query(
      'SELECT * FROM cloud_backups ORDER BY backup_time DESC LIMIT ?',
      [limit || 10]
    );
    return rows;
  },

  async createBackup(data) {
    const [result] = await pool.query(
      `INSERT INTO cloud_backups (backup_type, size, duration, status)
       VALUES (?, ?, ?, ?)`,
      [data.backup_type, data.size, data.duration, data.status || 'Success']
    );
    return { id: result.insertId, ...data };
  },

  async triggerSync() {
    await pool.query('UPDATE cloud_stats SET sync_status = ? WHERE id = 1', ['Syncing']);
    setTimeout(async () => {
      await pool.query('UPDATE cloud_stats SET sync_status = ? WHERE id = 1', ['Online']);
    }, 2000);
    return { status: 'Syncing', message: 'Cloud sync initiated' };
  },
};

module.exports = CloudModel;
