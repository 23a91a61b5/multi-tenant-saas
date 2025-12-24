Architecture Document: Multi-Tenant SaaS Platform
1. System Architecture Diagram
The platform follows a classic three-tier architecture, containerized with Docker.

Client Layer: A React.js Single Page Application (SPA) accessible via the browser.

API Layer: A Node.js/Express.js server handling business logic, authentication, and tenant isolation.

Data Layer: A PostgreSQL database storing all relational data.

Security: JWT-based authentication flows between the Client and API.
2. Database Schema Design (ERD)
Our database uses a Shared Schema approach. Every core table is linked to a tenant_id to ensure logical data isolation.

Core Tables & Relationships:
tenants: The root table. Stores subdomain and subscription plan info.

users: Linked to tenants. Contains roles (Super Admin, Tenant Admin, User).

projects: Linked to tenants. Stores project metadata.

tasks: Linked to projects AND tenants. Stores individual work items.

audit_logs: Tracks every "write" operation for security compliance.
3. API Architecture
All API responses follow the consistent format: { "success": boolean, "message": string, "data": object/array }.

3.1 Authentication Module
Method,Endpoint,Auth,Description
POST,/api/auth/register-tenant,Public,Register new org + Admin user
POST,/api/auth/login,Public,Login and receive JWT
GET,/api/auth/me,JWT,Get current user profile
POST,/api/auth/logout,JWT,Invalidate session
3.2 Tenant Management
MethodEndpointAuthRoleGET/api/tenantsJWTSuper Admin OnlyGET/api/tenants/:idJWTAdmin / Super AdminPUT/api/tenants/:idJWTAdmin / Super Admin
3.3 User Management
Method,Endpoint,Auth,Description
POST,/api/tenants/:id/users,JWT,Add new user (Plan limit check)
GET,/api/tenants/:id/users,JWT,List all users in tenant
PUT,/api/users/:id,JWT,Update user details
DELETE,/api/users/:id,JWT,Remove user (Admin only)
3.4 Project Management
Method,Endpoint,Auth,Description
POST,/api/projects,JWT,Create project (Plan limit check)
GET,/api/projects,JWT,List tenant projects
PUT,/api/projects/:id,JWT,Update project info
DELETE,/api/projects/:id,JWT,Delete project + tasks
3.5 Task Management
Method,Endpoint,Auth,Description
POST,/api/projects/:id/tasks,JWT,Create new task
GET,/api/projects/:id/tasks,JWT,List tasks for project
PATCH,/api/tasks/:id/status,JWT,Update task status only
PUT,/api/tasks/:id,JWT,Full task edit
4. Infrastructure (Docker)
The system is orchestrated using docker-compose.

Service: database (Port 5432)

Service: backend (Port 5000)

Service: frontend (Port 3000)