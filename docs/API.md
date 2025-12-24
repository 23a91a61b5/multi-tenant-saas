# API Documentation

## Authentication
* **POST /api/auth/register**: Register a new tenant and admin user.
* **POST /api/auth/login**: Authenticate user and receive JWT.
* **GET /api/auth/me**: Get current user profile (Auth required).

## Tenant Management (Super Admin Only)
* **GET /api/tenants**: List all tenants.
* **POST /api/tenants**: Create a new tenant manually.
* **GET /api/tenants/:id**: Get specific tenant details.
* **PUT /api/tenants/:id**: Update tenant (status, plan, etc.).
* **DELETE /api/tenants/:id**: Remove a tenant.

## Project Management
* **GET /api/projects**: List projects for the current tenant.
* **POST /api/projects**: Create a new project.
* **PUT /api/projects/:id**: Update project details.
* **DELETE /api/projects/:id**: Delete project.

## Task Management
* **GET /api/tasks**: List all tasks for the tenant.
* **POST /api/tasks**: Create task within a project.
* **PUT /api/tasks/:id**: Update task (status, priority).
* **DELETE /api/tasks/:id**: Delete task.

## User Management
* **GET /api/users**: List all users for the current tenant.
* **POST /api/users**: Add a new user to the organization.
* **DELETE /api/users/:id**: Remove a user.

## System
* **GET /api/health**: Check API and Database status.