const { pool } = require('../config/database');

const UserModel = {
  async findAll() {
    const [rows] = await pool.query(
      'SELECT id, name, email, role, department, status, last_login FROM users ORDER BY created_at DESC'
    );
    return rows;
  },

  async findById(id) {
    const [rows] = await pool.query(
      'SELECT id, name, email, role, department, status, last_login FROM users WHERE id = ?',
      [id]
    );
    return rows[0];
  },

  async findByEmail(email) {
    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    return rows[0];
  },

  async create({ name, email, password, role, department }) {
    const bcrypt = require('bcryptjs');
    const hashedPassword = await bcrypt.hash(password, 10);
    const [result] = await pool.query(
      'INSERT INTO users (name, email, password, role, department, status) VALUES (?, ?, ?, ?, ?, ?)',
      [name, email, hashedPassword, role || 'Staff', department || 'General', 'Active']
    );
    return { id: result.insertId, name, email, role: role || 'Staff', department: department || 'General', status: 'Active' };
  },

  async update(id, fields) {
    const allowed = ['name', 'email', 'role', 'department', 'status'];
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
    await pool.query(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`, values);
    return this.findById(id);
  },

  async updatePassword(id, newPassword) {
    const bcrypt = require('bcryptjs');
    const hashed = await bcrypt.hash(newPassword, 10);
    await pool.query('UPDATE users SET password = ? WHERE id = ?', [hashed, id]);
  },

  async updateLastLogin(id) {
    await pool.query('UPDATE users SET last_login = NOW() WHERE id = ?', [id]);
  },

  async delete(id) {
    await pool.query('DELETE FROM users WHERE id = ?', [id]);
  },

  async count() {
    const [rows] = await pool.query('SELECT COUNT(*) as count FROM users');
    return rows[0].count;
  },

  async countByStatus() {
    const [rows] = await pool.query('SELECT status, COUNT(*) as count FROM users GROUP BY status');
    return rows;
  },
};

module.exports = UserModel;
