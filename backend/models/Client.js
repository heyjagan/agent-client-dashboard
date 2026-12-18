const mongoose = require("mongoose");

const clientSchema = new mongoose.Schema(
 
     {
        name:{
            type: String,
            required : true,
            trim: true,
            minlength:3,

        },

        email:{
            type:String,
            required: true,
            unique: true,
            trim: true,
             lowerCase:true,
            match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        },

        phone:{
            type : String,
            required : true,
            match:/^[0-9]{10}$/,
        },
    },
    {
        timestamps: true,
    }
);


const Client = mongoose.model("Client",clientSchema);

module.exports = Client;

