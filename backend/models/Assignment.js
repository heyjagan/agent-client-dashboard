const mongoose = require ("mongoose");

const assignmentSchema = new mongoose.Schema(
    {
        agent:{
            type:mongoose.Schema.Types.ObjectId,
            ref:"Agent",
            required:true,
        },
        client:{
            type:mongoose.Schema.Types.ObjectId,
            ref:"Client",
            required:true,
            
        },

        status:{
            type :String,
            enum:["Assigned","Processing","Rejected"],
            default:"Assigned",
        },
    },
    {
        timestamps:true,
    }
);

const Assignment = mongoose.model("Assignment", assignmentSchema);

module.exports = Assignment;
