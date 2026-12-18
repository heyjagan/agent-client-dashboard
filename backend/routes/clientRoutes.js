
const express = require("express");

const router = express.Router();

const {
  getClients,
  createClient,
  updateClient,
  deleteClient,
} = require("../controllers/cilentController");


router.get("/", getClients);

router.post("/", createClient);

router.put("/:id",updateClient);

router.delete ("/:id",deleteClient);

module.exports = router;
