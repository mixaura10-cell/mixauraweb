/**
 * Projects Routes
 * Manage portfolio projects
 */

const express = require('express');
const { authMiddleware, adminMiddleware } = require('../config/auth');

module.exports = (db) => {
  const router = express.Router();

  /**
   * GET /api/projects
   * Get all projects or featured projects
   */
  router.get('/', async (req, res) => {
    try {
      const featured = req.query.featured === 'true' ? 1 : null;
      let query = 'SELECT * FROM projects WHERE 1=1';
      let params = [];

      if (featured !== null) {
        query += ' AND featured = ?';
        params.push(featured);
      }

      query += ' ORDER BY created_at DESC LIMIT 50';
      const projects = await db.all(query, params);
      res.json(projects);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  /**
   * GET /api/projects/:slug
   * Get single project by slug
   */
  router.get('/:slug', async (req, res) => {
    try {
      const project = await db.get('SELECT * FROM projects WHERE slug = ?', [req.params.slug]);
      if (!project) {
        return res.status(404).json({ error: 'Project not found' });
      }
      res.json(project);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  /**
   * POST /api/projects
   * Create new project (admin only)
   */
  router.post('/', authMiddleware, adminMiddleware, async (req, res) => {
    try {
      const { title, slug, description, image_url, client, category, technologies, link, status, featured } = req.body;

      if (!title || !slug) {
        return res.status(400).json({ error: 'Title and slug required' });
      }

      const result = await db.run(
        `INSERT INTO projects (title, slug, description, image_url, client, category, technologies, link, status, featured)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [title, slug, description, image_url, client, category, technologies, link, status || 'completed', featured ? 1 : 0]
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
   * PUT /api/projects/:id
   * Update project (admin only)
   */
  router.put('/:id', authMiddleware, adminMiddleware, async (req, res) => {
    try {
      const { title, slug, description, image_url, client, category, technologies, link, status, featured } = req.body;

      const project = await db.get('SELECT * FROM projects WHERE id = ?', [req.params.id]);
      if (!project) {
        return res.status(404).json({ error: 'Project not found' });
      }

      await db.run(
        `UPDATE projects SET title=?, slug=?, description=?, image_url=?, client=?, category=?, technologies=?, link=?, status=?, featured=?, updated_at=CURRENT_TIMESTAMP
         WHERE id=?`,
        [title, slug, description, image_url, client, category, technologies, link, status, featured ? 1 : 0, req.params.id]
      );

      res.json({ success: true, message: 'Project updated' });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  /**
   * DELETE /api/projects/:id
   * Delete project (admin only)
   */
  router.delete('/:id', authMiddleware, adminMiddleware, async (req, res) => {
    try {
      await db.run('DELETE FROM projects WHERE id = ?', [req.params.id]);
      res.json({ success: true, message: 'Project deleted' });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  return router;
};
