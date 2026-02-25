/**
 * Settings Routes
 * Manage application settings
 */

const express = require('express');
const { authMiddleware, adminMiddleware } = require('../config/auth');

module.exports = (db) => {
  const router = express.Router();

  /**
   * GET /api/settings
   * Get all settings (admin only)
   */
  router.get('/', authMiddleware, adminMiddleware, async (req, res) => {
    try {
      const settings = await db.all('SELECT * FROM settings');
      const settingsObj = {};
      settings.forEach(s => {
        settingsObj[s.key] = s.value;
      });
      res.json(settingsObj);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  /**
   * GET /api/settings/public
   * Get public settings (no auth required)
   */
  router.get('/public', async (req, res) => {
    try {
      const settings = await db.all('SELECT * FROM settings WHERE key LIKE ?', ['%public%']);
      const settingsObj = {};
      settings.forEach(s => {
        settingsObj[s.key] = s.value;
      });
      res.json(settingsObj);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  /**
   * POST /api/settings
   * Create/update setting (admin only)
   */
  router.post('/', authMiddleware, adminMiddleware, async (req, res) => {
    try {
      const { key, value, type } = req.body;

      if (!key) {
        return res.status(400).json({ error: 'Key required' });
      }

      const existing = await db.get('SELECT id FROM settings WHERE key = ?', [key]);

      if (existing) {
        await db.run(
          'UPDATE settings SET value=?, type=?, updated_at=CURRENT_TIMESTAMP WHERE key=?',
          [value, type || 'string', key]
        );
        res.json({ success: true, message: 'Setting updated' });
      } else {
        const result = await db.run(
          'INSERT INTO settings (key, value, type) VALUES (?, ?, ?)',
          [key, value, type || 'string']
        );
        res.status(201).json({ success: true, id: result.id });
      }
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  /**
   * DELETE /api/settings/:key
   * Delete setting (admin only)
   */
  router.delete('/:key', authMiddleware, adminMiddleware, async (req, res) => {
    try {
      await db.run('DELETE FROM settings WHERE key = ?', [req.params.key]);
      res.json({ success: true, message: 'Setting deleted' });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  return router;
};
