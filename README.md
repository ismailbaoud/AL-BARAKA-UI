# Albaraka Banking UI

Angular-based banking application with role-based dashboards and operations management.

## Project Structure

```
src/app/
├── Core/                          # Core functionality
│   ├── guards/                    # Route guards (auth, role)
│   ├── interceptors/              # HTTP interceptors
│   └── services/                  # Business logic services
│       ├── auth/                  # Authentication service
│       └── dashboard/             # Dashboard services
│           ├── admin/             # Admin services
│           ├── client/            # Client services
│           └── agent/             # Agent services
│
├── Features/                      # Feature modules
│   ├── auth/                      # Authentication
│   │   ├── login/                 # Login page
│   │   └── register/              # Register page
│   │
│   ├── dashboard/                 # Dashboard features
│   │   ├── admin-dashboard/       # Admin layout
│   │   ├── agent-dashboard/       # Agent layout
│   │   ├── client-dashboard/      # Client layout
│   │   ├── form/                  # Forms (operations, documents)
│   │   ├── list/                  # Lists (operations)
│   │   └── pages/                 # Dashboard pages
│   │       ├── admin-operations-page/    # Admin operations list
│   │       ├── users-list-page/          # Users management
│   │       ├── user-details-page/        # User details
│   │       ├── operations-page/          # Client operations
│   │       ├── documents-page/           # Documents
│   │       └── dashboard-overview/       # Overview
│   │
│   └── errors/                    # Error pages
│       ├── not-found/             # 404 page
│       ├── server-error/          # 500 page
│       └── unauthorized/          # 403 page
│
└── Shared/                        # Shared components
    └── components/
        └── sidebar/               # Navigation sidebar
```

## User Roles

- **ADMIN**: Full system access, user management, view all operations
- **CLIENT**: View own operations, create operations, upload documents
- **AGENT_BANCAIRE**: Bank agent operations (validate, approve)

## Key Features

### Admin Dashboard
- User management (list, view, edit, delete)
- Role assignment
- Activate/deactivate users
- View all operations across all users
- Filter and search operations

### Client Dashboard
- View personal operations
- Create new operations (deposit, withdrawal, transfer)
- Upload required documents
- Track operation status (pending, approved, rejected)

### Agent Dashboard
- Review and validate operations
- Approve or reject operations
- View operation details

## Tech Stack

- **Framework**: Angular 18+ (Standalone Components)
- **Styling**: Tailwind CSS
- **HTTP**: Angular HttpClient
- **Routing**: Angular Router
- **State**: RxJS Observables

## Development

```bash
npm install
npm start
```

Application runs on `http://localhost:4200`

## Backend API

Backend API expected at `http://localhost:8082`

### Main Endpoints

**Auth**
- POST `/api/auth/login`
- POST `/api/auth/register`

**Admin**
- GET `/api/admin/users`
- GET `/api/admin/users/{id}`
- PUT `/api/admin/users/{id}`
- DELETE `/api/admin/users/{id}`
- GET `/api/admin/users/operations`

**Client**
- GET `/api/client/operations`
- POST `/api/client/operations`
- POST `/api/client/documents/upload`

## Environment Configuration

Configure API URL in:
- `src/environments/environment.ts` (production)
- `src/environments/environment.development.ts` (development)

## Build

```bash
npm run build
```

Output in `dist/` directory.

## Routes

- `/auth/login` - Login page
- `/auth/register` - Register page
- `/admin` - Admin dashboard
- `/admin/users` - Users list
- `/admin/users/:id` - User details
- `/admin/operations` - All operations
- `/client` - Client dashboard
- `/client/operations` - Client operations
- `/client/documents` - Client documents
- `/agent/dashboard` - Agent dashboard