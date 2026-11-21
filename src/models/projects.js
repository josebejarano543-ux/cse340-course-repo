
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

export const createProject = async (
  organizationId,
  title,
  description,
  location,
  projectDate
) => {
  const result = await pool.query(
    `INSERT INTO project
      (organization_id, title, description, location, project_date)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING project_id`,
    [organizationId, title, description, location, projectDate]
  );

  return result.rows[0];
};

export const updateProject = async (
  id,
  organizationId,
  title,
  description,
  location,
  projectDate
) => {
  const result = await pool.query(
    `UPDATE project
     SET organization_id = $1,
         title = $2,
         description = $3,
         location = $4,
         project_date = $5
     WHERE project_id = $6
     RETURNING project_id`,
    [organizationId, title, description, location, projectDate, id]
  );

  return result.rows[0];
};
