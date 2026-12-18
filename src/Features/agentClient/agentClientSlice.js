
import { createSlice, nanoid,createAsyncThunk } from "@reduxjs/toolkit";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export const STATUSES = ["Assigned","Processing","Rejected"];

const API_URL =  `${BASE_URL}/api/agents`;
const CLIENT_API_URL = `${BASE_URL}/api/clients`;
const ASSIGNMENT_API_URL = `${BASE_URL}/api/assignments`;

const normalizeAgent =(agent) => ({
  id:agent._id || agent.id,
  name:agent.name,
  email: agent.email,
  phone:agent.phone,
  
});


const normalizeClient = (client) =>({
  id:client._id || client.id,
  name:client.name,
  email:client.email,
  phone:client.phone,
});

const normalizeAssignment = (assignment) => ({
  id: assignment._id || assignment.id,

  agentId:
    typeof assignment.agent === "object"
      ? assignment.agent?._id?.toString()
      : (assignment.agent || assignment.agentId)?.toString(),

  clientId:
    typeof assignment.client === "object"
      ? assignment.client?._id?.toString()
      : (assignment.client || assignment.clientId)?.toString(),

  status: assignment.status || "Assigned",
});


export const fetchAgents = createAsyncThunk(
  "agentClient/fetchAgents",
  async(__,{rejectWithValue}) =>{
    try{
      const response = await fetch(API_URL);
      const data = await response.json();
      
      if(!response.ok){
        throw new Error (data.message || "Failed to fetch agents");
      }
      return data.map(normalizeAgent);
    }catch(error){
      return rejectWithValue(error.message);
    }
  }
);

export const createAgent = createAsyncThunk(
  "agentClient/createAgent",
  async(agentData,{rejectWithValue})=>{
    try{
      const response = await fetch(API_URL,{
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify(agentData),
      });
      
      const data = await response.json();

      if(!response.ok){
        throw new Error(data.message || "Failed to add agent");
      }

      return normalizeAgent(data.agent || data);
     }catch(error){
      return rejectWithValue(error.message);
     }
  }
);

export const editAgent = createAsyncThunk(
  "agentClient/editAgent",
  async ({ id, updatedAgent }, { rejectWithValue }) => {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedAgent),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update agent");
      }

      return normalizeAgent(data.agent || data);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);


export const updateAssignmentStatus = createAsyncThunk(
  "agentClient/updateAssignmentStatus",
  async ({ id, status }, { rejectWithValue }) => {
    try {
      const response = await fetch(`${ASSIGNMENT_API_URL}/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to update assignment status"
        );
      }

      return normalizeAssignment(data.assignment || data);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);


export const removeAgent = createAsyncThunk(
  "agentClient/removeAgent",
  async (id, { rejectWithValue }) => {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete agent");
      }

      return id;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);


export const fetchClients = createAsyncThunk(
  "agentClient/fetchClients",
  async(_,{rejectWithValue})=>{
    try{
      const response = await fetch(CLIENT_API_URL);
      const data = await response.json();

      if(!response.ok){
        throw new Error(data.message || "Failed to fetch clients");
      }

      const clients = Array.isArray(data) ? data: data.clients || [];

      return clients.map(normalizeClient);
    }catch(error){
      return rejectWithValue(error.message);
    }
  }
);
export const createClient = createAsyncThunk(
  "agentClient/createClient",
  async (clientData, { rejectWithValue }) => {
    try {
      const response = await fetch(CLIENT_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(clientData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to add client");
      }

      return normalizeClient(data.client || data);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const editClient = createAsyncThunk(
  "agentClient/editClient",
  async ({ id, updatedClient }, { rejectWithValue }) => {
    try {
      const response = await fetch(`${CLIENT_API_URL}/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updatedClient),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update client");
      }

      return normalizeClient(data.client || data);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const removeClient = createAsyncThunk(
  "agentClient/removeClient",
  async (id,{rejectWithValue})=>{
    try{
      const response = await fetch(`${CLIENT_API_URL}/${id}`,{
        method: "DELETE"
      });

      const data = await response.json().catch(()=>({}));

      if(!response.ok){
        throw new Error(data.message || "Failed to delete client");
      }

      return id;
    }catch(error){
      return rejectWithValue(error.message);
    }
  }
);


export const fetchAssignments = createAsyncThunk (
  "agentClient/fetchAssignments",
  async(_,{rejectWithValue}) => {
    try{
      const response = await fetch(ASSIGNMENT_API_URL,{
        cache: "no-store",
      });
      const data =await response.json();

      if(!response.ok){
        throw new Error(data.message || "Failed to fetch assignments");
      }
      const assignments = Array.isArray(data) ? data :data.assignments || [];

      return assignments.map(normalizeAssignment);
    }catch(error){
      return rejectWithValue(error.message);
    }
  }
);

export const createAssignment = createAsyncThunk(
  "agentClient/createAssignment",
  async ({ agentId, clientId }, { rejectWithValue }) => {
    try {
      const response = await fetch(ASSIGNMENT_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ agentId, clientId }),
      });

      const data = await response.json();

      if (!response.ok) {
        return rejectWithValue(data.message || "Failed to create assignment");
      }

      return normalizeAssignment(data.assignment || data);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const editAssignment = createAsyncThunk(
  "agentClient/editAssignment",
  async({id,agentId,clientId},{rejectWithValue})=>{
    try{
      const response = await fetch(`${ASSIGNMENT_API_URL}/${id}`,{
        method:"PUT",
        headers : {"Content-Type":"application/json"},
        body:JSON.stringify({agentId,clientId}),
      });

      const data = await response.json();

      if(!response.ok){
        throw new Error(data.message || "Failed to update assignmenyt");
      }

      return normalizeAssignment(data.assignment || data);
    }catch(error){
      return rejectWithValue(error.message);
    }
  }
);

export const removeAssignment =createAsyncThunk(
  "agentClient/removeAssignment",
  async(id,{rejectWithValue})=>{
    try{
      const response = await fetch(`${ASSIGNMENT_API_URL}/${id}`,{
        method:"DELETE",
      });

      const data = await response.json();

      if(!response.ok){
        throw new Error(data.message || "Failed to delete assignment");
      }

      return id;
    }catch(error){
      return rejectWithValue(error.message);
    }
  }
);

const initialState = {
  agents: [],
  clients: [],
  assignments: [],
  loading:false,
  error:null,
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

  extraReducers:(builder)=>{
    builder 
     .addCase(fetchAgents.pending,(state)=>{
      state.loading = true;
      state.error = null;
     })
     .addCase(fetchAgents.fulfilled,(state,action)=>{
      state.loading = false;
      state.agents = action.payload;
      state.error = null;

     })
     .addCase(fetchAgents.rejected,(state,action)=>{
      state.loading =false;
      state.error = action.payload || action.error.message;
     })



     .addCase(createAgent.pending,(state)=>{
       state.loading = true;
       state.error = null;
     })
     .addCase(createAgent.fulfilled,(state,action)=>{
        state.loading = false;
        state.agents.push(action.payload);
     })
     .addCase(createAgent.rejected,(state,action)=>{
        state.loading = false;
        state.error = action.payload || action.error.message || "Failed to add agent";
     })

     .addCase(editAgent.pending,(state)=>{
        state.loading = true;
        state.error = null;
     })
     .addCase(editAgent.fulfilled,(state,action)=>{
        state.loading = false;

        const index = state.agents.findIndex(
          (agent) => agent.id === action.payload.id
        );

        if(index !== -1){
          state.agents[index] = action.payload;
        }
     })
     .addCase(editAgent.rejected,(state,action)=>{
      state.loading = false;
      state.error = action.payload || action.error.message;
     })

     .addCase(removeAgent.pending,(state)=>{
      state.loading = true;
      state.error = null;
     })
     .addCase(removeAgent.fulfilled,(state,action)=>{
      state.loading = false;
      const id = action.payload;

      state.agents = state.agents.filter(
        (agent)=>agent.id !==id
      );

      state.assignments =state.assignments.filter(
        (item)=> item.agentId !== id
      );
     })

        .addCase(removeAgent.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error.message;
      })
  

  .addCase(fetchClients.pending,(state)=>{
    state.loading = true;
    state.error = null;
  })
  .addCase(fetchClients.fulfilled,(state,action)=>{
    state.loading = false;
    state.clients = action.payload;
    state.error = null;
  })
    .addCase(fetchClients.rejected,(state,action)=>{
      state.loading = false;
      state.error = action.payload || action.error.message;
    })

    .addCase(createClient.pending,(state)=>{
      state.loading = true;
      state.error = null;
    })
    .addCase(createClient.fulfilled,(state,action)=>{
      state.loading = false;
      state.clients.push(action.payload);
    })
    .addCase(createClient.rejected,(state,action)=>{
      state.loading = false;
      state.error = action.payload || action.error.message;
    })

    .addCase(editClient.pending,(state)=>{
      state.loading = true;
      state.error =  null;
    })
    .addCase(editClient.fulfilled,(state,action)=>{
      state.loading = false;

      const index = state.clients.findIndex(
        (client)=>client.id === action.payload.id
      );

      if(index !== -1){
        state.clients[index] = action.payload;
      }
    })
    .addCase(editClient.rejected,(state,action)=>{
      state.loading = false;
      state.error = action.payload || action.error.message;
    })

    .addCase(removeClient.pending,(state)=>{
      state.loading = true;
      state.error = null;
    })
     .addCase(removeClient.fulfilled,(state,action)=>{
      state.loading = false;
      const id = action.payload;

      state.clients = state.clients.filter(
        (client) => client.id !==id
      );

      state.assignments = state.assignments.filter(
        (item) => item.clientId !== id
      );
     })

     .addCase(removeClient.rejected,(state,action)=>{
      state.loading = false;
      state.error = action.payload || action.error.message;
     })

      .addCase(fetchAssignments.pending, (state) => {
      state.loading = true;
      state.error = null;
    })
      .addCase(fetchAssignments.fulfilled, (state, action) => {
       state.loading = false;
       state.assignments = action.payload;
       state.error = null;
    })
     .addCase(fetchAssignments.rejected, (state, action) => {
     state.loading = false;
     state.error = action.payload || action.error.message;
    })

     .addCase(createAssignment.pending,(state)=>{
      state.loading = true;
      state.error = null;
   })
   .addCase(createAssignment.fulfilled,(state,action)=>{
      state.loading = false;
      state.assignments.push(action.payload);
   })
   .addCase(createAssignment.rejected,(state,action)=>{
      state.loading = false;
      state.error = action.payload || action.error.message;
   })
   
   .addCase(editAssignment.pending,(state)=>{
     state.loading = true;
     state.error = null;
   })

   .addCase(editAssignment.fulfilled,(state,action)=>{
     state.loading = false;
      
     const index = state.assignments.findIndex(
      (assignment)=> assignment.id === action.payload.id
     );

     if(index !== -1){
       state.assignments[index] = action.payload;
     }
   })
    
   .addCase(editAssignment.rejected,(state,action)=>{
     state.loading = false;
     state.error = action.payload || action.error.message;
   })

   .addCase(removeAssignment.pending,(state)=>{
    state.loading = true;
    state.error = null;
   })

   .addCase(removeAssignment.fulfilled,(state,action)=>{
    state.loading= false;

    state.assignments = state.assignments.filter(
      (assignment)=> assignment.id !== action.payload
    );
   })
    
 .addCase(removeAssignment.rejected, (state, action) => {
  state.loading = false;
  state.error = action.payload || action.error.message;
})

.addCase(updateAssignmentStatus.pending, (state) => {
  state.loading = true;
  state.error = null;
})

.addCase(updateAssignmentStatus.fulfilled, (state, action) => {
  state.loading = false;

  const index = state.assignments.findIndex(
    (item) => item.id === action.payload.id
  );

  if (index !== -1) {
    state.assignments[index] = action.payload;
  }
})

.addCase(updateAssignmentStatus.rejected, (state, action) => {
  state.loading = false;
  state.error = action.payload || action.error.message;
});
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
  setDefaultAssignmentStatus,

} = agentClientSlice.actions;


export default agentClientSlice.reducer;
