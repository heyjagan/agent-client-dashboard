
import { useState, useEffect } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { ArrowLeft, GitBranch, UserPlus } from "lucide-react";

import {  createAssignment,} from "../Features/agentClient/agentClientSlice";

const fade = "transition duration-500 ease-in-out";

const labelClass = `${fade} mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200`;

const selectClass = `${fade} block w-full min-w-0 rounded-xl border border-purple-200 bg-purple-50 px-3 py-3 text-sm text-slate-800 outline-none focus:border-purple-500 focus:bg-white focus:ring-2 focus:ring-purple-500/20 dark:border-purple-400/20 dark:bg-[#0f1020] dark:text-white dark:focus:border-purple-400 dark:focus:bg-[#141330] dark:focus:ring-purple-400/20 dark:[color-scheme:dark]`;

const cellBorder =
  "border border-purple-100  dark:border-purple-500/10";

  const ACTIVE =["Assigned", "Processing"];

function AssignClient() { 
  const location = useLocation();
  const dispatch = useDispatch();

  const { agents, clients, assignments } = useSelector(
    (state) => state.agentClient
  );

  const [agentId, setAgentId] = useState("");
  const [clientId, setClientId] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const itemsPerPage = 5;

  
  function isAgentAssigned(id) {
    return assignments.some(
      (assignment) =>
        String(assignment.agentId) === String(id) &&
        ACTIVE.includes(assignment.status)
    );
  }

  
  function isClientAssigned(id) {
    return assignments.some(
      (assignment) =>
        String(assignment.clientId) === String(id) &&
       ACTIVE.includes(assignment.status)
    );
  }

 
  const totalPages = Math.ceil(assignments.length / itemsPerPage);
  const safeTotalPages = Math.max(1, totalPages);
  const safeCurrentPage = Math.min(currentPage, safeTotalPages);

  const startIndex = (safeCurrentPage - 1) * itemsPerPage;

  const currentAssignments = assignments.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  const startRecord =
    assignments.length === 0 ? 0 : startIndex + 1;

  const endRecord = Math.min(
    startIndex + itemsPerPage,
    assignments.length
  );

  const pageNumbers = Array.from(
    { length: totalPages },
    (_, index) => index + 1
  );


  useEffect(() => {
    if (!message) return;

    const timer = setTimeout(() => {
      setMessage("");
    }, 3000);

    return () => clearTimeout(timer);
  }, [message]);


  async function handleSubmit(e) {
    e.preventDefault();

    setMessage("");

    if (!agentId || !clientId) {
      setMessage("Please select an agent and a client.");
      setMessageType("error");
      return;
    }

    const selectedAgent = agents.find(
      (agent) => String(agent.id) === String(agentId)
    );

    const selectedClient = clients.find(
      (client) => String(client.id) === String(clientId)
    );

    if (!selectedAgent || !selectedClient) {
      setMessage(
        "The selected agent or client was not found. Please select again."
      );
      setMessageType("error");
      return;
    }

    if (isAgentAssigned(agentId)) {
      setMessage(
        "This agent already has a client. Please select another agent."
      );
      setMessageType("error");
      return;
    }

    if (isClientAssigned(clientId)) {
      setMessage(
        "This client is already assigned to an agent."
      );
      setMessageType("error");
      return;
    }

    try {
      setIsSubmitting(true);

      await dispatch(
        createAssignment({ agentId, clientId })
      ).unwrap();

      setMessage("Assigned Agents and Client successfully!");
      setMessageType("success");

      setAgentId("");
      setClientId("");
      setCurrentPage(1);

    } catch (error) {
      console.error("Assignment creation failed:", error);

    setMessageType("error");
    setMessage(
      typeof error === "string"
      ? error 
      : error?.message || "Faild to assign client.please try again."
    );

    } finally {
      setIsSubmitting(false);
    }
  }

  if (!location.state?.fromDashboard) {
    return <Navigate to="/" replace />;
  }

  
  const availableAgents = agents.some(
    (agent) => !isAgentAssigned(agent.id)
  );

  const availableClients = clients.some(
    (client) => !isClientAssigned(client.id)
  );

  const noAvailableOptions =
    agents.length > 0 &&
    clients.length > 0 &&
    (!availableAgents || !availableClients);

  return (
    <div className="relative px-3 py-5 text-slate-800 dark:text-white sm:px-6 sm:py-8">
      <div className="mx-auto max-w-7xl">

        <div className="mb-6">
          <Link
            to="/"
            className={`${fade} inline-flex items-center gap-2 rounded-xl border border-purple-400 bg-white px-4 py-3 text-sm font-semibold text-purple-800 shadow-md hover:bg-purple-50 hover:shadow-lg dark:border-purple-500/30 dark:bg-[#141224] dark:text-purple-300 dark:hover:bg-[#1a1540]`}
          >
            <ArrowLeft size={18} />
            Back to Dashboard
          </Link>
        </div>

        <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-3">
              <div className={`${fade} rounded-xl bg-purple-100 p-3 text-purple-700 dark:bg-[#1a1540] dark:text-purple-300`}>
                <GitBranch size={26} />
              </div>

              <h1 className={`${fade} text-2xl font-bold text-purple-900 dark:text-white sm:text-3xl`}>
                Assign Client
              </h1>
            </div>

            <p className={`${fade} text-sm text-purple-900/80 dark:text-slate-400 sm:text-base`}>
              Connect an available client with an available agent.
            </p>
          </div>
        </div>

        {message && (
          <div
            role="alert"
            aria-live="polite"
            className={`fixed right-5 top-5 z-50 rounded-xl px-5 py-4 font-semibold text-white shadow-xl ${
              messageType === "error"
                ? "bg-red-600"
                : "bg-green-600"
            }`}
          >
            {message}
          </div>
        )}

        <div className={`${fade} mb-8 rounded-2xl border border-purple-400 bg-white p-4 shadow-[0_12px_35px_rgba(126,34,206,0.15)] dark:border-purple-500/30 dark:bg-[#0f0d1f] dark:shadow-[0_0_30px_rgba(168,85,247,0.12)] sm:p-6 lg:p-7`}>
          <div className="mb-6 flex items-center gap-3">
            <div className={`${fade} rounded-xl bg-purple-100 p-3 text-purple-700 dark:bg-[#1a1540] dark:text-purple-300`}>
              <UserPlus size={23} />
            </div>

            <div>
              <h2 className={`${fade} text-lg font-bold text-purple-900 dark:text-white sm:text-xl`}>
                Create Assignment
              </h2>

              <p className={`${fade} text-sm text-slate-600 dark:text-slate-400`}>
                Select an agent and a client below.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

              <div className="w-full min-w-0">
                <label htmlFor="agent" className={labelClass}>
                  Select Agent
                </label>

                <select
                  id="agent"
                  value={agentId}
                  onChange={(e) => {
                    setAgentId(e.target.value);
                    setMessage("");
                  }}
                  className={selectClass}
                  required
                >
                  <option value="">-- Select Agent --</option>

                  {agents.map((agent) => (
                    <option
                      key={agent.id}
                      value={agent.id}
                      disabled={isAgentAssigned(agent.id)}
                    >
                      {agent.name} ({agent.email})
                      {isAgentAssigned(agent.id)
                        ? " - Already Assigned"
                        : ""}
                    </option>
                  ))}
                </select>
              </div>

              <div className="w-full min-w-0">
                <label htmlFor="client" className={labelClass}>
                  Select Client
                </label>

                <select
                  id="client"
                  value={clientId}
                  onChange={(e) => {
                    setClientId(e.target.value);
                    setMessage("");
                  }}
                  className={selectClass}
                  required
                >
                  <option value="">-- Select Client --</option>

                  {clients.map((client) => (
                    <option
                      key={client.id}
                      value={client.id}
                      disabled={isClientAssigned(client.id)}
                    >
                      {client.name} ({client.email})
                      {isClientAssigned(client.id)
                        ? " - Already Assigned"
                        : ""}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <button
                type="submit"
                disabled={
                  isSubmitting ||
                  agents.length === 0 ||
                  clients.length === 0 ||
                  !availableAgents ||
                  !availableClients
                }
                className="w-full rounded-xl bg-gradient-to-r from-purple-500 to-fuchsia-600 px-6 py-3 font-semibold text-white shadow-md transition hover:-translate-y-0.5 hover:brightness-110 hover:shadow-lg disabled:cursor-not-allowed disabled:bg-gray-400 disabled:bg-none disabled:shadow-none disabled:hover:translate-y-0 disabled:hover:brightness-100 dark:disabled:bg-slate-700 sm:w-auto"
              >
                {isSubmitting ? "Assigning..." : "Assign Client"}
              </button>

              {(agents.length === 0 || clients.length === 0) && (
                <p className="text-sm text-amber-700 dark:text-amber-300">
                  Add agents and clients before creating assignments.
                </p>
              )}

              {noAvailableOptions && (
                <p className="text-sm text-amber-700 dark:text-amber-300">
                  No available agent or client options remain.
                </p>
              )}
            </div>
          </form>
        </div>

        <div className={`${fade} overflow-hidden rounded-2xl border border-purple-400 bg-white shadow-[0_12px_35px_rgba(126,34,206,0.15)] dark:border-purple-500/30 dark:bg-[#0f0d1f] dark:shadow-[0_0_30px_rgba(168,85,247,0.12)]`}>
          <div className={`${fade} flex flex-col gap-2 border-b border-purple-100 bg-purple-50 p-4 dark:border-purple-500/10 dark:bg-[#141224] sm:flex-row sm:items-center sm:justify-between sm:p-5`}>
            <div>
              <h2 className={`${fade} text-lg font-bold text-purple-900 dark:text-white sm:text-xl`}>
                Assigned Agents and Clients
              </h2>

              <p className={`${fade} mt-1 text-sm text-slate-600 dark:text-slate-400`}>
                View all your completed assignments.
              </p>
            </div>
          </div>

          {assignments.length === 0 ? (
            <p className={`${fade} px-4 py-10 text-center text-sm text-slate-600 dark:text-slate-400`}>
              No assignments yet. Assign a client to see the list here.
            </p>
          ) : (
            <div className="w-full overflow-x-auto">
              <table className="w-full min-w-[850px] border-collapse text-left">
                <thead className="bg-gradient-to-r from-purple-700 to-fuchsia-700 text-white">
                  <tr>
                    <th className="border border-purple-400/30 p-3 sm:p-4">No</th>
                    <th className="border border-purple-400/30 p-3 sm:p-4">Agent Name</th>
                    <th className="border border-purple-400/30 p-3 sm:p-4">Agent Email</th>
                    <th className="border border-purple-400/30 p-3 sm:p-4">Client Name</th>
                    <th className="border border-purple-400/30 p-3 sm:p-4">Client Email</th>
                    <th className="border border-purple-400/30 p-3 sm:p-4">Status</th>
                  </tr>
                </thead>

                <tbody>
                  {currentAssignments.map((assignment, index) => {
                    const agent = agents.find(
                      (item) =>
                        String(item.id) === String(assignment.agentId)
                    );

                    const client = clients.find(
                      (item) =>
                        String(item.id) === String(assignment.clientId)
                    );

                    if (!agent || !client) return null;

                    return (
                      <tr
                        key={assignment.id}
                        className={`${fade} hover:bg-purple-50 dark:hover:bg-white/5`}
                      >
                        <td className={`${cellBorder} p-3 font-semibold text-slate-500 dark:text-slate-400 sm:p-4`}>
                          {startIndex + index + 1}
                        </td>

                        <td className={`${cellBorder} p-3 font-semibold text-slate-800 dark:text-white sm:p-4`}>
                          {agent.name}
                        </td>

                        <td className={`${cellBorder} break-all p-3 text-slate-600 dark:text-slate-300 sm:p-4`}>
                          {agent.email}
                        </td>

                        <td className={`${cellBorder} p-3 font-semibold text-slate-800 dark:text-white sm:p-4`}>
                          {client.name}
                        </td>

                        <td className={`${cellBorder} break-all p-3 text-slate-600 dark:text-slate-300 sm:p-4`}>
                          {client.email}
                        </td>

                        <td className={`${cellBorder} p-3 sm:p-4`}>
                          <span
                            className={`inline-flex rounded-lg border px-3 py-2 text-sm font-semibold ${
                              (assignment.status || "Assigned") === "Assigned"
                                ? "border-blue-200 bg-blue-50 text-blue-700"
                                : assignment.status === "Processing"
                                  ? "border-amber-200 bg-amber-50 text-amber-700"
                                  : assignment.status === "Rejected"
                                    ? "border-red-200 bg-red-50 text-red-700"
                                    : "border-blue-200 bg-blue-50 text-blue-700"
                            }`}
                          >
                            {assignment.status || "Assigned"}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {assignments.length > 0 && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Showing {startRecord} to {endRecord} of {assignments.length} assignments
            </p>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setCurrentPage(safeCurrentPage - 1)}
                disabled={safeCurrentPage === 1}
                className="rounded-lg border border-purple-200 px-4 py-2 text-purple-700 transition hover:bg-purple-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-purple-400/20 dark:text-purple-300 dark:hover:bg-white/5"
              >
                Previous
              </button>

              {pageNumbers.map((page) => (
                <button
                  key={page}
                  type="button"
                  onClick={() => setCurrentPage(page)}
                  aria-current={safeCurrentPage === page ? "page" : undefined}
                  className={`rounded-lg px-4 py-2 transition ${
                    safeCurrentPage === page
                      ? "bg-purple-600 text-white"
                      : "border border-purple-200 bg-white text-purple-700 hover:bg-purple-50 dark:border-purple-400/20 dark:bg-[#141224] dark:text-purple-300 dark:hover:bg-white/5"
                  }`}
                >
                  {page}
                </button>
              ))}

              <button
                type="button"
                onClick={() => setCurrentPage(safeCurrentPage + 1)}
                disabled={safeCurrentPage === safeTotalPages}
                className="rounded-lg border border-purple-200 px-4 py-2 text-purple-700 transition hover:bg-purple-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-purple-400/20 dark:text-purple-300 dark:hover:bg-white/5"
              >
                Next
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

export default AssignClient;
