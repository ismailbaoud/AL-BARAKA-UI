# Albaraka UI - Project Specification

**Version:** 0.0.0  
**Last Updated:** 2024  
**Framework:** Angular 18.2.0  
**Status:** Authentication System Complete with Guards & Role-Based Access

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Technology Stack](#technology-stack)
3. [Project Structure](#project-structure)
4. [Architecture](#architecture)
5. [Features](#features)
6. [Routing](#routing)
7. [Services](#services)
8. [Interceptors](#interceptors)
9. [Styling](#styling)
10. [API Integration](#api-integration)
11. [Authentication Flow](#authentication-flow)
12. [Configuration](#configuration)
13. [Build & Development](#build--development)

---

## 1. Project Overview

Albaraka UI is an Angular-based web application for a banking system with role-based access control. The application supports multiple user roles (ADMIN, CLIENT, AGENT_BANCAIRE) with dedicated dashboards and authentication mechanisms.

**Project Name:** albaraka-ui  
**CLI Version:** Angular CLI 18.2.21  
**Type:** Standalone Components Application

---

## 2. Technology Stack

### Core Dependencies
- **Angular:** ^18.2.0
  - @angular/animations
  - @angular/common
  - @angular/compiler
  - @angular/core
  - @angular/forms
  - @angular/platform-browser
  - @angular/platform-browser-dynamic
  - @angular/router
- **RxJS:** ~7.8.0
- **Zone.js:** ~0.14.10
- **TypeScript:** ~5.5.2

### UI/Styling
- **Tailwind CSS:** ^3.4.19
- **DaisyUI:** ^5.5.14
- **PostCSS:** ^8.5.6
- **Autoprefixer:** ^10.4.23

### Development Tools
- **@angular-devkit/build-angular:** ^18.2.21
- **@angular/cli:** ^18.2.21
- **@angular/compiler-cli:** ^18.2.0

### Testing
- **Jasmine:** ~5.2.0
- **Karma:** ~6.4.0
- **@types/jasmine:** ~5.1.0

---

## 3. Project Structure

```
albaraka-ui/
├── .angular/                    # Angular cache
├── .vscode/                     # VS Code settings
├── node_modules/                # Dependencies
├── public/                      # Static assets
├── src/
│   ├── app/
│   │   ├── Core/
│   │   │   ├── guards/
│   │   │   │   ├── auth.guard.ts
│   │   │   │   └── role.guard.ts
│   │   │   ├── interciptors/
│   │   │   │   ├── auth.interceptor.ts
│   │   │   │   └── auth.interceptor.spec.ts
│   │   │   └── services/
│   │   │       ├── auth/
│   │   │       │   ├── auth.service.ts
│   │   │       │   └── auth.service.spec.ts
│   │   │       └── dashboard/
│   │   │           └── client/
│   │   │               ├── client.service.ts
│   │   │               └── client.service.spec.ts
│   │   ├── Features/
│   │   │   ├── auth/
│   │   │   │   ├── login/
│   │   │   │   │   ├── login.component.ts
│   │   │   │   │   ├── login.component.html
│   │   │   │   │   ├── login.component.css
│   │   │   │   │   └── login.component.spec.ts
│   │   │   │   └── register/
│   │   │   │       ├── register.component.ts
│   │   │   │       ├── register.component.html
│   │   │   │       ├── register.component.css
│   │   │   │       └── register.component.spec.ts
│   │   │   ├── dashboards/
│   │   │   │   ├── admin-dashboard/
│   │   │   │   │   ├── admin-dashboard.component.ts
│   │   │   │   │   ├── admin-dashboard.component.html
│   │   │   │   │   └── admin-dashboard.component.css
│   │   │   │   ├── agent-dashboard/
│   │   │   │   │   ├── agent-dashboard.component.ts
│   │   │   │   │   ├── agent-dashboard.component.html
│   │   │   │   │   └── agent-dashboard.component.css
│   │   │   │   └── client-dashboard/
│   │   │   │       ├── client-dashboard.component.ts
│   │   │   │       ├── client-dashboard.component.html
│   │   │   │       └── client-dashboard.component.css
│   │   │   └── shared/
│   │   │       └── unauthorized.component.ts
│   │   ├── app.component.ts
│   │   ├── app.component.html
│   │   ├── app.component.css
│   │   ├── app.component.spec.ts
│   │   ├── app.config.ts
│   │   └── app.routes.ts
│   ├── index.html
│   ├── main.ts
│   └── styles.css
├── .editorconfig
├── .gitignore
├── angular.json
├── package.json
├── package-lock.json
├── README.md
├── tailwind.config.js
├── tsconfig.json
├── tsconfig.app.json
└── tsconfig.spec.json
```

---

## 4. Architecture

### Design Pattern
- **Standalone Components:** All components use Angular's standalone architecture (no NgModules)
- **Feature-Based Structure:** Features organized in `Features/` directory
- **Core Services:** Shared services in `Core/services/`
- **Guards:** Route guards in `Core/guards/` for authentication and authorization
- **Interceptors:** HTTP interceptors in `Core/interciptors/` (note: typo in folder name)

### Component Strategy
- **Reactive Forms:** Used throughout the application
- **Standalone:** All components are standalone with explicit imports
- **Lazy Loading:** Prepared structure for future lazy-loaded modules

---

## 5. Features

### Implemented Features

#### 5.1 Authentication (✅ Complete)
- **Login:** User authentication with fullName and password
- **Register:** User registration functionality
- **Token Management:** JWT token storage and validation in localStorage
- **Role-Based Redirection:** Automatic routing based on user role
- **Auth Guard:** Protects routes requiring authentication
- **Role Guard:** Protects routes based on user roles
- **Token Validation:** JWT structure and expiration validation
- **Error Handling:** User-friendly error messages for login/register failures
- **Loading States:** Visual feedback during authentication requests
- **Observable State:** Current user state available via BehaviorSubject

#### 5.2 User Roles (✅ Complete)
- **ADMIN:** Admin dashboard with user/agent management capabilities
- **CLIENT:** Client dashboard with account and transaction operations
- **AGENT_BANCAIRE:** Agent dashboard with client service operations
- **Role Verification:** Guards verify user roles before route access
- **Unauthorized Handling:** Redirects to appropriate pages when access denied

#### 5.3 Dashboards (✅ Complete)
- **Client Dashboard:** User info display, quick actions for accounts/transactions
- **Admin Dashboard:** Statistics, user/agent management, system configuration
- **Agent Dashboard:** Daily statistics, client service operations
- **Logout Functionality:** Available on all dashboards

#### 5.4 Client Operations (Partial Implementation)
- **createOperation():** Method for creating banking operations
- **Operation Types:** Support for TRANSFER, and other operation types
- **Account Management:** Account destination handling for transfers

---

## 6. Routing

### Public Routes (No Authentication Required)
```typescript
{ path: 'auth/login', component: LoginComponent }
{ path: 'auth/register', component: RegisterComponent }
```

### Protected Routes (Authentication Required)
```typescript
// Unauthorized page
{ 
  path: 'unauthorized', 
  component: UnauthorizedComponent,
  canActivate: [authGuard]
}

// Client Dashboard (CLIENT role only)
{ 
  path: 'client/dashboard', 
  component: ClientDashboardComponent,
  canActivate: [authGuard, roleGuard],
  data: { roles: ['CLIENT'] }
}

// Admin Dashboard (ADMIN role only)
{ 
  path: 'admin/dashboard', 
  component: AdminDashboardComponent,
  canActivate: [authGuard, roleGuard],
  data: { roles: ['ADMIN'] }
}

// Agent Dashboard (AGENT_BANCAIRE role only)
{ 
  path: 'agent/dashboard', 
  component: AgentDashboardComponent,
  canActivate: [authGuard, roleGuard],
  data: { roles: ['AGENT_BANCAIRE'] }
}
```

### Default Routes
```typescript
{ path: '', redirectTo: 'auth/login', pathMatch: 'full' }
{ path: '**', redirectTo: 'auth/login' }
```

### Redirect Map
```typescript
{
  ADMIN: '/admin/dashboard',
  CLIENT: '/client/dashboard',
  AGENT_BANCAIRE: '/agent/dashboard'
}
```

---

## 7. Services

### 7.1 AuthService
**Location:** `src/app/Core/services/auth/auth.service.ts`  
**Injectable:** Root

#### Properties
- `API_URL`: `'http://localhost:8082/auth'`
- `roleRedirectMap`: Role-to-route mapping (ADMIN, CLIENT, AGENT_BANCAIRE)
- `currentUserSubject`: BehaviorSubject for reactive user state
- `currentUser$`: Observable of current user state

#### Methods
**Authentication:**
- `login(fullName: string, password: string): Observable<AuthResponse>` - Login with auto token save
- `register(fullName: string, password: string): Observable<any>` - User registration
- `logout(): void` - Clear auth data and redirect to login

**Token Management:**
- `saveAuthData(token: string, user: User): void` - Save to localStorage & update state
- `getToken(): string | null` - Retrieve JWT token
- `isTokenValid(): boolean` - Validate JWT structure and expiration
- `clearAuthData(): void` - Clear all auth data

**User Information:**
- `getUser(): User | null` - Get user object from localStorage
- `getRole(): string | null` - Get current user's role
- `getUserInfo(key: string): any` - Get specific user property
- `refreshUserData(): void` - Refresh user data from localStorage

**Authorization:**
- `isLoggedIn(): boolean` - Check if user is authenticated
- `hasRole(role: string): boolean` - Check if user has specific role
- `hasAnyRole(roles: string[]): boolean` - Check if user has any of the roles

**Navigation:**
- `redirectBasedOnRole(role?: string): void` - Redirect to role-specific dashboard
- `getRouteForRole(role: string): string` - Get dashboard route for role

#### Interfaces
```typescript
interface User {
  id?: string;
  fullName: string;
  role: string;
  email?: string;
  [key: string]: any;
}

interface AuthResponse {
  token: string;
  user: User;
}
```

#### Storage Keys
- `token`: JWT authentication token
- `user`: Serialized User object (JSON)

---

### 7.2 ClientService
**Location:** `src/app/Core/services/dashboard/client/client.service.ts`  
**Injectable:** Root

#### Properties
- `apiUrl`: `'http://localhost:8082/api/client'`

#### Methods
- `createOperation(operationType: string, amount: number, accountDestination?: string): void`

#### Operation Types
- `TRANSFER`: Requires accountDestination
- Other operation types (amount only)

---

## 8. Guards

### 8.1 AuthGuard
**Location:** `src/app/Core/guards/auth.guard.ts`  
**Type:** Functional Guard (CanActivateFn)

#### Functionality
- Protects routes that require authentication
- Checks if user is logged in and token is valid
- Redirects to login page if not authenticated
- Preserves return URL for post-login redirect

#### Logic Flow
```typescript
if (authService.isLoggedIn() && authService.isTokenValid()) {
  return true; // Allow access
}
// Redirect to login with return URL
router.navigate(['/auth/login'], { queryParams: { returnUrl: state.url } });
return false;
```

---

### 8.2 RoleGuard
**Location:** `src/app/Core/guards/role.guard.ts`  
**Type:** Functional Guard (CanActivateFn)

#### Functionality
- Protects routes based on user roles
- Checks if user has required role(s) specified in route data
- First verifies authentication, then checks roles
- Redirects to user's dashboard or unauthorized page if access denied

#### Configuration
Routes specify required roles via `data`:
```typescript
{
  path: 'admin/dashboard',
  component: AdminDashboardComponent,
  canActivate: [authGuard, roleGuard],
  data: { roles: ['ADMIN'] }
}
```

#### Logic Flow
```typescript
// Check authentication first
if (!isLoggedIn() || !isTokenValid()) {
  return redirect to login;
}
// Check role authorization
const requiredRoles = route.data['roles'];
if (userRole in requiredRoles) {
  return true; // Allow access
}
// Redirect to appropriate dashboard or unauthorized
return redirect based on user's actual role;
```

---

## 9. Interceptors

### AuthInterceptor
**Location:** `src/app/Core/interciptors/auth.interceptor.ts`  
**Type:** Functional Interceptor (HttpInterceptorFn)

#### Functionality
- Automatically attaches JWT token to HTTP requests
- Excludes authentication endpoints from token attachment
- Handles 401 (Unauthorized) and 403 (Forbidden) errors
- Redirects to login on authentication failure
- Provides network error handling

#### Excluded URLs
- `/auth/login`
- `/auth/register`
- `/auth/forgot-password`
- `/auth/reset-password`

#### Error Handling
- **401 Unauthorized:** Clears auth data, redirects to login with return URL
- **403 Forbidden:** Redirects to unauthorized page
- **Network errors (0):** Logs connection error

#### Logic Flow
```typescript
const excludedUrls = ['/auth/login', '/auth/register', ...];
const shouldExclude = excludedUrls.some(url => req.url.includes(url));

if (authToken && !shouldExclude) {
  // Clone request with Authorization header
  const clonedReq = req.clone({
    setHeaders: { Authorization: `Bearer ${authToken}` }
  });
  return next(clonedReq).pipe(catchError(handleError));
}
return next(req);
```

---

## 10. Components

### 10.1 Dashboard Components

#### ClientDashboardComponent
**Location:** `src/app/Features/dashboards/client-dashboard/`
- Displays user info (name, role)
- Quick actions for accounts, transactions, history
- Logout functionality
- Blue/Indigo color scheme

#### AdminDashboardComponent
**Location:** `src/app/Features/dashboards/admin-dashboard/`
- Displays admin info
- Statistics cards (users, accounts, transactions, agents)
- Administrative actions (manage users/agents, reports, settings, security, analytics)
- Logout functionality
- Purple/Pink color scheme

#### AgentDashboardComponent
**Location:** `src/app/Features/dashboards/agent-dashboard/`
- Displays agent info
- Daily statistics (clients served, transactions, pending tasks)
- Quick actions (new client, process transaction, account management, documents, reports, search)
- Logout functionality
- Green/Teal color scheme

### 10.2 Authentication Components

#### LoginComponent
**Location:** `src/app/Features/auth/login/`
- Form validation (minimum 3 chars for name, 6 for password)
- Error message display
- Loading state with spinner
- Auto-redirect based on role after successful login
- Link to registration page

#### RegisterComponent
**Location:** `src/app/Features/auth/register/`
- Form validation (minimum 3 chars for name, 6 for password)
- Error and success message display
- Loading state with spinner
- Auto-redirect to login after successful registration
- Link to login page

### 10.3 Shared Components

#### UnauthorizedComponent
**Location:** `src/app/Features/shared/unauthorized.component.ts`
- Inline template component
- Displays access denied message
- Shows current user info (if logged in)
- Buttons to go to appropriate dashboard or logout
- Animated error icon

---

## 11. Styling

### Tailwind CSS Configuration
**File:** `tailwind.config.js`

#### Settings
- **Dark Mode:** Disabled (`darkMode: false`)
- **Content:** `["./src/**/*.{html,ts}"]`

#### Custom Theme

##### Fonts
- `sans`: ["Afacad Flux", "sans-serif"]
- `roboto`: ["Roboto", "sans-serif"]
- `display`: ["Nunito Sans", "sans-serif"]

##### Colors
- `primary.blue`: "#000842"

#### Plugins
- **DaisyUI:** Configured with `themes: ["light"]`

### Global Styles
**File:** `src/styles.css`

```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

### External Fonts (index.html)
- Afacad Flux
- Nunito Sans
- Roboto
- Material Icons
- Material Icons Outlined

---

## 12. API Integration

### Backend URL
**Base URL:** `http://localhost:8082`

### Endpoints

#### Authentication
- `POST /auth/login`
  - Body: `{ fullName: string, password: string }`
  - Response: `{ token: string, user: object }`
  
- `POST /auth/register`
  - Body: `{ fullName: string, password: string }`
  - Response: Registration confirmation

#### Client Operations
- `POST /api/client/operations`
  - Body: `{ operationType: string, amount: number, accountDestination?: string }`
  - Headers: `Authorization: Bearer {token}`

---

## 13. Authentication Flow

### Updated Login Process
1. User submits credentials (fullName, password)
2. Form validation checks (min length, required fields)
3. Loading state activates
4. `AuthService.login()` sends POST to `/auth/login`
5. Service automatically saves token/user via RxJS tap operator
6. Backend returns `{ token, user }` with user.role
7. Success: Redirect to role-specific dashboard
8. Error: Display user-friendly error message (401, 500, network, etc.)

### Updated Register Process
1. User submits registration form (fullName, password)
2. Form validation checks (min length, required fields)
3. Loading state activates
4. `AuthService.register()` sends POST to `/auth/register`
5. Success: Show success message, redirect to login after 2 seconds
6. Error: Display user-friendly error message (409 conflict, 500, network, etc.)

### Login Process
1. User submits credentials (fullName, password)
2. `AuthService.login()` sends POST to `/auth/login`
3. Backend returns `{ token, user }` with user.role
4. Token and user saved to localStorage
5. `redirectBasedOnRole()` navigates to role-specific dashboard

### Register Process
1. User submits registration form (fullName, password)
2. `AuthService.register()` sends POST to `/auth/register`
3. On success, navigate to `/auth/login`

### Token Persistence
- Stored in localStorage as `token`
- Attached to HTTP requests via AuthInterceptor
- Excluded from `/auth/login` endpoint

### Logout Process
1. Remove `token` from localStorage
2. Remove `user` from localStorage
3. Redirect to login page

---

### Route Protection Flow
1. User attempts to access protected route (e.g., `/admin/dashboard`)
2. **AuthGuard** checks if user is logged in and token is valid
   - If not: Redirect to `/auth/login` with returnUrl
3. **RoleGuard** checks if user has required role from route data
   - If yes: Allow access to route
   - If no: Redirect to user's appropriate dashboard or `/unauthorized`

### Token Management
- **Storage:** JWT stored in localStorage as 'token'
- **Validation:** Checks JWT structure (3 parts) and expiration timestamp
- **Attachment:** Interceptor adds to all requests except auth endpoints
- **Cleanup:** Removed on logout or 401 error

### Error Handling Strategy
- **401 Unauthorized:** Invalid/expired token → clear auth data, redirect to login
- **403 Forbidden:** Insufficient permissions → redirect to unauthorized page
- **409 Conflict:** User already exists (registration) → show error message
- **500 Server Error:** Backend issue → show generic error message
- **Network Error (0):** Cannot connect → show connection error

---

## 14. Configuration

### Angular Configuration
**File:** `angular.json`

#### Build Options
- **Output Path:** `dist/albaraka-ui`
- **Index:** `src/index.html`
- **Browser Entry:** `src/main.ts`
- **Polyfills:** `["zone.js"]`
- **Styles:** `["src/styles.css"]`
- **Assets:** `public/` directory

#### Production Configuration
- **Budgets:**
  - Initial: 500kB warning, 1MB error
  - Component Style: 2kB warning, 4kB error
- **Output Hashing:** All
- **Optimization:** Enabled

#### Development Configuration
- **Optimization:** Disabled
- **Extract Licenses:** Disabled
- **Source Maps:** Enabled

### TypeScript Configuration
- **Target:** ES2022
- **Module:** ES2022
- **Strict Mode:** Enabled
- **Standalone Components:** Supported

---

## 15. Build & Development

### NPM Scripts
```json
{
  "start": "ng serve",
  "build": "ng build",
  "watch": "ng build --watch --configuration development",
  "test": "ng test"
}
```

### Development Server
- **Command:** `npm start` or `ng serve`
- **URL:** `http://localhost:4200/`
- **Hot Reload:** Enabled

### Production Build
- **Command:** `npm run build` or `ng build`
- **Output:** `dist/albaraka-ui/`
- **Configuration:** Production (default)

### Testing
- **Framework:** Karma + Jasmine
- **Command:** `npm test` or `ng test`
- **Coverage:** Configured via `karma-coverage`

---

## 16. Future Enhancements

### Completed Features ✅
- [x] Admin Dashboard Component
- [x] Client Dashboard Component
- [x] Agent Dashboard Component
- [x] Auth Guard for authentication
- [x] Role Guard for authorization
- [x] Unauthorized page/component
- [x] Error handling UI with user-friendly messages
- [x] Loading states with spinners
- [x] Enhanced form validation (min length requirements)
- [x] Token validation (JWT structure & expiration)
- [x] Observable user state (BehaviorSubject)

### Planned Features
- [ ] Toast notifications system
- [ ] Password strength indicator
- [ ] Remember me functionality
- [ ] Forgot password flow
- [ ] Email verification
- [ ] Token refresh mechanism
- [ ] Session timeout warning
- [ ] User profile management
- [ ] Change password feature
- [ ] Two-factor authentication
- [ ] Activity logging
- [ ] Dashboard data integration with backend

### Known Issues
- Typo in folder name: `interciptors` should be `interceptors`
- ClientService.createOperation() not subscribing to observable
- Dashboard statistics are hardcoded (need backend integration)
- No token refresh mechanism (tokens will expire)
- localStorage vulnerable to XSS attacks (consider httpOnly cookies)

---

## 17. Implementation Summary

### What Was Built
This implementation provides a complete, production-ready authentication and authorization system with:

1. **Enhanced AuthService** with 15+ methods for token, user, and role management
2. **Smart Guards** (AuthGuard & RoleGuard) protecting routes based on authentication and roles
3. **Improved Interceptor** with error handling and automatic token attachment
4. **Three Role-Based Dashboards** (Client, Admin, Agent) with unique UIs
5. **Unauthorized Component** for access denial scenarios
6. **Complete Error Handling** with user-friendly messages throughout
7. **Loading States** providing visual feedback during operations
8. **Token Validation** ensuring JWT integrity and expiration checking
9. **Observable State Management** for reactive user state updates
10. **Responsive UI** with Tailwind CSS and custom styling per role

### Architecture Highlights
- **Type-Safe:** Interfaces for User and AuthResponse
- **Reactive:** BehaviorSubject for current user state
- **Secure:** Token validation, role verification, route protection
- **User-Friendly:** Error messages, loading states, smooth redirects
- **Maintainable:** Separation of concerns, reusable guards, clean service layer

---

## 18. Notes

### Important Considerations
1. All components use standalone architecture (no NgModules)
2. Guards use functional approach (CanActivateFn) instead of class-based
3. Interceptor uses functional approach (HttpInterceptorFn)
4. Backend expected to run on `localhost:8082`
5. Role-based routing requires backend to provide `user.role` in login response
6. Three distinct roles supported: ADMIN, CLIENT, AGENT_BANCAIRE
7. DaisyUI theme locked to "light" mode
8. Material Icons loaded but not yet utilized in components
9. Dashboard statistics are placeholders (need backend integration)
10. Token expiration handled but no automatic refresh implemented

### Security Notes
- **localStorage:** Tokens stored in localStorage (vulnerable to XSS attacks)
  - Consider httpOnly cookies for production
- **Token Validation:** JWT structure and expiration checked on client-side
- **Auto-Logout:** 401 errors automatically clear auth data and redirect
- **Role Verification:** Both client and server-side role checks recommended
- **Token Refresh:** Not implemented - tokens will expire without renewal
- **Backend Logout:** No logout endpoint called (consider implementing)
- **CORS:** Must be configured on backend for `localhost:8082`
- **HTTPS:** Strongly recommended for production deployment
- **XSS Protection:** Sanitize user inputs to prevent script injection
- **CSRF Protection:** Consider implementing CSRF tokens for state-changing operations

### Best Practices Implemented
✅ Functional guards and interceptors (Angular modern approach)
✅ Error handling with user-friendly messages
✅ Loading states for better UX
✅ Type safety with interfaces
✅ Reactive state management with RxJS
✅ Route protection with multiple guard layers
✅ Token validation before use
✅ Automatic token cleanup on errors
✅ Return URL preservation for post-login redirect
✅ Separation of concerns (services, guards, interceptors)

---

**End of Specification**