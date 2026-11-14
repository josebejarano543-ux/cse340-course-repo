
import pg from "pg";

const { Pool } = pg;


const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false,
  },
});


export const getAllOrganizations = async () => {
  const result = await pool.query(
    "SELECT * FROM organization ORDER BY organization_id"
  );

  return result.rows;
};

export const getOrganizationDetails = async (id) => {
  const result = await pool.query(
    `SELECT organization_id, name, description, contact_email, logo_filename
     FROM organization
     WHERE organization_id = $1`,
    [id]
  );

  return result.rows[0];
};

export const getProjectsByOrganization = async (id) => {
  const result = await pool.query(
    `SELECT project_id, title, description, location, project_date
     FROM project
     WHERE organization_id = $1
     ORDER BY project_date`,
    [id]
  );

  return result.rows;
};
