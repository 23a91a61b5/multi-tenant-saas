const db = require('./config/db');
const bcrypt = require('bcrypt');

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const seedDatabase = async () => {
  let connected = false;
  let attempts = 0;

  // PHASE 1: Retry logic to handle DB startup time (Prevents ECONNREFUSED)
  while (!connected && attempts < 10) {
    try {
      await db.query('SELECT 1');
      connected = true;
      console.log("Connected to PostgreSQL database");
    } catch (err) {
      attempts++;
      console.log(`Database not ready... attempt ${attempts}/10. Retrying in 2s...`);
      await sleep(2000);
    }
  }

  if (!connected) {
    console.error("Could not connect to database after multiple attempts.");
    process.exit(1);
  }

  try {
    console.log("Starting automatic database initialization...");

    // PHASE 2: Create Tables and ensure constraints exist (Step 2.1.1)
    await db.query(`
      CREATE TABLE IF NOT EXISTS tenants (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(255) NOT NULL,
        subdomain VARCHAR(255) UNIQUE NOT NULL,
        status VARCHAR(50) DEFAULT 'active',
        subscription_plan VARCHAR(50) DEFAULT 'free',
        max_users INTEGER DEFAULT 5,
        max_projects INTEGER DEFAULT 10,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
        email VARCHAR(255) NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        full_name VARCHAR(255) NOT NULL,
        role VARCHAR(50) NOT NULL,
        is_active BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      -- Add the unique constraint separately to ensure it exists for multi-tenancy
      ALTER TABLE users DROP CONSTRAINT IF EXISTS unique_tenant_email;
      ALTER TABLE users ADD CONSTRAINT unique_tenant_email UNIQUE (tenant_id, email);

      -- Ensure Super Admin index exists (tenant_id is NULL for super admins)
      DROP INDEX IF EXISTS unique_superadmin_email;
      CREATE UNIQUE INDEX unique_superadmin_email ON users (email) WHERE tenant_id IS NULL;

      CREATE TABLE IF NOT EXISTS projects (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
        name VARCHAR(255) NOT NULL,
        description TEXT,
        status VARCHAR(50) DEFAULT 'active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS tasks (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
        tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
        title VARCHAR(255) NOT NULL,
        status VARCHAR(50) DEFAULT 'todo',
        priority VARCHAR(50) DEFAULT 'medium',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log("Schema initialized successfully.");

    // PHASE 3: Create Super Admin (REQUIRED: tenant_id MUST be NULL)
    const superAdminPassword = await bcrypt.hash('Admin@123', 10);
    await db.query(`
      INSERT INTO users (email, password_hash, full_name, role, tenant_id)
      VALUES ($1, $2, $3, $4, NULL)
      ON CONFLICT (email) WHERE tenant_id IS NULL DO NOTHING`,
      ['superadmin@system.com', superAdminPassword, 'System Super Admin', 'super_admin']
    );

    // PHASE 4: Create Demo Tenant (REQUIRED)
    const tenantResult = await db.query(`
      INSERT INTO tenants (name, subdomain, status, subscription_plan, max_users, max_projects)
      VALUES ($1, $2, $3, $4, $5, $6)
      ON CONFLICT (subdomain) DO NOTHING
      RETURNING id`,
      ['Demo Company', 'demo', 'active', 'pro', 10, 20]
    );

    let tenantId;
    if (tenantResult.rows.length > 0) {
      tenantId = tenantResult.rows[0].id;
    } else {
      const res = await db.query("SELECT id FROM tenants WHERE subdomain = 'demo'");
      tenantId = res.rows[0].id;
    }

    // PHASE 5: Create Tenant Admin (REQUIRED)
    const adminPassword = await bcrypt.hash('Demo@123', 10);
    await db.query(`
      INSERT INTO users (tenant_id, email, password_hash, full_name, role)
      VALUES ($1, $2, $3, $4, 'tenant_admin')
      ON CONFLICT (tenant_id, email) DO NOTHING`,
      [tenantId, 'admin@demo.com', adminPassword, 'Demo Admin']
    );

    console.log("Seeding completed successfully.");
    process.exit(0);
  } catch (err) {
    console.error("Initialization failed:", err);
    process.exit(1);
  }
};

seedDatabase();