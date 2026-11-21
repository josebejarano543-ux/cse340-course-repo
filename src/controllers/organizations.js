

import {
  getAllOrganizations,
  getOrganizationDetails,
  getProjectsByOrganization,
  createOrganization,
  updateOrganization,
} from "../models/organizations.js";

import { body, validationResult } from "express-validator";


export const showOrganizationsPage = async (req, res, next) => {
  try {
    const organizations = await getAllOrganizations();

    res.render("organizations", {
      title: "Organizations",
      organizations,
    });
  } catch (error) {
    next(error);
  }
};

export const showOrganizationDetailsPage = async (req, res, next) => {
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

    const projects = await getProjectsByOrganization(id);

    res.render("organization", {
      title: organization.name,
      organization,
      projects,
    });
  } catch (error) {
    next(error);
  }
};

export const organizationValidation = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Organization name is required.")
    .isLength({ min: 3, max: 150 })
    .withMessage("Organization name must be between 3 and 150 characters."),

  body("description")
    .trim()
    .notEmpty()
    .withMessage("Description is required."),

  body("contact_email")
    .trim()
    .isEmail()
    .withMessage("Please enter a valid email address."),

  body("logo_filename")
    .trim()
    .notEmpty()
    .withMessage("Logo filename is required."),
];

export const showNewOrganizationPage = (req, res) => {
  res.render("new-organization", {
    title: "Create New Organization",
    organization: {},
    errors: [],
  });
};

export const createNewOrganization = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    const organization = req.body;

    if (!errors.isEmpty()) {
      return res.status(400).render("new-organization", {
        title: "Create New Organization",
        organization,
        errors: errors.array(),
      });
    }

    await createOrganization(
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
