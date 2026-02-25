/**
 * Database Seeding Script
 * Initializes database with default admin user and sample data
 */

const Database = require('../config/database');
const { AuthManager } = require('../config/auth');
require('dotenv').config();

async function seed() {
  console.log('🌱 Starting database seed...\n');
  
  const db = new Database();

  try {
    // Wait a bit for database to initialize
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Create default admin user
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@mixaura.com';
    const adminPassword = process.env.ADMIN_PASSWORD || 'Admin123456!';
    const adminName = 'Admin User';

    // Check if admin exists
    const existingAdmin = await db.get('SELECT id FROM users WHERE email = ?', [adminEmail]);

    if (!existingAdmin) {
      const hashedPassword = await AuthManager.hashPassword(adminPassword);
      const result = await db.run(
        'INSERT INTO users (email, password, name, role) VALUES (?, ?, ?, ?)',
        [adminEmail, hashedPassword, adminName, 'admin']
      );
      console.log(`✓ Created admin user: ${adminEmail}`);
      console.log(`  ID: ${result.id}`);
      console.log(`  Password: ${adminPassword}\n`);
    } else {
      console.log(`✓ Admin user already exists: ${adminEmail}\n`);
    }

    // Add sample projects
    const sampleProjects = [
      {
        title: 'E-Commerce Platform',
        slug: 'ecommerce-platform',
        description: 'Modern e-commerce solution with AI recommendations',
        client: 'TechRetail Inc',
        category: 'E-Commerce',
        technologies: 'React, Node.js, MongoDB',
        link: 'https://example.com',
        status: 'completed',
        featured: 1
      },
      {
        title: 'Mobile Health App',
        slug: 'mobile-health-app',
        description: 'Health tracking application with real-time analytics',
        client: 'HealthFirst Co',
        category: 'Mobile',
        technologies: 'React Native, Firebase',
        link: 'https://example.com',
        status: 'completed',
        featured: 1
      },
      {
        title: 'SaaS Dashboard',
        slug: 'saas-dashboard',
        description: 'Enterprise dashboard for business intelligence',
        client: 'DataViz Solutions',
        category: 'Web',
        technologies: 'Vue.js, Python, PostgreSQL',
        link: 'https://example.com',
        status: 'completed',
        featured: 0
      }
    ];

    for (const project of sampleProjects) {
      const existing = await db.get('SELECT id FROM projects WHERE slug = ?', [project.slug]);
      if (!existing) {
        await db.run(
          `INSERT INTO projects (title, slug, description, client, category, technologies, link, status, featured)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [project.title, project.slug, project.description, project.client, project.category, project.technologies, project.link, project.status, project.featured]
        );
      }
    }
    console.log('✓ Added sample projects');

    // Add sample team members
    const sampleTeam = [
      {
        name: 'Sarah Johnson',
        position: 'Creative Director',
        bio: 'Visionary designer with 8 years of experience',
        email: 'sarah@mixaura.com'
      },
      {
        name: 'Michael Chen',
        position: 'Lead Developer',
        bio: 'Full-stack developer specializing in modern technologies',
        email: 'michael@mixaura.com'
      },
      {
        name: 'Emma Wilson',
        position: 'Strategy Manager',
        bio: 'Digital strategist helping brands grow online',
        email: 'emma@mixaura.com'
      }
    ];

    for (const member of sampleTeam) {
      const existing = await db.get('SELECT id FROM team WHERE email = ?', [member.email]);
      if (!existing) {
        await db.run(
          'INSERT INTO team (name, position, bio, email) VALUES (?, ?, ?, ?)',
          [member.name, member.position, member.bio, member.email]
        );
      }
    }
    console.log('✓ Added sample team members\n');

    // Add default settings
    const defaultSettings = [
      { key: 'site_title', value: 'Mix Aura - Digital Agency', type: 'string' },
      { key: 'site_description', value: 'Professional digital agency for modern businesses', type: 'string' },
      { key: 'contact_email', value: 'hello@mixaura.com', type: 'string' },
      { key: 'maintenance_mode', value: 'false', type: 'boolean' }
    ];

    for (const setting of defaultSettings) {
      const existing = await db.get('SELECT id FROM settings WHERE key = ?', [setting.key]);
      if (!existing) {
        await db.run(
          'INSERT INTO settings (key, value, type) VALUES (?, ?, ?)',
          [setting.key, setting.value, setting.type]
        );
      }
    }
    console.log('✓ Added default settings');

    console.log('\n✅ Database seeding complete!');
    console.log('\nNext steps:');
    console.log('1. Change the admin password immediately');
    console.log('2. Create a .env file with your configuration');
    console.log('3. Run: npm start\n');

    await db.close();
  } catch (err) {
    console.error('❌ Seeding failed:', err);
    await db.close();
    process.exit(1);
  }
}

seed();
