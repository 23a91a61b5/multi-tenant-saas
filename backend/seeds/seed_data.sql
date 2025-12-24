-- 1. Create Demo Tenant
INSERT INTO tenants (id, name, subdomain, status, subscription_plan, max_users, max_projects)
VALUES ('00000000-0000-0000-0000-000000000001', 'Demo Company', 'demo', 'active', 'pro', 25, 15);

-- 2. Create Super Admin (No tenant_id)
-- Note: You must replace these hashes with real bcrypt hashes in your backend startup script
INSERT INTO users (email, password_hash, full_name, role, tenant_id)
VALUES ('superadmin@system.com', '$2b$10$YourHashedPasswordHere', 'Super Admin', 'super_admin', NULL);

-- 3. Create Tenant Admin for Demo
INSERT INTO users (id, email, password_hash, full_name, role, tenant_id)
VALUES ('00000000-0000-0000-0000-000000000002', 'admin@demo.com', '$2b$10$YourHashedPasswordHere', 'Demo Admin', 'tenant_admin', '00000000-0000-0000-0000-000000000001');

-- 4. Create Regular Users
INSERT INTO users (email, password_hash, full_name, role, tenant_id)
VALUES ('user1@demo.com', '$2b$10$YourHashedPasswordHere', 'Demo User 1', 'user', '00000000-0000-0000-0000-000000000001'),
       ('user2@demo.com', '$2b$10$YourHashedPasswordHere', 'Demo User 2', 'user', '00000000-0000-0000-0000-000000000001');

-- 5. Create Sample Projects
INSERT INTO projects (id, tenant_id, name, description, status, created_by)
VALUES ('00000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000001', 'Project Alpha', 'First demo project', 'active', '00000000-0000-0000-0000-000000000002');

-- 6. Create Sample Tasks
INSERT INTO tasks (tenant_id, project_id, title, status, priority)
VALUES ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000003', 'Initial Task', 'todo', 'high');