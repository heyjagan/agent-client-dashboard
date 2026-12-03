
import { createSlice, nanoid } from "@reduxjs/toolkit";

export const STATUSES = ["Assigned","Processing","Rejected"];


const initialState = {
  agents: [],
  clients: [],
  assignments: [],
};

const agentClientSlice = createSlice({
  name: "agentClient",
  initialState,

  reducers: {
   
    addAgent: {
      reducer(state, action) {
        state.agents.push(action.payload);
      },
      prepare(agent) {
        return {
          payload: {
            ...agent,
            id: nanoid(),
          },
        };
      },
    },

  
    updateAgent(state, action) {
      const { id, updatedAgent } = action.payload;

      const agent = state.agents.find(
        (item) => item.id === id
      );

      if (agent) {
        Object.assign(agent, updatedAgent);
      }
    },

    
    deleteAgent(state, action) {
      const id = action.payload;

      state.agents = state.agents.filter(
        (agent) => agent.id !== id
      );

      state.assignments = state.assignments.filter(
        (item) => item.agentId !== id
      );
    },

    addClient: {
      reducer(state, action) {
        state.clients.push(action.payload);
      },
      prepare(client) {
        return {
          payload: {
            ...client,
            id: nanoid(),
          },
        };
      },
    },

    updateClient(state, action) {
      const { id, updatedClient } = action.payload;

      const client = state.clients.find(
        (item) => item.id === id
      );

      if (client) {
        Object.assign(client, updatedClient);
      }
    },

    
    deleteClient(state, action) {
      const id = action.payload;

      state.clients = state.clients.filter(
        (client) => client.id !== id
      );

      state.assignments = state.assignments.filter(
        (item) => item.clientId !== id
      );
    },

    setDefaultAssignmentStatus(state){
      state.assignments.forEach((assignment)=>{
        if(!assignment.status){
          assignment.status = "Assigned";
        }
      });
    },

    assignClient(state, action) {
      const { agentId, clientId } = action.payload;

      const agentExists = state.agents.some(
        (agent) => agent.id === agentId
      );

      const clientExists = state.clients.some(
        (client) => client.id === clientId
      );

      const agentAlreadyAssigned = state.assignments.some(
        (item) => item.agentId === agentId
      );

      const clientAlreadyAssigned = state.assignments.some(
        (item) => item.clientId === clientId
      );

      if (
        !agentExists ||
        !clientExists ||
        agentAlreadyAssigned ||
        clientAlreadyAssigned
      ) {
        return;
      }

      state.assignments.push({
        id: nanoid(),
        agentId,
        clientId,
        status: "Assigned",
      });
    },

    updateAssignmentStatus(state,action){
      const{id,status} =action.payload;

      const assignment = state.assignments.find(
        (item) => item.id === id
      );

      if(assignment){
        assignment.status = status;
      }
    },

  },
});


export const {
  addAgent,
  updateAgent,
  deleteAgent,
  addClient,
  updateClient,
  deleteClient,
  assignClient,
  updateAssignmentStatus,
  setDefaultAssignmentStatus,

} = agentClientSlice.actions;


export default agentClientSlice.reducer;
