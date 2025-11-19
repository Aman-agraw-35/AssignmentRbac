## RBAC Admin Dashboard

Fullstack assignment featuring a Next.js 16 client and an Express + MongoDB API with complete role-based access control (RBAC). The UI is modular, mobile-friendly, and tailwind-driven, while the API handles JWT auth, seeding, and authorization.

### Tech stack
- Next.js 16 (App Router) + TypeScript
- Tailwind CSS v4
- Express 4 with Mongoose 8
- JWT auth with `jsonwebtoken` and `jose`
- MongoDB (local or Atlas)

### Quick start
Run mongod on powershell
Now on a new terminal
```bash
  
cp env.example .env.local

env copy - paste


JWT_SECRET=replace-with-strong-secret
NEXT_PUBLIC_API_URL=http://localhost:4000/api
API_PORT=4000
CORS_ORIGINS=http://localhost:3000
MONGODB_URI=mongodb+srv://aman:hehe@cluster0.v6ixzty.mongodb.net/rbac_dashboard?retryWrites=true&w=majority


Then in new powershell terminal
npm install
npm run dev


```

`npm run dev` launches the Express API on `http://localhost:4000` and the Next.js client on `http://localhost:3000`. The API seeds demo accounts the first time it connects to MongoDB.

### Demo accounts
| Role | Email | Password |
| --- | --- | --- |
| Admin | admin@rbac.dev | welcome123 |
| Manager | manager@rbac.dev | welcome123 |
| User | user@rbac.dev | welcome123 |

### Features
- Secure JWT auth with middleware-level route protection
- Role-based navigation, layouts, and API guards
- Admin: user CRUD, role assignment, search/filter, CSV export, audit insights
- Manager: project CRUD, team overview, task monitoring
- User: personal task board with drag-friendly status updates and profile editing
- Responsive layout with dark mode toggle and reusable cards/tables

### Roles & permissions
| Role | Description | Key permissions |
| --- | --- | --- |
| Admin | Superuser with full system control | View/add/edit/delete users, assign or change roles, review every project/task, access system reports and audit data |
| Manager | Project and people lead | Create/edit/delete projects, assign tasks, view entire team workloads, monitor task progress |
| User | Individual contributor | View/edit own profile, see assigned tasks only, update task status |
| Common | Shared for every authenticated role | Email/password login, shared layout (navbar/sidebar), profile page, logout |

### Available scripts
- `npm run dev` – start Express (`tsx server/index.ts`) and Next.js in parallel
- `npm run dev:server` – run only the API
- `npm run dev:web` – run only the Next.js client
- `npm run build` – build the Next.js app
- `npm run start` – start Express and the built Next.js app for production

### Environment
Configure `.env.local` using `env.example`.

| Variable | Description |
| --- | --- |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used for both Express and middleware JWT verification |
| `NEXT_PUBLIC_API_URL` | Base URL exposed to the client (defaults to `http://localhost:4000/api`) |
| `API_PORT` | Express server port |
| `CORS_ORIGINS` | Comma-separated origins allowed by the API |

### API overview
- `POST /api/auth/login` – return JWT + user profile
- `GET /api/auth/me` – current user
- `GET/POST/PATCH/DELETE /api/users` – admin user management
- `GET/POST/PATCH/DELETE /api/projects` – manager/admin project management
- `GET/POST/PATCH /api/tasks` – role-aware task access
- `GET /api/reports/*` – admin reporting
- `GET/PATCH /api/profile` – self-service profile updates
- `GET /api/team` – manager/admin team snapshot

### Testing checklist
- Log in as each role and verify the sidebar adapts
- Confirm middleware blocks deep links when switching accounts
- Create users/projects/tasks and refresh to ensure persistence
- Toggle dark mode and reload to confirm preference storage
- Export CSV from the user list and inspect the downloaded file
