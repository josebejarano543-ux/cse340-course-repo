
export const requireLogin = (req, res, next) => {
  if (!req.session?.user) {
    return res.redirect("/login");
  }

  next();
};

export const requireRole = (role) => {
  return (req, res, next) => {
    if (!req.session?.user) {
      return res.redirect("/login");
    }

    if (req.session.user.role !== role) {
      req.session.message =
        "Access denied. Administrator privileges are required.";

      return res.redirect("/dashboard");
    }

    next();
  };
};
