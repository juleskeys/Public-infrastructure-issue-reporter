/**
 * Database initialization script
 * Run this to set up the database with proper password hashes
 */

const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config();

async function initializeDatabase() {
  let connection;

  try {
    // Connect to MySQL
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || 'mine1234',
      port: process.env.DB_PORT || 3306,
    });

    console.log('Connected to MySQL');

    // Create database if it doesn't exist
    await connection.query(
      `CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME || 'infrastructure_issues'}`
    );
    console.log('Database created or already exists');

    // Use the database
    await connection.query(`USE ${process.env.DB_NAME || 'infrastructure_issues'}`);

    // Read and execute schema
    const fs = require('fs');
    const schema = fs.readFileSync('./database/schema.sql', 'utf8');
    const statements = schema.split(';').filter((s) => s.trim().length > 0);

    for (const statement of statements) {
      if (statement.trim() && !statement.includes('INSERT INTO')) {
        await connection.query(statement);
      }
    }
    console.log('Schema executed');

    // Hash passwords and insert users
    const adminPassword = await bcrypt.hash('password123', 10);
    const authorityPassword = await bcrypt.hash('password123', 10);
    const citizenPassword = await bcrypt.hash('password123', 10);

    await connection.query(
      `INSERT IGNORE INTO users (email, password, name, role) VALUES
       ('admin@test.com', ?, 'Admin User', 'admin'),
       ('authority@test.com', ?, 'Authority User', 'authority'),
       ('citizen@test.com', ?, 'Citizen User', 'citizen')`,
      [adminPassword, authorityPassword, citizenPassword]
    );
    console.log('Test users created');

    console.log('\n✅ Database initialized successfully!');
    console.log('\nTest users:');
    console.log('Admin: admin@test.com / password123');
    console.log('Authority: authority@test.com / password123');
    console.log('Citizen: citizen@test.com / password123');
  } catch (error) {
    console.error('Error initializing database:', error);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

initializeDatabase();

