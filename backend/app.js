const express = require('express');
const session = require("express-session");
const passport = require("passport");
const cors = require('cors');
const app = express();
app.set('trust proxy', 1);
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const connectDB = require('./config/dbConnect')
const userRoutes = require('./routes/userAuth');
const productRoutes = require('./routes/productRoutes');
const wishListRoutes = require('./routes/wishListRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const adminRoutes = require('./routes/adminRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const profileRoutes = require('./routes/profileRoutes');
const chatRoutes = require('./routes/chatRoutes');
const sliderRoutes = require('./routes/sliderRoutes');
const offerRoutes = require('./routes/offerRoutes');
const urgentRequestRoutes = require('./routes/urgentRequestRoutes');
const volunteerOpportunityRoutes = require('./routes/volunteerOpportunityRoutes');
const impactUpdateRoutes = require('./routes/impactUpdateRoutes');
const supportRoutes = require('./routes/supportRoutes');
connectDB();
require('./utils/seedCategories')();
const allowedOrigins = (process.env.CORS_ORIGINS || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

// Dynamic check to prevent CORS issues across development, production, and Vercel environments
const isOriginAllowed = (origin) => {
  if (!origin) return true; // Allow non-browser requests (Postman, mobile apps, etc.)
  
  // If no CORS_ORIGINS are explicitly configured, allow everything (per original behavior)
  if (allowedOrigins.length === 0) return true;
  
  // 1. Exact match in explicitly allowed origins
  if (allowedOrigins.includes(origin)) return true;
  
  // 2. Allow local development environments on any port (including local network IPs for mobile testing)
  if (
    /^https?:\/\/localhost(:\d+)?$/.test(origin) || 
    /^https?:\/\/127\.0\.0\.1(:\d+)?$/.test(origin) ||
    /^https?:\/\/192\.168\.\d+\.\d+(:\d+)?$/.test(origin) ||
    /^https?:\/\/10\.\d+\.\d+\.\d+(:\d+)?$/.test(origin) ||
    /^https?:\/\/172\.(1[6-9]|2\d|3[0-1])\.\d+\.\d+(:\d+)?$/.test(origin)
  ) {
    return true;
  }
  
  // 3. Allow all Vercel preview/production deployments
  if (/\.vercel\.app$/.test(origin)) {
    return true;
  }
  
  // 4. Allow the primary custom domain (and its www subdomain)
  if (/^https?:\/\/(www\.)?giverelife\.me$/.test(origin)) {
    return true;
  }
  
  return false;
};

app.use(
  cors({
    origin(origin, callback) {
      if (isOriginAllowed(origin)) {
        return callback(null, true);
      }
      console.warn(`[CORS Blocked] Request from origin '${origin}' was blocked. Allowed origins are:`, allowedOrigins);
      return callback(null, false);
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use(
  session({
    secret: "googleauthsecret",
    resave: false,
    saveUninitialized: false,
  })
);
//comment added
app.use(passport.initialize());
app.use(passport.session());
app.use("/", sliderRoutes);
app.use("/",userRoutes);
app.use("/product",productRoutes);
app.use("/wishlist",wishListRoutes);
app.use("/reviews",reviewRoutes);
app.use("/notifications",notificationRoutes);
app.use("/admin",adminRoutes);
app.use("/profile",profileRoutes);
app.use("/chat",chatRoutes);
app.use("/offers",offerRoutes);
app.use("/urgent-requests", urgentRequestRoutes);
app.use("/volunteer-opportunities", volunteerOpportunityRoutes);
app.use("/impact-updates", impactUpdateRoutes);
app.use("/support", supportRoutes);

const PORT = process.env.PORT || 3001;
const http = require('http');
const server = http.createServer(app);
const socketHelper = require('./utils/socket');

socketHelper.init(server, allowedOrigins);

server.listen(PORT, () => {
  console.log(PORT, "Port Connected Successfully with WebSockets...");
});