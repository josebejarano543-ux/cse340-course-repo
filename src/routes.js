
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

export default router;
