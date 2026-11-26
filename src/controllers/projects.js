

import {
  getProjectDetails,
  getUpcomingProjects,
  createProject,
  updateProject,
} from "../models/projects.js";



import {
  getCategoriesByProject,
  getAllCategories,
  updateProjectCategories,
} from "../models/categories.js";


import { getAllOrganizations } from "../models/organizations.js";
import { body, validationResult } from "express-validator";


const NUMBER_OF_UPCOMING_PROJECTS = 20;

// Display upcoming projects
export const showProjectsPage = async (req, res, next) => {
  try {
    const projects = await getUpcomingProjects(NUMBER_OF_UPCOMING_PROJECTS);

    res.render("projects", {
      title: "Upcoming Service Projects",
      projects,
    });
  } catch (error) {
    next(error);
  }
};

// Display project details
export const showProjectDetailsPage = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!/^[1-9]\d*$/.test(id)) {
      return res.status(404).render("errors/404", {
        title: "Page Not Found",
      });
    }

    const project = await getProjectDetails(id);

    if (!project) {
      return res.status(404).render("errors/404", {
        title: "Page Not Found",
      });
    }

    const categories = await getCategoriesByProject(id);

    res.render("project", {
      title: project.title,
      project,
      categories,
    });
  } catch (error) {
    next(error);
  }
};

export const projectValidation = [
  body("organization_id")
    .isInt({ min: 1 })
    .withMessage("Please select a valid organization."),

  body("title")
    .trim()
    .isLength({ min: 3, max: 150 })
    .withMessage("Project title must be between 3 and 150 characters."),

  body("description")
    .trim()
    .notEmpty()
    .withMessage("Description is required."),

  body("location")
    .trim()
    .notEmpty()
    .withMessage("Location is required."),

  body("project_date")
    .isISO8601({ strict: true })
    .withMessage("Please enter a valid project date."),
];

export const showNewProjectPage = async (req, res, next) => {
  try {
    const organizations = await getAllOrganizations();

    res.render("new-project", {
      title: "Create New Project",
      organizations,
      project: {},
      errors: [],
    });
  } catch (error) {
    next(error);
  }
};

export const createNewProject = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    const project = req.body;

    if (!errors.isEmpty()) {
      const organizations = await getAllOrganizations();

      return res.status(400).render("new-project", {
        title: "Create New Project",
        organizations,
        project,
        errors: errors.array(),
      });
    }

    await createProject(
      project.organization_id,
      project.title,
      project.description,
      project.location,
      project.project_date
    );

    res.redirect("/projects");
  } catch (error) {
    next(error);
  }
};

export const showEditProjectPage = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!/^[1-9]\d*$/.test(id)) {
      return res.status(404).render("errors/404", {
        title: "Page Not Found",
      });
    }

    const project = await getProjectDetails(id);

    if (!project) {
      return res.status(404).render("errors/404", {
        title: "Page Not Found",
      });
    }

    const organizations = await getAllOrganizations();

    res.render("edit-project", {
      title: "Edit Project",
      project: {
        ...project,
        project_date: new Date(project.date).toISOString().split("T")[0],
      },
      organizations,
      errors: [],
    });
  } catch (error) {
    next(error);
  }
};

export const saveEditedProject = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!/^[1-9]\d*$/.test(id)) {
      return res.status(404).render("errors/404", {
        title: "Page Not Found",
      });
    }

    const existingProject = await getProjectDetails(id);

    if (!existingProject) {
      return res.status(404).render("errors/404", {
        title: "Page Not Found",
      });
    }

    const errors = validationResult(req);

    const project = {
      ...req.body,
      project_id: id,
    };

    if (!errors.isEmpty()) {
      const organizations = await getAllOrganizations();

      return res.status(400).render("edit-project", {
        title: "Edit Project",
        project,
        organizations,
        errors: errors.array(),
      });
    }

    await updateProject(
      id,
      project.organization_id,
      project.title,
      project.description,
      project.location,
      project.project_date
    );

    res.redirect("/projects");
  } catch (error) {
    next(error);
  }
};

export const showProjectCategoriesPage = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!/^[1-9]\d*$/.test(id)) {
      return res.status(404).render("errors/404", {
        title: "Page Not Found",
      });
    }

    const project = await getProjectDetails(id);

    if (!project) {
      return res.status(404).render("errors/404", {
        title: "Page Not Found",
      });
    }

    const allCategories = await getAllCategories();
    const selectedCategories = await getCategoriesByProject(id);

    const selectedCategoryIds = selectedCategories.map(
      (category) => Number(category.category_id)
    );

    res.render("edit-project-categories", {
      title: "Manage Project Categories",
      project,
      allCategories,
      selectedCategoryIds,
    });
  } catch (error) {
    next(error);
  }
};

export const saveProjectCategories = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!/^[1-9]\d*$/.test(id)) {
      return res.status(404).render("errors/404", {
        title: "Page Not Found",
      });
    }

    const project = await getProjectDetails(id);

    if (!project) {
      return res.status(404).render("errors/404", {
        title: "Page Not Found",
      });
    }

    const submitted = req.body.categoryIds;
    const categoryIds = submitted === undefined
      ? []
      : Array.isArray(submitted)
        ? submitted
        : [submitted];

    const allCategories = await getAllCategories();
    const validIds = new Set(
      allCategories.map((category) => Number(category.category_id))
    );

    const parsedIds = categoryIds.map(Number);

    if (
      parsedIds.some(
        (categoryId) =>
          !Number.isInteger(categoryId) ||
          !validIds.has(categoryId)
      )
    ) {
      return res.status(400).send("Invalid category selection.");
    }

    await updateProjectCategories(id, [...new Set(parsedIds)]);

    res.redirect(`/project/${id}`);
  } catch (error) {
    next(error);
  }
};
