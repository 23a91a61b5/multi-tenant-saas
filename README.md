# Multi-Tenant SaaS Platform

## Description
A robust project management tool designed for scalability, allowing multiple organizations (tenants) to manage projects and tasks in complete isolation. The system ensures that data for one organization is never accessible by another through strict database-level filtering.

## Target Audience
Small to medium-sized enterprises (SMEs) and project teams requiring an isolated, secure environment for collaboration.

## Features List
* **Multi-tenant data isolation**: Strict schema-based or row-based isolation.
* **Dynamic tenant registration**: New organizations can sign up and receive a dedicated subdomain.
* **Role-Based Access Control (RBAC)**: Distinct permissions for Super Admins, Tenant Admins, and Users.
* **Automated Database Seeding**: Instant setup of mandatory system accounts and demo data.
* **Real-time Health Monitoring**: Dedicated `/api/health` endpoint for system status.
* **Project & Task CRUD**: Full management of organization workloads.
* **JWT-Based Authentication**: Secure, stateless session management.
* **Dockerized Deployment**: Entire stack containerized for one-command startup.

## Technology Stack
* **Frontend**: React 18 with Tailwind CSS.
* **Backend**: Node.js 18 (Express).
* **Database**: PostgreSQL 15.
* **Containerization**: Docker & Docker Compose.

## Architecture Overview
The system follows a shared-database, shared-schema approach where every table (users, projects, tasks) contains a `tenant_id` column. Middleware intercepts every request to inject the `tenant_id` from the JWT, ensuring users only see their organization's data.



## Installation & Setup
### Prerequisites
* Docker Desktop installed and running.

### Local Setup Instructions
1. Clone the repository to your local machine.
2. Ensure the `.env` file exists in the `/backend` folder.
3. Run the following command in the root directory:
   ```bash
   docker-compose up -d --build