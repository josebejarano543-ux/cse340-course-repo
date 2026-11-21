
import "dotenv/config";
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import router from "./src/routes.js";

const app = express();
const port = process.env.PORT || 3000;

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);

// Configure EJS
app.set("view engine", "ejs");
app.set("views", path.join(dirname, "src", "views"));

// Serve static files
app.use(express.static(path.join(dirname, "public")));

// Read data submitted from HTML forms
app.use(express.urlencoded({ extended: true }));

// Application routes
app.use("/", router);


 // Handle pages that do not exist
app.use((req, res) => {
  res.status(404).render("errors/404", {
    title: "Page Not Found",
  });
});

// Handle server errors
app.use((err, req, res, next) => {
  console.error(err);

  res.status(500).render("errors/500", {
    title: "Internal Server Error",
  });
});

// Start the server
app.listen(port, () => {
  console.log(`Service Network running at http://localhost:${port}`);
});
