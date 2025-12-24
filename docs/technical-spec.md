Technical Specification: Multi-Tenant SaaS Platform
1. Project Structure Definition
The application is structured as a monorepo to ensure seamless Docker orchestration and clear separation between the API and the User Interface.

1.1 Backend Directory Structure (/backend)
src/controllers/: Contains the request handling logic for the 19 required API endpoints.

src/models/: Manages the PostgreSQL database queries and data logic.

src/routes/: Defines the API routing for Auth, Tenants, Users, Projects, and Tasks.

src/middleware/: Implements JWT verification, Role-Based Access Control (RBAC), and Tenant Isolation logic.

src/utils/: Shared helper functions, including the Audit Logging service.

src/config/: Database connection pool and environment variable configurations.

migrations/: Contains the .sql migration files for automatic database initialization.

1.2 Frontend Directory Structure (/frontend)
src/components/: Reusable UI components (Modals, Tables, Navigation Bar).

src/pages/: The 6 mandatory pages: Registration, Login, Dashboard, Projects, Project Details, and Users.

src/services/: API service layer using Axios for backend communication.

src/context/: Global state management for Authentication and Tenant context.
2. Development & Deployment Setup2.1 System PrerequisitesDocker & Docker Compose: Required for containerized execution.Node.js v18+: Required for local package management.PostgreSQL 15: Database engine (provided via Docker).2.2 Environment ConfigurationThe application uses environment variables for all sensitive configurations. These are present in the root .env or docker-compose.yml.VariableDescriptionDefault ValuePORTBackend Server Port5000DB_HOSTDatabase Service NamedatabaseDB_PORTInternal DB Port5432JWT_SECRETSecret for Token Signingtest_secret_key_123FRONTEND_URLAllowed CORS Originhttp://frontend:3000
3. Docker Orchestration (Mandatory)
The platform is designed to be fully operational with a single command. The configuration follows the mandatory requirements:

Command: docker-compose up -d --build

Service: database: Maps internal port 5432 to external 5432.

Service: backend: Maps internal port 5000 to external 5000.

Service: frontend: Maps internal port 3000 to external 3000.

3.1 Automatic Initialization
The backend service includes an entrypoint script that ensures the database is ready before execution.

Migrations: Runs all .sql files in the migrations/ folder.

Seeding: Automatically populates the tenants, users (Super Admin), and demo data.

Health Check: The GET /api/health endpoint verifies the status of the connection.
4. Implementation Details
Data Isolation: Every SQL query is filtered by tenant_id extracted from the JWT.

Role Security: Endpoints are protected by middleware that checks if user.role matches the required permission (e.g., tenant_admin for user deletion).

Plan Limits: Logic is implemented in the create controllers to count existing resources and compare them against the tenant's subscription_plan limits.
