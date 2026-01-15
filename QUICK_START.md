# Quick Start Guide - Albaraka UI Authentication System

## 🚀 Get Started in 5 Minutes

### Prerequisites
- Node.js (v18 or higher)
- Angular CLI (v18.2.21)
- Backend API running on `http://localhost:8082`

---

## 📦 Installation

```bash
# Clone the project (if not already done)
cd albaraka-ui

# Install dependencies
npm install

# Start development server
npm start
```

The app will run on `http://localhost:4200`

---

## 🔐 Authentication Quick Reference

### User Roles
- **ADMIN** → `/admin/dashboard`
- **CLIENT** → `/client/dashboard`
- **AGENT_BANCAIRE** → `/agent/dashboard`

### Default Routes
- Login: `/auth/login`
- Register: `/auth/register`
- Unauthorized: `/unauthorized`

---

## 📝 How to Use

### 1. Register a New User
```
1. Navigate to http://localhost:4200 (auto-redirects to login)
2. Click "Register" button
3. Enter fullName (min 3 characters)
4. Enter password (min 6 characters)
5. Click "Register"
6. Wait for success message
7. Auto-redirect to login after 2 seconds
```

### 2. Login
```
1. Navigate to /auth/login
2. Enter your fullName
3. Enter your password
4. Click "Login"
5. Auto-redirect to your role-specific dashboard
```

### 3. Access Dashboard
```
- After login, you're automatically redirected based on your role
- CLIENT → Client Dashboard (blue theme)
- ADMIN → Admin Dashboard (purple theme)
- AGENT_BANCAIRE → Agent Dashboard (green theme)
```

### 4. Logout
```
1. Click "Logout" button in dashboard header
2. Auth data cleared automatically
3. Redirected to login page
```

---

## 🛡️ Route Protection

### Public Routes (No Auth Required)
- `/auth/login`
- `/auth/register`

### Protected Routes (Auth + Role Required)
- `/client/dashboard` - CLIENT only
- `/admin/dashboard` - ADMIN only
- `/agent/dashboard` - AGENT_BANCAIRE only
- `/unauthorized` - Any authenticated user

### Accessing Wrong Dashboard?
- System automatically redirects you to YOUR dashboard
- Or shows unauthorized page if no valid dashboard exists

---

## 🧪 Testing the System

### Test Case 1: Login Flow
```typescript
1. Go to /auth/login
2. Enter credentials
3. Verify redirect to correct dashboard based on role
4. Check localStorage has 'token' and 'user'
```

### Test Case 2: Route Guards
```typescript
1. Logout (clear token)
2. Try to access /client/dashboard directly
3. Verify redirect to /auth/login
4. Check return URL preserved in query params
```

### Test Case 3: Role Authorization
```typescript
1. Login as CLIENT
2. Try to access /admin/dashboard
3. Verify redirect back to /client/dashboard
4. Check unauthorized component if needed
```

### Test Case 4: Token Expiration
```typescript
1. Login successfully
2. Manually clear 'token' from localStorage
3. Try to access protected route
4. Verify redirect to login
```

---

## 🔧 Developer Tips

### Check Current User
```typescript
// In any component
constructor(private authService: AuthService) {
  const user = this.authService.getUser();
  console.log('Current user:', user);
}
```

### Check User Role
```typescript
const role = this.authService.getRole();
console.log('User role:', role);

// Check specific role
if (this.authService.hasRole('ADMIN')) {
  // Admin-only code
}

// Check multiple roles
if (this.authService.hasAnyRole(['ADMIN', 'AGENT_BANCAIRE'])) {
  // Admin or Agent code
}
```

### Subscribe to User State
```typescript
// Reactive updates when user changes
this.authService.currentUser$.subscribe(user => {
  console.log('User updated:', user);
});
```

### Manual Logout
```typescript
this.authService.logout();
// Automatically clears token, user, and redirects to login
```

### Redirect Programmatically
```typescript
// Redirect based on current user's role
this.authService.redirectBasedOnRole();

// Or specify a role
this.authService.redirectBasedOnRole('CLIENT');
```

---

## 🎨 Customization

### Add New Role
1. Update `AuthService.roleRedirectMap`:
```typescript
private roleRedirectMap: Record<string, string> = {
  ADMIN: '/admin/dashboard',
  CLIENT: '/client/dashboard',
  AGENT_BANCAIRE: '/agent/dashboard',
  NEW_ROLE: '/new-role/dashboard'  // Add this
};
```

2. Create new dashboard component
3. Add route with role guard:
```typescript
{
  path: 'new-role/dashboard',
  component: NewRoleDashboardComponent,
  canActivate: [authGuard, roleGuard],
  data: { roles: ['NEW_ROLE'] }
}
```

### Modify Token Validation
Edit `AuthService.isTokenValid()` method to customize validation logic.

### Add New Protected Route
```typescript
{
  path: 'your/route',
  component: YourComponent,
  canActivate: [authGuard, roleGuard],
  data: { roles: ['ROLE1', 'ROLE2'] } // Multiple roles allowed
}
```

---

## 🐛 Troubleshooting

### "Cannot connect to server" error
- **Problem:** Backend not running
- **Solution:** Start backend on `http://localhost:8082`

### "Invalid credentials" error
- **Problem:** Wrong username or password
- **Solution:** Check credentials or register new user

### Stuck on login after successful authentication
- **Problem:** Backend not returning correct role
- **Solution:** Ensure backend returns user.role as "ADMIN", "CLIENT", or "AGENT_BANCAIRE"

### Token not attaching to requests
- **Problem:** Interceptor not configured
- **Solution:** Check `app.config.ts` has `provideHttpClient(withInterceptors([authInterceptor]))`

### Always redirected to login
- **Problem:** Token expired or invalid
- **Solution:** Login again or check token structure in localStorage

### Dashboard shows wrong user info
- **Problem:** localStorage user data corrupted
- **Solution:** Call `authService.logout()` and login again

---

## 📚 Key Files Reference

| File | Purpose |
|------|---------|
| `auth.service.ts` | All authentication logic & token management |
| `auth.guard.ts` | Protects routes requiring authentication |
| `role.guard.ts` | Protects routes requiring specific roles |
| `auth.interceptor.ts` | Attaches token to HTTP requests |
| `app.routes.ts` | Route configuration with guards |
| `login.component.ts` | Login page logic |
| `register.component.ts` | Registration page logic |

---

## 🔗 API Endpoints Required

Your backend must implement:

```typescript
// Login
POST http://localhost:8082/auth/login
Body: { fullName: string, password: string }
Response: { token: string, user: { fullName: string, role: string } }

// Register
POST http://localhost:8082/auth/register
Body: { fullName: string, password: string }
Response: Success message
```

---

## ✅ Checklist for Production

- [ ] Change API_URL from localhost to production URL
- [ ] Enable HTTPS
- [ ] Implement token refresh mechanism
- [ ] Add session timeout warning
- [ ] Implement password reset flow
- [ ] Add email verification
- [ ] Enable two-factor authentication
- [ ] Add activity logging
- [ ] Configure CORS properly
- [ ] Consider httpOnly cookies instead of localStorage
- [ ] Add rate limiting on backend
- [ ] Implement CSRF protection

---

## 📖 Further Reading

- **Full Specification:** See `PROJECT_SPECIFICATION.md`
- **Implementation Details:** See `IMPLEMENTATION_SUMMARY.md`
- **Angular Docs:** https://angular.dev
- **RxJS Docs:** https://rxjs.dev

---

## 🆘 Need Help?

### Common Commands
```bash
# Start dev server
npm start

# Build for production
npm run build

# Run tests
npm test

# Check for errors
ng lint
```

### Inspect Auth State
```javascript
// In browser console
console.log('Token:', localStorage.getItem('token'));
console.log('User:', JSON.parse(localStorage.getItem('user')));
```

### Debug Guards
Guards will log warnings to console when access is denied. Check browser console for messages.

---

**Happy Coding! 🎉**

For detailed documentation, refer to `PROJECT_SPECIFICATION.md`
