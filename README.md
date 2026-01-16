# AL BARAKA - Banking Operations Management System

A modern, secure, and efficient banking operations management platform built with Angular 18.2.

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Configuration](#configuration)
- [Usage](#usage)
- [Project Structure](#project-structure)
- [API Integration](#api-integration)
- [Security](#security)
- [Development](#development)
- [Build and Deployment](#build-and-deployment)
- [Testing](#testing)
- [Contributing](#contributing)
- [License](#license)

## Overview

AL BARAKA is a comprehensive banking operations management system designed to streamline banking processes through role-based dashboards. The platform provides secure authentication, document management, and real-time operation tracking for administrators, bank agents, and clients.

**Version**: 1.0.0  
**Framework**: Angular 18.2  
**Status**: Production Ready

## Features

### Authentication and Authorization

- JWT-based authentication with secure token management
- Role-based access control (RBAC) for ADMIN, CLIENT, and AGENT_BANCAIRE roles
- Protected routes with authentication and role guards
- Automatic token refresh and session management

### Client Dashboard

- Create banking operations (Deposit, Withdrawal, Transfer, Payment)
- Upload and manage supporting documents
- Real-time operation status tracking
- Filter operations by status
- Download operation documents
- View operation history with detailed information

### Agent Dashboard

- Review and validate pending operations
- Approve or reject operations with proper authorization
- Access and download operation documents
- Monitor operation statistics
- Filter operations by type and status

### Admin Dashboard

- User management capabilities
- System monitoring and oversight
- Comprehensive reporting tools

### Document Management

- Secure document upload and storage
- Support for multiple file formats (PDF, JPG, PNG, DOC, DOCX)
- File size validation (maximum 10MB)
- Document requirement enforcement for high-value operations (>= 20,000 DH)
- Multiple documents per operation support

## Technology Stack

### Core Technologies

- **Angular**: 18.2.0
- **TypeScript**: 5.5.2
- **RxJS**: 7.8.0
- **Zone.js**: 0.14.10

### UI Framework

- **Tailwind CSS**: 3.4.19
- **DaisyUI**: 5.5.14
- **PostCSS**: 8.5.6
- **Autoprefixer**: 10.4.23

### Development Tools

- **Angular CLI**: 18.2.21
- **Angular DevKit**: 18.2.21
- **Jasmine**: 5.2.0
- **Karma**: 6.4.0

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js**: Version 18.x or higher
- **npm**: Version 9.x or higher
- **Angular CLI**: Version 18.2.21
- **Backend API**: Running on `http://localhost:8082`

## Installation

### Clone the Repository

```bash
git clone <repository-url>
cd albaraka-ui
```

### Install Dependencies

```bash
npm install
```

### Verify Installation

```bash
ng version
```

## Configuration

### Environment Setup

Configure the API endpoints in the environment files:

**Development**: `src/environments/environment.ts`
```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:8082/api'
};
```

**Production**: `src/environments/environment.prod.ts`
```typescript
export const environment = {
  production: true,
  apiUrl: 'https://api.albaraka.com/api'
};
```

### Backend Configuration

Ensure the backend API is running and accessible at the configured URL. The default development URL is `http://localhost:8082/api`.

## Usage

### Development Server

Start the development server:

```bash
npm start
```

Navigate to `http://localhost:4200` in your browser. The application will automatically reload when you make changes to the source files.

### Default Credentials

Contact your system administrator for default login credentials.

### User Roles

- **CLIENT**: Access to client dashboard for creating and managing operations
- **AGENT_BANCAIRE**: Access to agent dashboard for validating operations
- **ADMIN**: Access to admin dashboard for system management

## Project Structure

```
albaraka-ui/
├── src/
│   ├── app/
│   │   ├── Core/
│   │   │   ├── guards/              # Route protection
│   │   │   ├── interceptors/        # HTTP interceptors
│   │   │   ├── models/              # Data models and interfaces
│   │   │   └── services/            # Business logic services
│   │   ├── Features/
│   │   │   ├── auth/                # Authentication module
│   │   │   └── dashboards/          # Role-specific dashboards
│   │   └── Shared/
│   │       └── components/          # Shared components
│   │           └── navbar/          # Navigation bar
│   ├── assets/                      # Static assets
│   ├── environments/                # Environment configurations
│   ├── index.html
│   ├── main.ts
│   └── styles.css                   # Global styles
├── angular.json                     # Angular configuration
├── package.json                     # Dependencies
├── tailwind.config.js               # Tailwind configuration
└── tsconfig.json                    # TypeScript configuration
```

## API Integration

### Base URL

```
http://localhost:8082/api
```

### Authentication Endpoints

- `POST /auth/login` - User authentication
- `POST /auth/register` - User registration

### Client Endpoints

- `POST /client/operations` - Create new operation
- `GET /client/operations` - Retrieve all operations
- `GET /client/operations/{id}` - Get specific operation
- `POST /client/operations/{id}/document` - Upload document
- `GET /client/documents/{id}` - Download document

### Agent Endpoints

- `GET /agent/operations/pending` - Get pending operations
- `PUT /agent/operations/{id}/approve` - Approve operation
- `PUT /agent/operations/{id}/reject` - Reject operation
- `GET /agent/documents/{id}` - Download document

### Request/Response Format

All requests and responses use JSON format unless specified otherwise (e.g., file uploads use multipart/form-data).

## Security

### Authentication

- JWT tokens are used for authentication
- Tokens are stored securely in localStorage
- Automatic token injection via HTTP interceptor
- Token expiration handling with automatic logout

### Authorization

- Route guards prevent unauthorized access
- Role-based access control enforces permissions
- Backend validation required for all operations

### Data Protection

- Client-side input validation
- File type and size validation
- XSS prevention through Angular sanitization
- HTTPS recommended for production deployment

## Development

### Code Style

- Follow Angular style guide
- Use TypeScript strict mode
- Implement standalone components
- Apply proper error handling
- Write meaningful comments

### Creating Components

```bash
ng generate component path/to/component --standalone
```

### Creating Services

```bash
ng generate service path/to/service
```

### Running Linter

```bash
ng lint
```

## Build and Deployment

### Production Build

```bash
npm run build --configuration production
```

Build artifacts will be stored in the `dist/albaraka-ui/` directory.

### Build Output

- Main bundle: ~375 KB
- Polyfills: ~34 KB
- Styles: ~22 KB
- Total: ~432 KB (optimized)

### Deployment Checklist

- [ ] Update environment variables
- [ ] Configure API endpoints
- [ ] Build with production configuration
- [ ] Test authentication flow
- [ ] Verify all features
- [ ] Enable HTTPS
- [ ] Configure CORS on backend
- [ ] Set up monitoring and logging

## Testing

### Unit Tests

```bash
npm test
```

### End-to-End Tests

```bash
npm run e2e
```

### Test Coverage

```bash
npm test -- --code-coverage
```

### Manual Testing

1. Test authentication (login/register/logout)
2. Verify role-based routing
3. Test operation creation and management
4. Verify document upload and download
5. Test status filters and search
6. Check responsive design on different devices

## Contributing

### Development Workflow

1. Create a feature branch from `main`
2. Make your changes
3. Test thoroughly
4. Submit a pull request

### Code Review Process

- All changes require code review
- Maintain test coverage
- Follow established code style
- Update documentation as needed


**Developed with Angular** | **Powered by AL BARAKA** | **Version 1.0.0**

For support and inquiries, please contact your system administrator.