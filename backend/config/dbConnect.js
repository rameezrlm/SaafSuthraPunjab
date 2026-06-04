const mongoose = require("mongoose");
const path = require("path");

// Load .env explicitly using absolute path relative to this file
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const connectDB = (dbname = "relife") => {
    mongoose.connect(process.env.MONGO_URI )
    .then(() => {
        console.log("DB Connected Successfully!");
    })
    .catch((err) => {
        console.error("DB Connection Failed:", err.message || err);
    });
};

module.exports = connectDB;