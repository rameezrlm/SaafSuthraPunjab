const mongoose = require("mongoose");

const sliderSchema = new mongoose.Schema(
  {
    title: {
      type: String,
    },
    subtitle: {
      type: String,
    },
    image: {
      public_id: {
        type: String,
        required: true,
      },
      url: {
        type: String,
        required: true,
      },
    },
    active: {
      type: Boolean,
      default: true,
    },
    type: {
      type: String,
      enum: ["home", "banner"],
      default: "home",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Slider", sliderSchema);
