const mongoose = require('mongoose');
const Product = require('./models/productModel');
const User = require('./models/UserModel');
const Ngo = require('./models/ngoModel');

require('dotenv').config();

async function check() {
  await mongoose.connect(process.env.MONGO_URI);
  
  const user = await User.findOne({ email: 'alkhidmat@gmail.com' });
  console.log("NGO User:", user?._id, user?.email);
  
  if (user) {
    const ngo = await Ngo.findOne({ user: user._id });
    console.log("NGO doc:", ngo?._id, ngo?.organizationName, ngo?.verificationStatus);
  }

  const donations = await Product.find({ listingType: 'donate' }).sort({ createdAt: -1 }).limit(3);
  for (const d of donations) {
    console.log(`Donation: ${d.title}, designatedNgo: ${d.designatedNgo}, seller: ${d.seller}`);
  }

  mongoose.disconnect();
}

check();






