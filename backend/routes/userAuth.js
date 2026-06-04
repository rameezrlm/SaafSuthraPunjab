const express = require('express');
const passport = require("passport");
const { googleSuccess } = require("../controllers/googleAuthController");

const signUpUser = require('../controllers/signUpUser');
const signUpNGO = require('../controllers/signUpNGO');


const { loginUser, verifyAdminOTP } = require('../controllers/LoginUser');
const { isAuthenticated } = require('../middlewares/auth');
const { logoutUser } = require("../controllers/logoutUser");

const { forgotPassword, verifyOTP, resetPassword, resendOTP} = require('../controllers/authController');


const router = express.Router();

router.post('/auth/signup', signUpUser);



router.post('/auth/ngo-signup', signUpNGO);

router.post('/auth/login', loginUser);
router.post('/auth/admin-verify-otp', verifyAdminOTP);


router.post('/auth/forgot-password',forgotPassword);
router.post('/auth/verify-otp',verifyOTP);
router.post('/auth/reset-password',resetPassword);
router.post('/auth/resend-otp', resendOTP);
router.post('/logout', isAuthenticated, logoutUser);

// DEBUG: test email sending — remove in production
router.post('/auth/test-email', async (req, res) => {
  const sendEmail = require('../utils/sendEmail');
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ success: false, message: 'email required' });
    await sendEmail(email, 'Relife - Email Test', '123456');
    res.json({ success: true, message: `Test email sent to ${email}` });
  } catch (err) {
    console.error('[test-email] Error:', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
});


// Route for testing OAuth
// router.get('/', (req, res) => {
//     res.send('<a href="/auth/google">Login With Google</a>')
// });

require('../config/passportGoogle');
router.get(
  "/auth/google",
  (req, res, next) => {
    if (req.query.role) {
      req.session.googleRole = req.query.role;
      req.session.save((err) => {
        if (err) {
          console.error("Session save error during google auth:", err);
        }
        next();
      });
    } else {
      next();
    }
  },
  passport.authenticate("google", { scope: ["profile", "email"] })
);

router.get(
  "/auth/google/callback",
  passport.authenticate("google", { session: true }),
  googleSuccess
);



module.exports = router;