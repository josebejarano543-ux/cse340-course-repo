
import bcrypt from "bcrypt";
import {
  getUserByEmail,
  createUser,
} from "../models/users.js";

// Display registration form
export const showRegister = (req, res) => {
  res.render("register", {
    title: "Register",
    error: null,
  });
};

// Register a new user
export const registerUser = async (req, res, next) => {
  try {
    const name = req.body.name?.trim();
    const email = req.body.email?.trim().toLowerCase();
    const password = req.body.password;

    if (!name || !email || !password || password.length < 8) {
      return res.status(400).render("register", {
        title: "Register",
        error: "Please complete all fields. Password must be at least 8 characters.",
      });
    }

    const existingUser = await getUserByEmail(email);

    if (existingUser) {
      return res.status(400).render("register", {
        title: "Register",
        error: "This email is already registered.",
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    await createUser(name, email, passwordHash);

    res.redirect("/login");
  } catch (error) {
    next(error);
  }
};

// Display login form
export const showLogin = (req, res) => {
  res.render("login", {
    title: "Login",
    error: null,
  });
};

// Authenticate user
export const loginUser = async (req, res, next) => {
  try {
    const email = req.body.email?.trim().toLowerCase();
    const password = req.body.password;

    const user = email ? await getUserByEmail(email) : null;

    if (!user || !password ||
        !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).render("login", {
        title: "Login",
        error: "Invalid email or password.",
      });
    }

    req.session.regenerate((error) => {
      if (error) return next(error);

      req.session.user = {
        id: user.user_id,
        name: user.name,
        email: user.email,
        role: user.role,
      };

      req.session.save((error) => {
        if (error) return next(error);
        res.redirect("/dashboard");
      });
    });
  } catch (error) {
    next(error);
  }
};

// Logout
export const logoutUser = (req, res, next) => {
  req.session.destroy((error) => {
    if (error) return next(error);

    res.clearCookie("connect.sid");
    res.redirect("/login");
  });
};
