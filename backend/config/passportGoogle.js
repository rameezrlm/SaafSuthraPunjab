const passport = require("passport");
const GoogleStrategy = require("passport-google-oauth20").Strategy;
const User = require("../models/UserModel");
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  passport.use(
    new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: "/auth/google/callback",
        passReqToCallback: true,
        proxy: true,
      },
      async (req, accessToken, refreshToken, profile, done) => {
        try {
          const email = profile.emails[0].value;
          let user = await User.findOne({ email });

          // Retrieve and sanitize Google Role from session, default to "user"
          const selectedRole = (req.session && req.session.googleRole === "ngo") ? "ngo" : "user";

          // Clean up session
          if (req.session) {
            delete req.session.googleRole;
          }

          if (!user) {
            user = await User.create({
              name: profile.displayName,
              email,
              googleId: profile.id,
              password: "google-oauth",
              role: selectedRole,
              isVerified: true,
              avatar: { url: profile.photos && profile.photos.length > 0 ? profile.photos[0].value : "" },
              gender: profile.gender || (profile._json && profile._json.gender) || undefined,
              location: (profile._json && profile._json.locale) || undefined,
            });
          } else if (!user.googleId) {
            // Link google account if it wasn't linked before
            user.googleId = profile.id;
            await user.save();
          }

          return done(null, user);
        } catch (error) {
          return done(error, null);
        }
      }
    )
  );
} else {
  console.warn("[Passport WARNING] Google OAuth credentials (GOOGLE_CLIENT_ID/GOOGLE_CLIENT_SECRET) are missing. Google sign-in is disabled, but the server is running!");
}

passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (err) {
    done(err, null);
  }
});