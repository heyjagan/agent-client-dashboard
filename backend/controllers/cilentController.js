const Client = require ("../models/Client");
const Assignment = require("../models/Assignment"); 

const getClients = async (req,res,next)=>{
    try{
        const clients = await Client.find();
        res.status(200).json(clients);
    }catch(error){
        next(error);
    }
};

const createClient = async (req,res,next)=>{
    try{
        const{name,email,phone} = req.body;

        const client = await Client.create({name,email,phone});
       res.status(201).json({
        message:"Client created successfully",
        client,
       });
    } catch (error){
        next(error);
    }
};

const updateClient = async (req,res,next) =>{
    try{
        const {id} = req.params;
        const {name,email,phone} = req.body;

        const client = await Client.findByIdAndUpdate(
            id,
            {name,email,phone},
            {new:true,runValidators:true}
        );
        if(!client){
            return res.status(404).json({message:"Client not found"});
        }

        res.json({message:"Client updated successfully",
            client,
        });
    } catch(error){
       next(error);
    }
};

const deleteClient = async (req,res,next) =>{
    try{
        const{id} = req.params;
        const client = await Client.findById(id);

        if(!client){
            return res.status(404).json({
                message:"Client not found",
            });
        }

        await Assignment.deleteMany({client:id});

        await Client.findByIdAndDelete(id);

        res.status(200).json({
            message:"Client and releated assignments deleted successfully",
            client,
        });
    }catch(error){
       next(error);
    }
};
module.exports = {getClients,createClient,updateClient,deleteClient};


