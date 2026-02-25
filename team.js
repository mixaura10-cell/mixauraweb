/**
 * Team Routes
 * Manage team members
 */

const express = require('express');
const { authMiddleware, adminMiddleware } = require('../config/auth');

module.exports = (db) => {
  const router = express.Router();

  /**
   * GET /api/team
   * Get all team members
   */
  router.get('/', async (req, res) => {
    try {
      const team = await db.all('SELECT * FROM team ORDER BY created_at ASC');
      res.json(team);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  /**
   * GET /api/team/:id
   * Get single team member
   */
  router.get('/:id', async (req, res) => {
    try {
      const member = await db.get('SELECT * FROM team WHERE id = ?', [req.params.id]);
      if (!member) {
        return res.status(404).json({ error: 'Team member not found' });
      }
      res.json(member);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  /**
   * POST /api/team
   * Add team member (admin only)
   */
  router.post('/', authMiddleware, adminMiddleware, async (req, res) => {
    try {
      const { name, position, bio, image_url, email, social_links } = req.body;

      if (!name || !position) {
        return res.status(400).json({ error: 'Name and position required' });
      }

      const result = await db.run(
        `INSERT INTO team (name, position, bio, image_url, email, social_links)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [name, position, bio, image_url, email, JSON.stringify(social_links || {})]
      );

      res.status(201).json({ success: true, id: result.id });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  /**
   * PUT /api/team/:id
   * Update team member (admin only)
   */
  router.put('/:id', authMiddleware, adminMiddleware, async (req, res) => {
    try {
      const { name, position, bio, image_url, email, social_links } = req.body;

      const member = await db.get('SELECT * FROM team WHERE id = ?', [req.params.id]);
      if (!member) {
        return res.status(404).json({ error: 'Team member not found' });
      }

      await db.run(
        `UPDATE team SET name=?, position=?, bio=?, image_url=?, email=?, social_links=?, updated_at=CURRENT_TIMESTAMP
         WHERE id=?`,
        [name, position, bio, image_url, email, JSON.stringify(social_links || {}), req.params.id]
      );

      res.json({ success: true, message: 'Team member updated' });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  /**
   * DELETE /api/team/:id
   * Delete team member (admin only)
   */
  router.delete('/:id', authMiddleware, adminMiddleware, async (req, res) => {
    try {
      await db.run('DELETE FROM team WHERE id = ?', [req.params.id]);
      res.json({ success: true, message: 'Team member deleted' });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  return router;
};
