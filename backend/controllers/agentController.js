const Agent = require ("../models/Agent");
const Assignment = require("../models/Assignment");

const getAgents = async (req,res,next)=>{
    try{
        const agents = await Agent.find();
        res.status(200).json(agents);
    }catch(error){
        next(error);
    }
};

 const getAgentById = async (req,res,next)=>{
        try{
            const{ id } = req.params;

            const agent = await Agent.findById(id);

            if(!agent){
                return res.status(400).json({message:"Agent not found"});
            }
            res.status(200).json(agent);
        }catch (error) {
            next(error);
        }
    };

const createAgent = async (req,res)=>{
    try{
        const{name,email,phone} = req.body;

        const agent = await Agent.create({name,email,phone});
       res.status(201).json({
        message:"Agent created successfully",
        agent,
       });
    } catch (error){
        res.status(400).json({message:error.message});
    }
};

const updateAgent = async (req,res,next) =>{
    try{
        const {id} = req.params;
        const {name,email,phone} = req.body;

        const agent = await Agent.findByIdAndUpdate(
            id,
            {name,email,phone},
            {new:true,runValidators:true}
        );
        if(!agent){
            return res.status(404).json({message:"Agent not found"});
        }

        res.json({message:"Agent updated successfully",
            agent,
        });
    } catch(error){
        res.status(400).json({message:error.message});
    }
};

const deleteAgent = async (req,res,next) =>{
    try{
        const{id} = req.params;
        const agent = await Agent.findById(id);

        if(!agent){
            return res.status(404).json({
                message:"Agent not found",
            });
        }

        await Assignment.deleteMany({agent:id});

        await Agent.findByIdAndDelete(id);

        res.status(200).json({
            message:"Agent deleted successfully",
            agent,
        });
    }catch(error){
        next(error);
    }
    
};


module.exports = {getAgents,getAgentById, createAgent,updateAgent,deleteAgent };

