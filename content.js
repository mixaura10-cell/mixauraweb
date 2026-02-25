/**
 * Content Routes
 * Manage website content
 */

const express = require('express');
const { authMiddleware, adminMiddleware } = require('../config/auth');

module.exports = (db) => {
  const router = express.Router();

  /**
   * GET /api/content
   * Get all published content
   */
  router.get('/', async (req, res) => {
    try {
      const content = await db.all(
        'SELECT * FROM content WHERE status = ? ORDER BY published_at DESC LIMIT 50',
        ['published']
      );
      res.json(content);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  /**
   * GET /api/content/:slug
   * Get single content by slug
   */
  router.get('/:slug', async (req, res) => {
    try {
      const content = await db.get(
        'SELECT * FROM content WHERE slug = ? AND status = ?',
        [req.params.slug, 'published']
      );
      if (!content) {
        return res.status(404).json({ error: 'Content not found' });
      }
      res.json(content);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  /**
   * POST /api/content
   * Create new content (admin only)
   */
  router.post('/', authMiddleware, adminMiddleware, async (req, res) => {
    try {
      const { title, slug, content, description, category, status } = req.body;

      if (!title || !slug) {
        return res.status(400).json({ error: 'Title and slug required' });
      }

      const result = await db.run(
        `INSERT INTO content (title, slug, content, description, category, status, published_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [title, slug, content, description, category, status || 'draft', status === 'published' ? new Date().toISOString() : null]
      );

      res.status(201).json({ success: true, id: result.id });
    } catch (err) {
      if (err.message.includes('UNIQUE constraint failed')) {
        return res.status(409).json({ error: 'Slug already exists' });
      }
      res.status(500).json({ error: err.message });
    }
  });

  /**
   * PUT /api/content/:id
   * Update content (admin only)
   */
  router.put('/:id', authMiddleware, adminMiddleware, async (req, res) => {
    try {
      const { title, slug, content, description, category, status } = req.body;

      const content_old = await db.get('SELECT * FROM content WHERE id = ?', [req.params.id]);
      if (!content_old) {
        return res.status(404).json({ error: 'Content not found' });
      }

      await db.run(
        `UPDATE content SET title=?, slug=?, content=?, description=?, category=?, status=?, published_at=?, updated_at=CURRENT_TIMESTAMP
         WHERE id=?`,
        [title, slug, content, description, category, status, status === 'published' ? new Date().toISOString() : null, req.params.id]
      );

      res.json({ success: true, message: 'Content updated' });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  /**
   * DELETE /api/content/:id
   * Delete content (admin only)
   */
  router.delete('/:id', authMiddleware, adminMiddleware, async (req, res) => {
    try {
      await db.run('DELETE FROM content WHERE id = ?', [req.params.id]);
      res.json({ success: true, message: 'Content deleted' });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  return router;
};
