
const express = require("express");

const router = express.Router();

const {
  assignClient,
  getAssignments,
  deleteAssignment,
  updateAssignment,
} = require("../controllers/assignmentController");

router.get("/", getAssignments);
router.post("/", assignClient);
router.delete("/:id", deleteAssignment);
router.put("/:id",updateAssignment);

module.exports = router;
