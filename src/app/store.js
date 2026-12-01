
import { configureStore } from "@reduxjs/toolkit";
import agentClientReducer from "../Features/agentClient/agentClientSlice";

export const store = configureStore({
    reducer : {
        agentClient: agentClientReducer,
    },
});