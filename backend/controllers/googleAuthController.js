const jwt = require("jsonwebtoken");

exports.googleSuccess = async (req, res) => {
  if (!req.user) {
    return res.redirect(
      `${process.env.FRONTEND_URL || "http://localhost:5173"}/login`
    );
  }

  const token = jwt.sign(
    { id: req.user._id },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE }
  );

  const user = {
    id: req.user._id,
    name: req.user.name,
    email: req.user.email,
    role: req.user.role || "user",
    avatar: req.user.avatar?.url || req.user.avatar || "",
  };

  // Redirect back to the frontend OAuth callback page with token + user
  const frontendURL = process.env.FRONTEND_URL || "http://localhost:5173";
  const userEncoded = encodeURIComponent(JSON.stringify(user));
  return res.redirect(
    `${frontendURL}/google-callback?token=${token}&user=${userEncoded}`
  );
};