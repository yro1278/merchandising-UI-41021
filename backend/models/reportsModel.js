const { pool } = require('../config/database');

const ReportsModel = {
  async getReportTypes() {
    const [rows] = await pool.query('SELECT * FROM report_types ORDER BY name');
    return rows;
  },

  async getScheduledReports() {
    const [rows] = await pool.query('SELECT * FROM scheduled_reports ORDER BY next_run');
    return rows;
  },

  async createScheduledReport(data) {
    const [result] = await pool.query(
      `INSERT INTO scheduled_reports (name, frequency, recipients, format, next_run, status)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [data.name, data.frequency, data.recipients, data.format, data.next_run, data.status || 'Active']
    );
    return { id: result.insertId, ...data };
  },

  async updateScheduledReport(id, fields) {
    const allowed = ['name', 'frequency', 'recipients', 'format', 'next_run', 'status'];
    const updates = [];
    const values = [];
    for (const [key, val] of Object.entries(fields)) {
      if (allowed.includes(key) && val !== undefined) {
        updates.push(`${key} = ?`);
        values.push(val);
      }
    }
    if (updates.length === 0) return null;
    values.push(id);
    await pool.query(`UPDATE scheduled_reports SET ${updates.join(', ')} WHERE id = ?`, values);
    const [rows] = await pool.query('SELECT * FROM scheduled_reports WHERE id = ?', [id]);
    return rows[0];
  },

  async deleteScheduledReport(id) {
    await pool.query('DELETE FROM scheduled_reports WHERE id = ?', [id]);
  },

  async generateReport(type, params) {
    switch (type) {
      case 'sales':
        return this._generateSalesReport(params);
      case 'supplier':
        return this._generateSupplierReport(params);
      case 'inventory':
        return this._generateInventoryReport(params);
      default:
        return { message: `Report type "${type}" generated`, generated_at: new Date().toISOString() };
    }
  },

  async _generateSalesReport(params) {
    const [trend] = await pool.query('SELECT * FROM sales_trend WHERE year = ?', [params?.year || new Date().getFullYear()]);
    const [summary] = await pool.query(
      'SELECT COUNT(*) as total, SUM(total_amount) as revenue FROM sales_transactions'
    );
    return { type: 'sales', data: { trend, summary: summary[0] }, generated_at: new Date().toISOString() };
  },

  async _generateSupplierReport() {
    const [suppliers] = await pool.query('SELECT * FROM suppliers ORDER BY rating DESC');
    return { type: 'supplier', data: suppliers, generated_at: new Date().toISOString() };
  },

  async _generateInventoryReport() {
    const [items] = await pool.query('SELECT * FROM inventory_items ORDER BY status, name');
    const [summary] = await pool.query(
      `SELECT COUNT(*) as total, SUM(value) as total_value,
       SUM(CASE WHEN status != 'Healthy' THEN 1 ELSE 0 END) as alerts
       FROM inventory_items`
    );
    return { type: 'inventory', data: { items, summary: summary[0] }, generated_at: new Date().toISOString() };
  },
};

module.exports = ReportsModel;
