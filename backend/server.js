const express = require("express");
const cors = require("cors");
require("dotenv").config();


const errorHandler = require("./middleware/errorMiddleware");
const connectDB = require("./config/db");

const agentRoutes = require("./routes/agentRoutes");
const clientRoutes = require("./routes/clientRoutes");
const assignmentRoutes = require ("./routes/assignmentRoutes.js");

const app = express();


app.use(cors());
app.use(express.json());



connectDB();

app.use("/api/agents", agentRoutes);
app.use("/api/clients",clientRoutes);
app.use("/api/assignments",assignmentRoutes);

app.get("/",(req,res)=>{
    res.send("Client Agent Backend is running");
});

app.use(errorHandler);

const PORT =process.env.PORT || 5000;

app.listen(PORT,() => {
    console.log(`server is running on port ${PORT}`);
});
