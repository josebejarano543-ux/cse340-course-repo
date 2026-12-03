
import "dotenv/config";
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import router from "./src/routes.js";
import session from "express-session";
import pg from "pg";
import connectPgSimple from "connect-pg-simple";

const app = express();
const port = process.env.PORT || 3000;

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);

// Configure EJS
app.set("view engine", "ejs");
app.set("views", path.join(dirname, "src", "views"));

// Serve static files
app.use(express.static(path.join(dirname, "public")));

// Read form data
app.use(express.urlencoded({ extended: true }));

// Trust Render's reverse proxy
app.set("trust proxy", 1);

// PostgreSQL connection pool for sessions
const { Pool } = pg;

const sessionPool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false,
  },
});

// PostgreSQL session store
const PgSession = connectPgSimple(session);

const sessionStore = new PgSession({
  pool: sessionPool,
  tableName: "session",
  createTableIfMissing: false,
});

sessionStore.on("error", (error) => {
  console.error("Session store error:", error);
});

// Configure sessions
app.use(
  session({
    store: sessionStore,
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 24 * 60 * 60 * 1000,
    },
  })
);


 // Make the logged-in user available to EJS
app.use((req, res, next) => {
  res.locals.currentUser = req.session?.user || null;
  res.locals.user = req.session?.user || null;
  next();
});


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
  console.error("SERVER ERROR:", err?.stack || err);

  res.status(500).render("errors/500", {
    title: "Internal Server Error",
  });
});

// Start the server
app.listen(port, () => {
  console.log(`Service Network running at http://localhost:${port}`);
});
