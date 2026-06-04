const User = require("../models/UserModel");
const NGO = require("../models/ngoModel");
const signUpNGO = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      registrationNumber,
      yearEstablished,
      ngoType,
      focusArea,
      website,
      numberOfBeneficiaries,
      organizationDescription,
      contactName,
      contactRole,
      contactPhone,
      contactEmail,
      addressLine1,
      addressLine2,
      city,
      state,
      zipCode,
      country,
      registrationCertificate,
    } = req.body;

    if (
      !name ||
      !email ||
      !password ||
      !registrationNumber ||
      !yearEstablished ||
      !ngoType ||
      !focusArea ||
      !numberOfBeneficiaries ||
      !organizationDescription ||
      !contactName ||
      !contactRole ||
      !contactPhone ||
      !contactEmail ||
      !addressLine1 ||
      !city ||
      !state ||
      !zipCode ||
      !country ||
      !registrationCertificate
    ) {
      return res.status(400).json({
        success: false,
        message: "All required fields must be provided",
      });
    }

    const isStrongPassword = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/.test(password);
    if (!isStrongPassword) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters long, and contain at least one uppercase letter, one lowercase letter, one number, and one special character (@$!%*?&)."
      });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email already exists",
      });
    }

    const user = await User.create({
      name,
      email,
      password,
      role: "ngo",
      isVerified: false,
    });

    const ngoData = {
      user: user._id,
      organizationName: name,
      registrationNumber,
      yearEstablished,
      ngoType,
      focusArea,
      website,
      numberOfBeneficiaries,
      organizationDescription,
      contactName,
      contactRole,
      contactPhone,
      contactEmail,
      addressLine1,
      addressLine2,
      city,
      state,
      zipCode,
      country,
      registrationCertificate,
    };

    const ngo = await NGO.create(ngoData);
    const token = user.getJWTToken();

    res.status(201).json({
      success: true,
      message: "NGO registered successfully",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified,
      },
      ngo,
    });

  } catch (error) {
    console.error("NGO Signup Error:", error);
    if (error.name === "ValidationError") {
      const firstError = Object.values(error.errors || {})[0];
      return res.status(400).json({
        success: false,
        message: firstError?.message || "Validation failed",
      });
    }
    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

module.exports = signUpNGO;