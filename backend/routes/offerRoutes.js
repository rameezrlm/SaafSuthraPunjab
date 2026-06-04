const express = require("express");
const router = express.Router();
const { isAuthenticated } = require("../middlewares/auth");
const { createOffer, updateOfferStatus, getMyOffers } = require("../controllers/offerController");

router.get("/my-offers", isAuthenticated, getMyOffers);
router.post("/", isAuthenticated, createOffer);
router.put("/:id/status", isAuthenticated, updateOfferStatus);

module.exports = router;
