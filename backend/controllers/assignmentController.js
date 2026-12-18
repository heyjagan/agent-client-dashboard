
const Assignment = require("../models/Assignment");
const Agent = require("../models/Agent");
const Client = require("../models/Client");


const assignClient = async (req, res, next) => {
  try {
    const { agentId, clientId } = req.body;

    const agent = await Agent.findById(agentId);
    if (!agent) {
      return res.status(404).json({ message: "Agent not found" });
    }

    const client = await Client.findById(clientId);
    if (!client) {
      return res.status(404).json({ message: "Client not found" });
    }


    const existingAgentAssignment = await Assignment.findOne({
      agent: agentId,
      status: { $in: ["Assigned", "Processing"] },
    });

    if (existingAgentAssignment) {
      return res.status(400).json({
        message: "This agent is already assigned to another  client",
      });
    }

    const existingClientAssignment = await Assignment.findOne({
      client: clientId,
      status: { $in: ["Assigned", "Processing"] },
    });

    if (existingClientAssignment) {
      return res.status(400).json({
        message: "This client is already assigned to an agent",
      });
    }

    const assignment = await Assignment.create({
      agent: agentId,
      client: clientId,
      status: "Assigned",
    });

    res.status(201).json({
      message: "Client assigned successfully",
      assignment,
    });
  } catch (error) {
    next(error);
  }
};


const getAssignments = async (req, res, next) => {
  try {
    const assignments = await Assignment.find()
      .populate("agent")
      .populate("client");

    res.status(200).json(assignments);
  } catch (error) {
    next(error);
  }
};


const deleteAssignment = async (req, res, next) => {
  try {
    const { id } = req.params;

    const assignment = await Assignment.findByIdAndDelete(id);

    if (!assignment) {
      return res.status(404).json({
        message: "Assignment not found",
      });
    }

    res.status(200).json({
      message: "Assignment deleted successfully",
      assignment,
    });
  } catch (error) {
    next(error);
  }
};


const updateAssignment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { agentId, clientId, status } = req.body;

    const assignment = await Assignment.findById(id);

    if (!assignment) {
      return res.status(404).json({
        message: "Assignment not found",
      });
    }
      const allowedStatuses = ["Assigned", "Processing", "Rejected"];

     if(status !== undefined && !allowedStatuses.includes(status)){
      return res.status(400).json({
        message:"Invalid assignment status",
      });
    }

    const targetAgentId = agentId || assignment.agent;
    const targetClientId = clientId || assignment.client;
    const targetStatus = status || assignment.status;
   
    const agent = await Agent.findById(targetAgentId);

    if(!agent){
      return res.status(404).json({
        message : "Agent not found",
      });
    }

    const client = await Client.findById(targetClientId);

    if(!client){
      return res.status(404).json({
        message:"Client not found",
      });
    }

    if(["Assigned","Processing"].includes(targetStatus)){
      const existingAgentAssignment = await Assignment.findOne({
        agent: targetAgentId,
        status:{ $in:["Assigned","Processing"]},
        _id: { $ne: id},
      });

      if(existingAgentAssignment){
        return res.status(400).json({
          message:"This agent is already assigned to another client.",
        });
      }

      const existingClientAssignment = await Assignment.findOne({
        client : targetClientId,
        status: { $in:["Assigned","Processing"]},
        _id:{ $ne: id},
      });

      if(existingClientAssignment){
        return res.status(400).json({
          message: "This client is already assigned to another agent.",
        });
      }
    }
  
  
assignment.agent = targetAgentId;
assignment.client = targetClientId;
assignment.status = targetStatus;

await assignment.save();

res.status(200).json({
  message:"Assignment updated successfully",
  assignment,
});

  }catch (error){
    next(error);
  }
};
module.exports = {
  assignClient,
  getAssignments,
  deleteAssignment,
  updateAssignment,
};
