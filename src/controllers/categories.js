

import {
  getAllCategories,
  getCategoryDetails,
  getProjectsByCategory,
  createCategory,
  updateCategory,
} from "../models/categories.js";

import { body, validationResult } from "express-validator";


// Show all categories
export const showCategoriesPage = async (req, res, next) => {
  try {
    const categories = await getAllCategories();

    res.render("categories", {
      title: "Categories",
      categories,
    });
  } catch (error) {
    next(error);
  }
};

// Show category details
export const showCategoryDetailsPage = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!/^[1-9]\d*$/.test(id)) {
      return res.status(404).render("errors/404", {
        title: "Page Not Found",
      });
    }

    const category = await getCategoryDetails(id);

    if (!category) {
      return res.status(404).render("errors/404", {
        title: "Page Not Found",
      });
    }

    const projects = await getProjectsByCategory(id);

    res.render("category", {
      title: category.name,
      category,
      projects,
    });
  } catch (error) {
    next(error);
  }
};

export const categoryValidation = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Category name is required.")
    .isLength({ min: 3, max: 100 })
    .withMessage("Category name must be between 3 and 100 characters."),
];

export const showNewCategoryPage = (req, res) => {
  res.render("new-category", {
    title: "Create New Category",
    name: "",
    errors: [],
  });
};

export const createNewCategory = async (req, res, next) => {
  const errors = validationResult(req);
  const name = req.body.name?.trim() || "";

  if (!errors.isEmpty()) {
    return res.status(400).render("new-category", {
      title: "Create New Category",
      name,
      errors: errors.array(),
    });
  }

  try {
    await createCategory(name);
    res.redirect("/categories");
  } catch (error) {
    next(error);
  }
};

export const showEditCategoryPage = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!/^[1-9]\d*$/.test(id)) {
      return res.status(404).render("errors/404", {
        title: "Page Not Found",
      });
    }

    const category = await getCategoryDetails(id);

    if (!category) {
      return res.status(404).render("errors/404", {
        title: "Page Not Found",
      });
    }

    res.render("edit-category", {
      title: "Edit Category",
      category,
      name: category.name,
      errors: [],
    });
  } catch (error) {
    next(error);
  }
};

export const saveEditedCategory = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!/^[1-9]\d*$/.test(id)) {
      return res.status(404).render("errors/404", {
        title: "Page Not Found",
      });
    }

    const category = await getCategoryDetails(id);

    if (!category) {
      return res.status(404).render("errors/404", {
        title: "Page Not Found",
      });
    }

    const errors = validationResult(req);
    const name = req.body.name?.trim() || "";

    if (!errors.isEmpty()) {
      return res.status(400).render("edit-category", {
        title: "Edit Category",
        category,
        name,
        errors: errors.array(),
      });
    }

    await updateCategory(id, name);
    res.redirect("/categories");
  } catch (error) {
    next(error);
  }
};
