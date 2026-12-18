import { useState, useEffect,useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, Navigate, useLocation } from "react-router-dom";
import { Pencil, Trash2, ArrowLeft, Users } from "lucide-react";
import { validateEmail } from "../utils/validation";



import {
  createAgent,
  editAgent,
  removeAgent,
  updateAssignmentStatus,
  STATUSES,
} from "../Features/agentClient/agentClientSlice";

const fade = "transition duration-500 ease-in-out";

const inputClass = `${fade} w-full rounded-xl border border-violet-200 bg-violet-50 p-3 text-slate-800 outline-none placeholder:text-slate-400 focus:border-violet-500 focus:bg-white focus:ring-2 focus:ring-violet-500/20 dark:border-purple-500/20 dark:bg-[#0f1020] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-purple-400 dark:focus:bg-[#141330] dark:focus:ring-purple-400/20`;

const labelClass = `${fade} mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200`;


const statusColor = {
  "Customer Assigned":
    "border-blue-400 text-blue-700 dark:border-blue-400/60 dark:text-blue-300",
  Processing:
    "border-amber-400 text-amber-700 dark:border-amber-400/60 dark:text-amber-300",
  Rejected:
    "border-red-400 text-red-700 dark:border-red-400/60 dark:text-red-300",
};

function AgentPage() {
  const location = useLocation();
  const dispatch = useDispatch();

  const editFormRef = useRef(null);

  const { agents, clients, assignments,loading,error } = useSelector(
    (state) => state.agentClient
  );

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [expandedClientId, setExpandedClientId] = useState(null);
  const [selectedEmail, setSelectedEmail] = useState(null);

  
  const [pendingStatus, setPendingStatus] = useState(null);

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const totalPages = Math.ceil(agents.length / itemsPerPage);

  const safeCurrentPage = Math.min(currentPage, Math.max(1, totalPages));

  const startIndex = (safeCurrentPage - 1) * itemsPerPage;

  const currentAgents = agents.slice(startIndex, startIndex + itemsPerPage);

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");
  const [emailError, setEmailError] = useState("");

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
  });

    useEffect(()=>{
    if(showForm && editingId !== null){
      editFormRef.current?.scrollIntoView({
        behavior:"smooth",
        block:"start",
      });
    }
  },[showForm,editingId]);

 
  function getAssignedClients(agentId) {
    const assignedClientIds = assignments
      .filter((item) => item.agentId === agentId)
      .map((item) => item.clientId);

    return assignedClientIds
      .map((clientId) => clients.find((client) => client.id === clientId))
      .filter(Boolean);
  }


  function getClientAssignment(agentId, clientId) {
    return assignments.find(
      (item) => item.agentId === agentId && item.clientId === clientId
    );
  }

  
  function requestStatusChange(assignment, client, newStatus) {
    if (!assignment || assignment.status === newStatus) return;

    setPendingStatus({
      assignmentId: assignment.id,
      clientName: client.name,
      oldStatus: assignment.status,
      newStatus,
    });
  }

  async function confirmStatusChange() {
    if (!pendingStatus) return;
    const { assignmentId, newStatus } = pendingStatus;
    setPendingStatus(null);

    try {
      await dispatch(
        updateAssignmentStatus({ id: assignmentId, status: newStatus })
      ).unwrap();
      setMessageType("success");
      setMessage("Customer status updated successfully!");
    } catch (error) {
      setMessageType("error");
      setMessage(error?.message || error || "Status update failed.");
    }
  }


  function cancelStatusChange() {
    setPendingStatus(null);
  }


  function toggleAssignedAgentDetails(clientId) {
    setExpandedClientId((previousId) =>
      previousId === clientId ? null : clientId
    );
  }


  function handleAdd() {
    if (showForm) {
      handleCloseForm();
      return;
    }

    setForm({ name: "", email: "", phone: "" });
    setEditingId(null);
    setMessage("");
    setEmailError("");
    setShowForm(true);
  }


  function handleEdit(agent) {
    setForm({
      name: agent.name || "",
      email: agent.email || "",
      phone: agent.phone || "",
    });

    setEditingId(agent.id);
    setMessage("");
    setEmailError("");
    setShowForm(true);
  }


  function handleNameChange(e) {
    const lettersOnly = e.target.value.replace(/[^a-zA-Z\s]/g, "");

    setForm((previous) => ({
      ...previous,
      name: lettersOnly,
    }));
  }

  function handlePhoneChange(e) {
    const digitsOnly = e.target.value.replace(/\D/g, "").slice(0, 10);

    setForm((previous) => ({
      ...previous,
      phone: digitsOnly,
    }));
  }

  function handleEmailChange(e) {
    const value = e.target.value.toLowerCase();

    setForm((previous) => ({
      ...previous,
      email: value,
    }));

    setEmailError(validateEmail(value));
  }

 
   async function handleSubmit(e) {
    e.preventDefault();
    setMessage("");

    const name = form.name.trim();
    const email = form.email.trim().toLowerCase();
    const phone = form.phone.trim();

    if (!name || !email) {
      setMessageType("error");
      setMessage("Please enter the agent name and email.");
      return;
    }

    const validationError = validateEmail(email);

    if (validationError) {
      setEmailError(validationError);
      setMessageType("error");
      setMessage(validationError);
      return;
    }

    if (email.length > 254) {
      setMessageType("error");
      setMessage("Email must not exceed 254 characters.");
      return;
    }

    if (phone.length !== 10) {
      setMessageType("error");
      setMessage("Please enter a valid 10-digit phone number.");
      return;
    }

    
    const duplicate = agents.some(
      (agent) =>
        agent.id !== editingId &&
        (agent.email || "").trim().toLowerCase() === email
    );

    if (duplicate) {
      setMessageType("error");
      setMessage("An agent with this email already exists!");
      return;
    }

    const agentData = { name, email, phone };

    if (editingId !== null) {
     await dispatch(
        editAgent({
          id: editingId,
          updatedAgent: agentData,
        })
      ).unwrap();

      setMessageType("success");
      setMessage("Agent updated successfully!");
    } else {
      await dispatch(createAgent(agentData)).unwrap();

      setMessageType("success");
      setMessage("Agent added successfully!");
      setCurrentPage(1);
    }

    setForm({ name: "", email: "", phone: "" });
    setEditingId(null);
    setShowForm(false);
    setEmailError("");
  }


  async function handleDelete(id) {
    const assignedClients = getAssignedClients(id);
    const count = assignedClients.length;

    const confirmed = window.confirm(
      count > 0
        ? `This agent has ${count} assigned client(s). Deleting will unassign them. Continue?`
        : "Are you sure you want to delete this agent?"
    );

    if (!confirmed) return;

    const assignedClientIds = assignedClients.map((client) => client.id);

    try{
         
       await dispatch(removeAgent(id)).unwrap();

    setExpandedClientId((previousId) =>
      assignedClientIds.includes(previousId) ? null : previousId
    );

    if (editingId === id) {
      setShowForm(false);
      setEditingId(null);
      setForm({ name: "", email: "", phone: "" });
    }

    setMessageType("success");
    setMessage("Agent deleted successfully!");

  }catch(error){
    setMessageType("error");
    setMessage(error || "Unable to delete agent.Please try again.");
  }
    }
   

  function handleCloseForm() {
    setShowForm(false);
    setEditingId(null);
    setForm({ name: "", email: "", phone: "" });
    setMessage("");
    setEmailError("");
  }

  useEffect(() => {
    if (!message) return;

    const timer = setTimeout(() => {
      setMessage("");
    }, 3000);

    return () => clearTimeout(timer);
  }, [message]);

  
  useEffect(() => {
    if (!selectedEmail && !pendingStatus) return;

    function handleKeyDown(e) {
      if (e.key === "Escape") {
        setSelectedEmail(null);
        setPendingStatus(null);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedEmail, pendingStatus]);

  if (!location.state?.fromDashboard) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="relative px-3 py-5 text-slate-800 dark:text-white sm:px-6 sm:py-8">
      <div className="mx-auto max-w-7xl">
   
        <div className="mb-6">
          <Link
            to="/"
            className={`${fade} inline-flex items-center gap-2 rounded-xl border border-violet-400 bg-white px-4 py-3 text-sm font-semibold text-violet-800 shadow-md hover:bg-violet-50 hover:shadow-lg dark:border-purple-500/30 dark:bg-[#141224] dark:text-purple-300 dark:hover:bg-[#1a1540]`}
          >
            <ArrowLeft size={18} />
            Back to Dashboard
          </Link>
        </div>

   
        <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-3">
              <div
                className={`${fade} rounded-xl bg-violet-100 p-3 text-violet-700 dark:bg-[#1a1540] dark:text-purple-300`}
              >
                <Users size={26} />
              </div>

              <h1
                className={`${fade} text-3xl font-bold text-violet-900 dark:text-white`}
              >
                Agents
              </h1>
            </div>

            <p
              className={`${fade} text-sm text-violet-900/80 dark:text-slate-400`}
            >
              Manage your agent details and assigned clients.
            </p>
          </div>

          <button
            type="button"
            onClick={handleAdd}
            className="rounded-xl bg-gradient-to-r from-violet-600 to-indigo-700 px-6 py-3 font-semibold text-white shadow-md transition hover:-translate-y-0.5 hover:brightness-110 hover:shadow-lg"
          >
            {showForm ? "Cancel" : "+ Add Agent"}
          </button>
        </div>

     
        {message && (
          <div
            role="alert"
            aria-live="polite"
            className={`fixed right-5 top-5 z-50 rounded-xl px-5 py-4 font-semibold text-white shadow-xl ${
              messageType === "error" ? "bg-red-600" : "bg-green-600"
            }`}
          >
            {message}
          </div>
        )}

       
        {showForm && (
          <form
          ref={editFormRef}
            onSubmit={handleSubmit}
            className={`${fade} mb-7 rounded-2xl border border-violet-400 bg-white p-5 shadow-[0_12px_35px_rgba(91,33,182,0.15)] dark:border-purple-500/30 dark:bg-[#0f0d1f] dark:shadow-[0_0_30px_rgba(124,58,237,0.12)] sm:p-7`}
          >
            <h2
              className={`${fade} mb-6 text-xl font-bold text-violet-900 dark:text-white`}
            >
              {editingId !== null ? "Update Agent Details" : "Add New Agent"}
            </h2>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
              <div>
                <label htmlFor="agent-name" className={labelClass}>
                  Agent Name
                </label>

                <input
                  id="agent-name"
                  name="name"
                  type="text"
                  autoComplete="off"
                  value={form.name}
                  onChange={handleNameChange}
                  placeholder="Agent Name"
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label htmlFor="agent-email" className={labelClass}>
                  Email
                </label>

                <input
                  id="agent-email"
                  name="email"
                  type="email"
                  autoComplete="off"
                  value={form.email}
                  onChange={handleEmailChange}
                  placeholder="email"
                  className={inputClass}
                  required
                />

                {emailError && (
                  <p className="mt-1 text-sm text-red-500 dark:text-red-400">
                    {emailError}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="agent-phone" className={labelClass}>
                  Phone
                </label>

                <input
                  id="agent-phone"
                  name="phone"
                  type="tel"
                  autoComplete="off"
                  value={form.phone}
                  onChange={handlePhoneChange}
                  placeholder="10-digit phone number"
                  maxLength={10}
                  inputMode="numeric"
                  pattern="[0-9]{10}"
                  title="Enter exactly 10 digits"
                  className={inputClass}
                  required
                />
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="submit"
                className="rounded-xl bg-gradient-to-r from-violet-600 to-indigo-700 px-6 py-3 font-semibold text-white shadow-md transition hover:brightness-110 hover:shadow-lg"
              >
                {editingId !== null ? "Update Agent" : "Save Agent"}
              </button>

              <button
                type="button"
                onClick={handleCloseForm}
                className={`${fade} rounded-xl border border-slate-200 bg-slate-100 px-6 py-3 font-semibold text-slate-700 hover:bg-slate-200 dark:border-slate-700 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10`}
              >
                Cancel
              </button>
            </div>
          </form>
        )}

       
        <div
          className={`${fade} overflow-hidden rounded-2xl border border-violet-400 bg-white shadow-[0_12px_35px_rgba(91,33,182,0.15)] dark:border-purple-500/30 dark:bg-[#0f0d1f] dark:shadow-[0_0_30px_rgba(124,58,237,0.12)]`}
        >
          {loading && agents.length === 0 ? (
            <p
              className={`${fade} py-8 text-center text-slate-600 dark:text-slate-400`}
            >
                Loading agents...
            </p>
          ) : error && agents.length === 0 ? (
            <p role="alert" className="py-8 text-center text-red-600 dark:text-red-400">
              {error}
            </p>
          ):agents.length === 0 ?(
            <p className={`${fade} py-8 text-center text-slate-600 dark:text-slate-400`}
            >
              No agents found please add an agent.
            </p>
          ):(
            <div className="overflow-x-auto">
              <table className="w-full min-w-[950px] text-left">
                <thead className="bg-gradient-to-r from-violet-700 to-indigo-700 text-white">
                  <tr>
                    <th className="p-4">ID</th>
                    <th className="p-4">Name</th>
                    <th className="p-4">Email</th>
                    <th className="p-4">Phone</th>
                    <th className="p-4">Assigned Clients</th>
                    <th className="p-4">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {currentAgents.map((agent, index) => {
                    const assignedClients = getAssignedClients(agent.id);

                    return (
                      <tr
                        key={agent.id}
                        className={`${fade} border-t border-violet-100 align-top hover:bg-violet-50 dark:border-purple-500/10 dark:hover:bg-white/5`}
                      >
                        <td className="p-4 font-semibold text-slate-500 dark:text-slate-400">
                          {startIndex + index + 1}
                        </td>

                        <td className="p-4 font-semibold text-slate-800 dark:text-white">
                          {agent.name}
                        </td>

                        <td className="p-4 text-slate-600 dark:text-slate-300">
                          <span className="break-all">{agent.email}</span>
                        </td>

                        <td className="p-4 text-slate-600 dark:text-slate-300">
                          {agent.phone}
                        </td>

                       
                        <td className="p-4">
                          {assignedClients.length === 0 ? (
                            <span className="text-sm text-slate-400 dark:text-slate-500">
                              No clients assigned
                            </span>
                          ) : (
                            <div className="space-y-3">
                              {assignedClients.map((client) => {
                                const assignment = getClientAssignment(
                                  agent.id,
                                  client.id
                                );

                                return (
                                  <div
                                    key={client.id}
                                    className="rounded-xl border border-violet-200 bg-violet-50 p-3 dark:border-purple-500/20 dark:bg-white/5"
                                  >
                                    <div className="flex flex-col gap-2">
                                      <button
                                        type="button"
                                        onClick={() =>
                                          toggleAssignedAgentDetails(client.id)
                                        }
                                        className="text-left font-semibold text-indigo-600 hover:text-purple-700 hover:underline dark:text-indigo-300 dark:hover:text-purple-300"
                                      >
                                        {client.name}
                                      </button>

                                      <label
                                        htmlFor={`status-${assignment?.id}`}
                                        className="text-xs font-semibold text-slate-600 dark:text-slate-300"
                                      >
                                        Customer Status
                                      </label>

                                      <select
                                        id={`status-${assignment?.id}`}
                                        value={assignment?.status || STATUSES[0]}
                                        onChange={(e) =>
                                          requestStatusChange(
                                            assignment,
                                            client,
                                            e.target.value
                                          )
                                        }
                                        disabled={!assignment}
                                        className={`w-full rounded-lg border-2 bg-white p-2 text-sm font-semibold outline-none focus:ring-2 focus:ring-violet-500/20 dark:bg-[#141224] ${
                                          statusColor[assignment?.status] ||
                                          statusColor[STATUSES[0]]
                                        }`}
                                      >
                                        {STATUSES.map((status) => (
                                          <option key={status} value={status}>
                                            {status}
                                          </option>
                                        ))}
                                      </select>
                                    </div>

                                   
                                    {expandedClientId === client.id && (
                                      <div className="mt-3 space-y-2 border-t border-violet-200 pt-3 text-sm dark:border-purple-500/20">
                                        <p>
                                          <span className="font-semibold text-slate-700 dark:text-slate-200">
                                            Email:{" "}
                                          </span>

                                          <button
                                            type="button"
                                            onClick={() =>
                                              setSelectedEmail(client.email)
                                            }
                                            className="break-all text-blue-600 hover:text-blue-800 hover:underline dark:text-blue-300 dark:hover:text-blue-200"
                                          >
                                            {client.email || "Not available"}
                                          </button>
                                        </p>

                                        <p className="text-slate-700 dark:text-slate-300">
                                          <span className="font-semibold">
                                            Phone:{" "}
                                          </span>

                                          {client.phone || "Not available"}
                                        </p>
                                      </div>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </td>

                       
                        <td className="whitespace-nowrap p-4">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleEdit(agent)}
                              aria-label={`Edit ${agent.name}`}
                              title="Edit Agent"
                              className="rounded-lg bg-indigo-100 p-2 text-indigo-600 transition hover:bg-indigo-600 hover:text-white dark:bg-indigo-500/15 dark:text-indigo-300 dark:hover:bg-indigo-500 dark:hover:text-white"
                            >
                              <Pencil size={18} />
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDelete(agent.id)}
                              aria-label={`Delete ${agent.name}`}
                              title="Delete Agent"
                              className="rounded-lg bg-rose-100 p-2 text-rose-600 transition hover:bg-rose-600 hover:text-white dark:bg-rose-500/15 dark:text-rose-300 dark:hover:bg-rose-500 dark:hover:text-white"
                            >
                              <Trash2 size={18} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {agents.length > 0 && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Showing {startIndex + 1} to{" "}
              {Math.min(startIndex + itemsPerPage, agents.length)} of{" "}
              {agents.length} agents
            </p>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setCurrentPage(safeCurrentPage - 1)}
                disabled={safeCurrentPage === 1}
                className="rounded-lg border px-4 py-2 disabled:opacity-40"
              >
                Previous
              </button>

              {Array.from({ length: totalPages }, (_, index) => index + 1).map(
                (page) => (
                  <button
                    key={page}
                    type="button"
                    onClick={() => setCurrentPage(page)}
                    aria-current={safeCurrentPage === page ? "page" : undefined}
                    className={`rounded-lg px-4 py-2 ${
                      safeCurrentPage === page
                        ? "bg-violet-600 text-white"
                        : "border bg-white text-violet-700 dark:bg-[#141224] dark:text-purple-300"
                    }`}
                  >
                    {page}
                  </button>
                )
              )}

              <button
                type="button"
                onClick={() => setCurrentPage(safeCurrentPage + 1)}
                disabled={safeCurrentPage === totalPages}
                className="rounded-lg border px-4 py-2 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}

       
        {pendingStatus && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4 backdrop-blur-md"
            onClick={cancelStatusChange}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="status-popup-title"
              className="w-full max-w-md rounded-2xl border border-violet-300 bg-white p-6 shadow-2xl dark:border-purple-500/30 dark:bg-[#141224]"
              onClick={(e) => e.stopPropagation()}
            >
              <h2
                id="status-popup-title"
                className="mb-2 text-xl font-bold text-violet-900 dark:text-white"
              >
                Update Customer Status
              </h2>

              <p className="mb-4 text-sm text-slate-600 dark:text-slate-300">
                Change the status for{" "}
                <span className="font-semibold">
                  {pendingStatus.clientName}
                </span>
                ?
              </p>

              <div className="mb-6 flex flex-wrap items-center gap-2 text-sm font-semibold">
                <span
                  className={`rounded-lg border-2 px-3 py-1 ${
                    statusColor[pendingStatus.oldStatus] || ""
                  }`}
                >
                  {pendingStatus.oldStatus}
                </span>

                <span className="text-slate-500 dark:text-slate-400">to</span>

                <span
                  className={`rounded-lg border-2 px-3 py-1 ${
                    statusColor[pendingStatus.newStatus] || ""
                  }`}
                >
                  {pendingStatus.newStatus}
                </span>
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={confirmStatusChange}
                  className="flex-1 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-700 px-5 py-3 font-semibold text-white transition hover:brightness-110"
                >
                  Confirm
                </button>

                <button
                  type="button"
                  onClick={cancelStatusChange}
                  className={`${fade} flex-1 rounded-xl border border-slate-200 bg-slate-100 px-5 py-3 font-semibold text-slate-700 hover:bg-slate-200 dark:border-slate-700 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10`}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

    
        {selectedEmail && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4 backdrop-blur-md"
            onClick={() => setSelectedEmail(null)}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="client-email-title"
              className="w-full max-w-md rounded-2xl border border-violet-300 bg-white p-6 shadow-2xl dark:border-purple-500/30 dark:bg-[#141224]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-5 flex items-center justify-between">
                <h2
                  id="client-email-title"
                  className="text-xl font-bold text-violet-900 dark:text-white"
                >
                  Client Email
                </h2>

                <button
                  type="button"
                  onClick={() => setSelectedEmail(null)}
                  aria-label="Close email popup"
                  className="rounded-lg px-3 py-1 text-xl text-slate-500 transition hover:bg-red-50 hover:text-red-600 dark:text-slate-400 dark:hover:bg-red-500/10 dark:hover:text-red-300"
                >
                  ✕
                </button>
              </div>

              <div className="break-all rounded-xl border border-violet-200 bg-violet-50 p-4 text-violet-800 dark:border-purple-500/20 dark:bg-white/5 dark:text-purple-200">
                {selectedEmail}
              </div>

              <button
                type="button"
                onClick={() => setSelectedEmail(null)}
                className="mt-5 w-full rounded-xl bg-gradient-to-r from-violet-600 to-indigo-700 px-5 py-3 font-semibold text-white transition hover:brightness-110"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default AgentPage;
