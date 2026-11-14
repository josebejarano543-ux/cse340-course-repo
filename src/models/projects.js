
import pg from "pg";

const { Pool } = pg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false,
  },
});

export const getAllProjects = async () => {
  const result = await pool.query(
    "SELECT * FROM project ORDER BY project_id"
  );

  return result.rows;
};

export const getProjectDetails = async (id) => {
  const result = await pool.query(
    `SELECT
       p.project_id,
       p.title,
       p.description,
       p.project_date AS date,
       p.location,
       p.organization_id,
       o.name AS organization_name
     FROM project p
     JOIN organization o
       ON p.organization_id = o.organization_id
     WHERE p.project_id = $1`,
    [id]
  );

  return result.rows[0];
};

export const getUpcomingProjects = async (numberOfProjects) => {
  const result = await pool.query(
    `SELECT
       p.project_id,
       p.title,
       p.description,
       p.project_date AS date,
       p.location,
       p.organization_id,
       o.name AS organization_name
     FROM project p
     JOIN organization o
       ON p.organization_id = o.organization_id
     WHERE p.project_date >= CURRENT_DATE
     ORDER BY p.project_date ASC, p.project_id ASC
     LIMIT $1`,
    [numberOfProjects]
  );

  return result.rows;
};
