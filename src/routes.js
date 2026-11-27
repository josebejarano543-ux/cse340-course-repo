
import { Router } from "express";

import { showHomePage } from "./controllers/index.js";

import {
  showCategoriesPage,
  showCategoryDetailsPage,
  showNewCategoryPage,
  createNewCategory,
  categoryValidation,
  showEditCategoryPage,
  saveEditedCategory,
} from "./controllers/categories.js";



import {
  showOrganizationsPage,
  showOrganizationDetailsPage,
  showNewOrganizationPage,
  createNewOrganization,
  organizationValidation,
  showEditOrganizationPage,
  saveEditedOrganization,
} from "./controllers/organizations.js";





import {
  showProjectsPage,
  showProjectDetailsPage,
  showNewProjectPage,
  createNewProject,
  projectValidation,
  showEditProjectPage,
  saveEditedProject,
  showProjectCategoriesPage,
  saveProjectCategories,
} from "./controllers/projects.js";



import {
  showRegister,
  registerUser,
  showLogin,
  loginUser,
  logoutUser,
} from "./controllers/auth.js";

import {
  requireLogin,
  requireRole,
} from "./middleware/auth.js";
import { showUsersPage } from "./controllers/users.js";

const router = Router();

router.get("/", showHomePage);
router.get("/organizations", showOrganizationsPage);

router.get("/new-organization", showNewOrganizationPage);
router.post("/new-organization", organizationValidation, createNewOrganization);
router.get("/edit-organization/:id", showEditOrganizationPage);
router.post("/edit-organization/:id", organizationValidation, saveEditedOrganization);
router.get("/organization/:id", showOrganizationDetailsPage);
router.get("/projects", showProjectsPage);

router.get("/new-project", showNewProjectPage);
router.post("/new-project", projectValidation, createNewProject);

router.get("/edit-project/:id", showEditProjectPage);
router.post("/edit-project/:id", projectValidation, saveEditedProject);

router.get("/project/:id/categories", showProjectCategoriesPage);
router.post("/project/:id/categories", saveProjectCategories);

router.get("/project/:id", showProjectDetailsPage);
router.get("/categories", showCategoriesPage);
router.get("/new-category", showNewCategoryPage);
router.post("/new-category", categoryValidation, createNewCategory);
router.get("/edit-category/:id", showEditCategoryPage);
router.post("/edit-category/:id", categoryValidation, saveEditedCategory);
router.get("/category/:id", showCategoryDetailsPage);

// W05 - Authentication routes

// Registration
router.get("/register", showRegister);
router.post("/register", registerUser);

// Login
router.get("/login", showLogin);
router.post("/login", loginUser);

// Logout
router.post("/logout", logoutUser);

// W05 - Protected dashboard
router.get("/dashboard", requireLogin, (req, res) => {
  const message = req.session.message || null;
  delete req.session.message;

  res.render("dashboard", {
    title: "Dashboard",
    user: req.session.user,
    message,
  });
});
// Admin-only users page
router.get(
  "/users",
  requireLogin,
  requireRole("admin"),
  showUsersPage
);
export default router;
