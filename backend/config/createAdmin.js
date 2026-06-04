const mongoose = require("mongoose");
// const bcrypt = require("bcryptjs");
const User = require("../models/UserModel");

mongoose.connect("mongodb://semester7ucp_db_user:QJnSH0Qy7Ln4ED8C@ac-c2310in-shard-00-00.xsdmzqv.mongodb.net:27017,ac-c2310in-shard-00-01.xsdmzqv.mongodb.net:27017,ac-c2310in-shard-00-02.xsdmzqv.mongodb.net:27017/relife?ssl=true&replicaSet=atlas-10gprg-shard-0&authSource=admin&retryWrites=true&w=majority&appName=Cluster0").then(() => {
  console.log("DB Connected");
});

async function createAdmin() {
  try {
    let admin = await User.findOne({ email: "support@giverelife.me" });
    
    if (admin) {
      admin.password = "admin@123";
      admin.role = "admin";
      admin.isVerified = true;
      admin.isSuperAdmin = true;
      await admin.save();
      console.log("Admin account already existed. Password updated to admin@123 and isSuperAdmin set to true");
    } else {
      admin = await User.create({
        name: "Super Admin",
        email: "support@giverelife.me",
        password: "admin@123",
        role: "admin",
        isVerified: true,
        isSuperAdmin: true,
      });
      console.log("Admin Created:", admin.email);
    }
  } catch (err) {
    console.error("Error creating admin:", err);
  } finally {
    process.exit();
  }
}

createAdmin();