const express = require("express");
const router = express.Router();
const { isAuthenticated } = require("../middlewares/auth");
const { authorizeRoles } = require("../middlewares/authorizeRoles");
const {
  createTicket,
  getAllTickets,
  resolveTicket,
} = require("../controllers/supportController");

router.post("/tickets", isAuthenticated, createTicket);
router.get("/tickets", isAuthenticated, authorizeRoles("admin"), getAllTickets);
router.patch("/tickets/:id/resolve", isAuthenticated, authorizeRoles("admin"), resolveTicket);

module.exports = router;
