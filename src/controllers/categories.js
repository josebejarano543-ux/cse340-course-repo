
import {
  getAllCategories,
  getCategoryDetails,
  getProjectsByCategory,
} from "../models/categories.js";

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
