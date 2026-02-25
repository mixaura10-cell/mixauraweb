# Quick Start Guide

## Setup & Installation (5 minutes)

### 1. Install Node.js (if not already installed)
Download from https://nodejs.org/ (LTS version recommended)

### 2. Install Dependencies
```bash
npm install
```

### 3. Setup Environment Variables
```bash
cp .env.example .env
```
Edit `.env` file with your settings (defaults are fine for development)

### 4. Initialize Database
```bash
npm run seed
```
This creates the database with sample data and a default admin user:
- Email: `admin@mixaura.com`
- Password: `ChangeMe123!`

### 5. Start the Server
```bash
npm start
```

The server will run at: **http://localhost:3000**
- Client site: http://localhost:3000
- Admin panel: http://localhost:3000/admin
- API: http://localhost:3000/api/*

---

## Project Structure

```
mix-aura-website/
├── server.js                 ← Main entry point
├── package.json             ← Dependencies
├── .env                      ← Configuration (create from .env.example)
├── .env.example             ← Configuration template
├── .gitignore               ← Git ignore rules
│
├── config/
│   ├── auth.js              ← JWT & password utilities
│   └── database.js          ← SQLite database setup
│
├── routes/
│   ├── auth.js              ← Login/Register endpoints
│   ├── content.js           ← Page content endpoints
│   ├── projects.js          ← Portfolio endpoints
│   ├── team.js              ← Team members endpoints
│   └── settings.js          ← Site settings endpoints
│
├── scripts/
│   └── seed.js              ← Database initialization
│
├── utils/
│   └── api-client.js        ← Frontend API client library
│
├── data/
│   └── database.sqlite      ← Database (auto-created)
│
├── index.html               ← Main website
├── admin.html               ← Admin panel
│
└── README.md                ← Full documentation
```

---

## Using the API

### Login Example (in your HTML)

```html
<!-- Include the API client -->
<script src="/utils/api-client.js"></script>

<script>
  // Login
  async function handleLogin() {
    try {
      await api.login('admin@mixaura.com', 'ChangeMe123!');
      console.log('Logged in successfully');
      // Redirect to admin panel or show dashboard
    } catch (err) {
      console.error('Login failed:', err.message);
    }
  }
  
  // Get projects for display
  async function loadProjects() {
    try {
      const projects = await api.getProjects();
      console.log('Projects:', projects);
      // Display projects on page
    } catch (err) {
      console.error('Failed to load projects:', err);
    }
  }

  // Create new project (admin only)
  async function addProject() {
    try {
      const result = await api.createProject({
        title: 'New Project',
        slug: 'new-project',
        description: 'Project description',
        client: 'Client Name',
        category: 'Web',
        technologies: 'React, Node.js'
      });
      console.log('Project created:', result);
    } catch (err) {
      console.error('Failed to create project:', err);
    }
  }
</script>
```

### Common API Calls

#### Get Published Content
```javascript
const content = await api.getContent();
```

#### Get All Projects
```javascript
const projects = await api.getProjects();
```

#### Get Featured Projects Only
```javascript
const featured = await api.getProjects(true);
```

#### Get Team Members
```javascript
const team = await api.getTeam();
```

#### Check if User is Logged In
```javascript
if (api.isAuthenticated()) {
  console.log('User is logged in');
}
```

#### Logout
```javascript
await api.logout();
```

---

## Admin Features

The admin panel (`/admin`) allows you to:

1. **Login** - Secure authentication with JWT tokens
2. **Manage Content** - Create, edit, and publish pages
3. **Manage Projects** - Add portfolio projects with images and links
4. **Manage Team** - Add team members with bio and social links
5. **Settings** - Configure site-wide settings

---

## Database Tables

| Table | Purpose |
|-------|---------|
| `users` | User accounts and authentication |
| `content` | Website pages and blog posts |
| `projects` | Portfolio projects |
| `team` | Team member profiles |
| `settings` | Site configuration |
| `audit_logs` | Admin action history |

---

## Development Commands

```bash
# Start server (production mode)
npm start

# Start server with auto-reload (development mode)
npm run dev

# Seed database with sample data
npm run seed

# Run tests
npm test
```

---

## Environment Variables

Key variables in `.env`:

| Variable | Purpose | Default |
|----------|---------|---------|
| `NODE_ENV` | Environment mode | development |
| `PORT` | Server port | 3000 |
| `JWT_SECRET` | Secret for signing tokens | dev-secret-key |
| `ADMIN_EMAIL` | Default admin email | admin@mixaura.com |
| `ADMIN_PASSWORD` | Default admin password | ChangeMe123! |

⚠️ Change `JWT_SECRET` and default password in production!

---

## Common Issues

### "Port 3000 already in use"
Change the PORT in `.env` or kill the process using port 3000

### "Database connection failed"
- Ensure `data/` folder is writable
- Delete `data/` folder and run `npm run seed` again

### "Login fails"
- Verify admin credentials in `.env`
- Check that database was properly seeded
- Run `npm run seed` again if needed

### "API calls returning 401"
- Check authentication token is being sent
- Verify token is still valid (tokens expire after 7 days)
- Call `api.refreshToken()` to get a new token

---

## Next Steps

1. **Customize Styling** - Edit CSS in `index.html` and `admin.html`
2. **Add More Routes** - Create new route files in `/routes`
3. **Secure the Admin Panel** - Add password protection
4. **Deploy** - Ready for production deployment
5. **Add More Features** - Contact forms, newsletter, analytics, etc.

---

## Need Help?

- Read the full [README.md](README.md) for detailed documentation
- Check `/api/health` endpoint to verify server is running
- Review route files in `/routes` for all available endpoints
- Inspect browser console for specific error messages

---

**Ready to go! Start with:**
```bash
npm install && npm run seed && npm start
```

Then open http://localhost:3000 in your browser.
