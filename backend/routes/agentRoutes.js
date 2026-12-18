
const express = require("express");

const router = express.Router();

const {
  getAgents,
  createAgent,
  updateAgent,
  deleteAgent,
  getAgentById,
} = require("../controllers/agentController");


router.get("/", getAgents);

router.get("/:id",getAgentById);

router.post("/", createAgent);

router.put("/:id",updateAgent);

router.delete("/:id",deleteAgent);

module.exports = router;
