
import "dotenv/config";
import pg from "pg";

const { Pool } = pg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

// Find a user by email for login
export const getUserByEmail = async (email) => {
  const result = await pool.query(
    `SELECT user_id, name, email, password_hash, role
     FROM users
     WHERE LOWER(email) = LOWER($1)`,
    [email]
  );

  return result.rows[0];
};

// Create a new regular user
export const createUser = async (name, email, passwordHash) => {
  const result = await pool.query(
    `INSERT INTO users (name, email, password_hash, role)
     VALUES ($1, LOWER($2), $3, 'user')
     RETURNING user_id, name, email, role`,
    [name, email, passwordHash]
  );

  return result.rows[0];
};

// Get all users for the admin page
export const getAllUsers = async () => {
  const result = await pool.query(
    `SELECT user_id, name, email, role
     FROM users
     ORDER BY name ASC`
  );

  return result.rows;
};
