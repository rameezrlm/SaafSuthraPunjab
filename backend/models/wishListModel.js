const mongoose = require("mongoose");

const wishListSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    items: {
      product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product",
        required: true,
      }
    }
  },
  { timestamps: true }
);

wishListSchema.index(
  { user: 1, "items.product": 1 },
  { unique: true }
);
module.exports = mongoose.model("wishList", wishListSchema);