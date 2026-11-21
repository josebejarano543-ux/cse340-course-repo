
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

export const createOrganization = async (name, description, contactEmail, logoFilename) => {
  const result = await pool.query(
    `INSERT INTO organization
      (name, description, contact_email, logo_filename)
     VALUES ($1, $2, $3, $4)
     RETURNING organization_id`,
    [name, description, contactEmail, logoFilename]
  );

  return result.rows[0];
};

export const updateOrganization = async (id, name, description, contactEmail, logoFilename) => {
  const result = await pool.query(
    `UPDATE organization
     SET name = $1,
         description = $2,
         contact_email = $3,
         logo_filename = $4
     WHERE organization_id = $5
     RETURNING organization_id`,
    [name, description, contactEmail, logoFilename, id]
  );

  return result.rows[0];
};

export const showEditOrganizationPage = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!/^[1-9]\d*$/.test(id)) {
      return res.status(404).render("errors/404", {
        title: "Page Not Found",
      });
    }

    const organization = await getOrganizationDetails(id);

    if (!organization) {
      return res.status(404).render("errors/404", {
        title: "Page Not Found",
      });
    }

    res.render("edit-organization", {
      title: "Edit Organization",
      organization,
      errors: [],
    });
  } catch (error) {
    next(error);
  }
};

export const saveEditedOrganization = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!/^[1-9]\d*$/.test(id)) {
      return res.status(404).render("errors/404", {
        title: "Page Not Found",
      });
    }

    const existingOrganization = await getOrganizationDetails(id);

    if (!existingOrganization) {
      return res.status(404).render("errors/404", {
        title: "Page Not Found",
      });
    }

    const errors = validationResult(req);

    const organization = {
      ...req.body,
      organization_id: id,
    };

    if (!errors.isEmpty()) {
      return res.status(400).render("edit-organization", {
        title: "Edit Organization",
        organization,
        errors: errors.array(),
      });
    }

    await updateOrganization(
      id,
      organization.name,
      organization.description,
      organization.contact_email,
      organization.logo_filename
    );

    res.redirect("/organizations");
  } catch (error) {
    next(error);
  }
};
