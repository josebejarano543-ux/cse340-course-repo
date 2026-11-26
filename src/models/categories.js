
import pg from "pg";

const { Pool } = pg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false,
  },
});

export const getAllCategories = async () => {
  const result = await pool.query(
    "SELECT * FROM category ORDER BY category_id"
  );

  return result.rows;
};

export const getCategoryDetails = async (id) => {
  const result = await pool.query(
    `SELECT category_id, name
     FROM category
     WHERE category_id = $1`,
    [id]
  );

  return result.rows[0];
};

export const getProjectsByCategory = async (id) => {
  const result = await pool.query(
    `SELECT
       p.project_id,
       p.title,
       p.description,
       p.location,
       p.project_date
     FROM project p
     JOIN project_category pc
       ON p.project_id = pc.project_id
     WHERE pc.category_id = $1
     ORDER BY p.project_date ASC`,
    [id]
  );

  return result.rows;
};

export const getCategoriesByProject = async (projectId) => {
  const result = await pool.query(
    `SELECT
       c.category_id,
       c.name
     FROM category c
     JOIN project_category pc
       ON c.category_id = pc.category_id
     WHERE pc.project_id = $1
     ORDER BY c.name ASC`,
    [projectId]
  );

  return result.rows;
};

// Create a new category
export const createCategory = async (name) => {
  const result = await pool.query(
    `INSERT INTO category (name)
     VALUES ($1)
     RETURNING category_id`,
    [name]
  );

  return result.rows[0];
};

// Update an existing category
export const updateCategory = async (id, name) => {
  const result = await pool.query(
    `UPDATE category
     SET name = $1
     WHERE category_id = $2
     RETURNING category_id`,
    [name, id]
  );

  return result.rows[0];
};

export const updateProjectCategories = async (projectId, categoryIds) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    await client.query(
      "DELETE FROM project_category WHERE project_id = $1",
      [projectId]
    );

    for (const categoryId of categoryIds) {
      await client.query(
        `INSERT INTO project_category (project_id, category_id)
         VALUES ($1, $2)`,
        [projectId, categoryId]
      );
    }

    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};
