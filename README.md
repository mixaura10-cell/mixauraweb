# Mix Aura Backend

Professional Node.js/Express backend for Mix Aura Digital Agency website and admin panel.

## Features

- **JWT Authentication** - Secure token-based authentication
- **SQLite Database** - Lightweight, file-based database
- **RESTful API** - Organized route structure for content, projects, team, and settings
- **Admin Panel Integration** - Full admin control over website content
- **Role-based Access Control** - Admin and user roles with middleware protection
- **Audit Logging** - Track all administrative actions

## Folder Structure

```
├── config/
│   ├── auth.js           # Authentication utilities and middleware
│   └── database.js       # Database initialization and management
├── routes/
│   ├── auth.js           # Authentication endpoints
│   ├── content.js        # Content management endpoints
│   ├── projects.js       # Projects management endpoints
│   ├── team.js           # Team members management endpoints
│   └── settings.js       # Site settings management endpoints
├── scripts/
│   └── seed.js          # Database seeding script
├── .env.example         # Environment variables template
├── server.js            # Main server entry point
└── package.json         # Dependencies
```

## Installation

1. **Install dependencies:**
```bash
npm install
```

2. **Create environment file:**
```bash
cp .env.example .env
```

3. **Edit `.env` with your configuration:**
```
NODE_ENV=development
PORT=3000
JWT_SECRET=your-secret-key
ADMIN_EMAIL=admin@mixaura.com
ADMIN_PASSWORD=ChangeMe123!
```

4. **Initialize database with sample data:**
```bash
npm run seed
```

5. **Start the server:**
```bash
npm start
```

For development with auto-reload:
```bash
npm run dev
```

## API Endpoints

### Authentication
- `POST /api/auth/login` - Login with email and password
- `POST /api/auth/register` - Register new user (admin only)
- `GET /api/auth/verify` - Verify current token
- `POST /api/auth/refresh` - Get new token
- `POST /api/auth/logout` - Logout user

### Content Management
- `GET /api/content` - Get all published content
- `GET /api/content/:slug` - Get single content
- `POST /api/content` - Create new content (admin)
- `PUT /api/content/:id` - Update content (admin)
- `DELETE /api/content/:id` - Delete content (admin)

### Projects
- `GET /api/projects` - Get all projects
- `GET /api/projects?featured=true` - Get featured projects only
- `GET /api/projects/:slug` - Get single project
- `POST /api/projects` - Create project (admin)
- `PUT /api/projects/:id` - Update project (admin)
- `DELETE /api/projects/:id` - Delete project (admin)

### Team
- `GET /api/team` - Get all team members
- `GET /api/team/:id` - Get single member
- `POST /api/team` - Add team member (admin)
- `PUT /api/team/:id` - Update member (admin)
- `DELETE /api/team/:id` - Delete member (admin)

### Settings
- `GET /api/settings` - Get all settings (admin)
- `GET /api/settings/public` - Get public settings
- `POST /api/settings` - Create/update setting (admin)
- `DELETE /api/settings/:key` - Delete setting (admin)

## Authentication

All admin-protected endpoints require a Bearer token in the Authorization header:

```
Authorization: Bearer YOUR_JWT_TOKEN
```

## Default Credentials

After seeding, use these credentials to login:
- **Email:** admin@mixaura.com
- **Password:** ChangeMe123! (or what you set in .env)

**⚠️ Important:** Change the default password immediately in production!

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Environment (development/production) | development |
| `PORT` | Server port | 3000 |
| `HOST` | Server host | localhost |
| `JWT_SECRET` | JWT signing secret | dev-secret-key |
| `JWT_EXPIRE` | Token expiration time | 7d |
| `DB_PATH` | SQLite database path | ./data/database.sqlite |
| `ADMIN_EMAIL` | Default admin email | admin@mixaura.com |
| `ADMIN_PASSWORD` | Default admin password | ChangeMe123! |

## Database Schema

### users
- id (autoincrement)
- email (unique)
- password (hashed)
- name
- role (admin/user)
- created_at
- updated_at

### content
- id (autoincrement)
- title
- slug (unique)
- content
- description
- category
- status (draft/published)
- published_at
- created_at
- updated_at

### projects
- id (autoincrement)
- title
- slug (unique)
- description
- image_url
- client
- category
- technologies
- link
- status
- featured
- created_at
- updated_at

### team
- id (autoincrement)
- name
- position
- bio
- image_url
- email
- social_links (JSON)
- created_at
- updated_at

### settings
- id (autoincrement)
- key (unique)
- value
- type
- updated_at

### audit_logs
- id (autoincrement)
- user_id
- action
- table_name
- record_id
- changes (JSON)
- ip_address
- created_at

## Security Best Practices

1. **Always change default credentials** in production
2. **Use strong JWT secrets** - Generate with `openssl rand -base64 32`
3. **Enable HTTPS** - Always use HTTPS in production
4. **Validate input** - All inputs are validated before processing
5. **Rate limiting** - Consider implementing rate limiting for public endpoints
6. **CORS** - Configure CORS appropriately for your domain
7. **Environment variables** - Never commit `.env` files

## Development

### Running Tests
```bash
npm test
```

### Database Reset
Delete the `data/` folder and run:
```bash
npm run seed
```

## Client Integration

### Login Example
```javascript
const response = await fetch('/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'admin@mixaura.com',
    password: 'your-password'
  })
});

const { token } = await response.json();
localStorage.setItem('authToken', token);
```

### Making Authenticated Requests
```javascript
const token = localStorage.getItem('authToken');

const response = await fetch('/api/projects', {
  headers: {
    'Authorization': `Bearer ${token}`
  }
});
```

## Production Deployment

1. Set `NODE_ENV=production`
2. Use a process manager (PM2, systemd, etc.)
3. Set up SSL/TLS certificates
4. Configure environment variables
5. Set up database backups
6. Monitor logs and error rates
7. Use a reverse proxy (nginx, Apache)

## Troubleshooting

**Database Connection Error**
- Ensure `data/` directory is writable
- Check DB_PATH in .env file

**Authentication Failed**
- Verify JWT_SECRET is consistent
- Check token hasn't expired
- Confirm user exists in database

**Port Already in Use**
- Change PORT in .env or use kill command
- Windows: `netstat -ano | findstr :3000`
- Linux/Mac: `lsof -i :3000`

## License

MIT

## Support

For issues and questions, contact: support@mixaura.com
