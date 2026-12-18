
import { useState, useEffect,useRef} from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, Navigate, useLocation } from "react-router-dom";
import { Pencil, Trash2, UserRound, ArrowLeft } from "lucide-react";
import { validateEmail } from "../utils/validation";

import {
  createClient,
  editClient,
  removeClient,
} from "../Features/agentClient/agentClientSlice";

const fade = "transition duration-500 ease-in-out";

const inputClass = `${fade} w-full rounded-xl border border-indigo-200 bg-indigo-50 p-3 text-slate-800 outline-none placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 dark:border-indigo-400/20 dark:bg-[#0f1020] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-indigo-400 dark:focus:bg-[#141330] dark:focus:ring-indigo-400/20`;

const labelClass = `${fade} mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200`;

function ClientPage() {
  const location = useLocation();
  const dispatch = useDispatch();
  const editFormRef = useRef(null);

  const { clients, agents, assignments } = useSelector(
    (state) => state.agentClient
  );

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [expandedClientId, setExpandedClientId] = useState(null);
  const [selectedEmail, setSelectedEmail] = useState(null);

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");
  const [emailError, setEmailError] = useState("");

 
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

const totalPages = Math.ceil(clients.length / itemsPerPage);

const safeTotalPages = Math.max(1, totalPages);

const safeCurrentPage = Math.min(currentPage, safeTotalPages);

const startIndex = (safeCurrentPage - 1) * itemsPerPage;

const currentClients = clients.slice(
  startIndex,
  startIndex + itemsPerPage
);

  const startRecord = clients.length === 0 ? 0 : startIndex + 1;

  const endRecord = Math.min(
    startIndex + itemsPerPage,
    clients.length
  );

  const pageNumbers = Array.from(
    { length: totalPages },
    (_, index) => index + 1
  );
  

  const inputInitialForm = {
    name: "",
    email: "",
    phone: "",
  };

  const [form, setForm] = useState(inputInitialForm);

  useEffect(()=>{
    if(showForm && editingId !== null){
      editFormRef.current?.scrollIntoView({
        behavior:"smooth",
        block:"start",
      });
    }
  },[showForm,editingId]);

  function getAssignedAgent(clientId) {
    const assignment = assignments.find(
      (item) => item.clientId === clientId
    );

    if (!assignment) return null;

    return (
      agents.find(
        (agent) => agent.id === assignment.agentId
      ) || null
    );
  }

  function toggleAssignedAgent(clientId) {
    setExpandedClientId((previousId) =>
      previousId === clientId ? null : clientId
    );
  }

  function handleChange(e) {
    const lettersOnly = e.target.value.replace(
      /[^a-zA-Z\s]/g,
      ""
    );

    setForm((previous) => ({
      ...previous,
      name: lettersOnly,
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

  function handlePhoneChange(e) {
    const digitsOnly = e.target.value
      .replace(/\D/g, "")
      .slice(0, 10);

    setForm((previous) => ({
      ...previous,
      phone: digitsOnly,
    }));
  }

  function resetForm() {
    setForm({
      name: "",
      email: "",
      phone: "",
    });

    setEditingId(null);
    setShowForm(false);
    setEmailError("");
    setMessage("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage("");

    const name = form.name.trim();
    const email = form.email.trim().toLowerCase();
    const phone = form.phone.trim();

    if (!name || !email) {
      setMessageType("error");
      setMessage("Please enter the client name and email.");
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

    const duplicate = clients.some((client) => {
      if (client.id === editingId) return false;

      return (
        (client.name || "").trim().toLowerCase() ===
          name.toLowerCase() &&
        (client.email || "").trim().toLowerCase() === email &&
        (client.phone || "").trim() === phone
      );
    });

    if (duplicate) {
      setMessageType("error");
      setMessage("This client already exists!");
      return;
    }

    const clientData = {
      name,
      email,
      phone,
    };
    try{
       if (editingId !== null) {
      await dispatch(
        editClient({
          id: editingId,
          updatedClient: clientData,
        })
      ).unwrap();

      setMessageType("success");
      setMessage("Client updated successfully!");
    } else {
     await dispatch(createClient(clientData)).unwrap();

      setMessageType("success");
      setMessage("Client added successfully!");
      setCurrentPage(1);
    }

    setForm({
      name: "",
      email: "",
      phone: "",
    });

    setEditingId(null);
    setShowForm(false);
    setEmailError("");
   } catch (error){
    setMessageType("error");
    setMessage(
      typeof error === "string"?error :"Unable to save client.please try again."
    );
    }
  }

  function handleEdit(client) {
    setForm({
      name: client.name || "",
      email: client.email || "",
      phone: client.phone || "",
    });

    setEditingId(client.id);
    setShowForm(true);
    setMessage("");
    setEmailError("");
  }

  function handleAddClick() {
    if (showForm) {
      resetForm();
    } else {
      setForm({
        name: "",
        email: "",
        phone: "",
      });

      setEditingId(null);
      setMessage("");
      setEmailError("");
      setShowForm(true);
    }
  }

  useEffect(() => {
    if (!message) return;

    const timer = setTimeout(() => {
      setMessage("");
    }, 10000);

    return () => clearTimeout(timer);
  }, [message]);

  async function handleDelete(clientId) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this client?"
    );

    if (!confirmed) return;

    try{
         await dispatch(removeClient(clientId)).unwrap();

    if (editingId === clientId) {
      resetForm();
    }

    if (expandedClientId === clientId) {
      setExpandedClientId(null);
    }

    setMessageType("success");
    setMessage("Client deleted successfully!");
    } catch (error){
      setMessageType("error");
      setMessage(
        typeof error === "string" ? error : "Unable to delete client.Please try again."
      );
    }

  }

  if (!location.state?.fromDashboard) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="relative px-3 py-5 text-slate-800 dark:text-white sm:px-6 sm:py-8">
      <div className="mx-auto max-w-7xl">

        
        <div className="mb-6">
          <Link
            to="/"
            className={`${fade} inline-flex items-center gap-2 rounded-xl border border-indigo-400 bg-white px-4 py-3 text-sm font-semibold text-indigo-800 shadow-md hover:bg-indigo-50 hover:shadow-lg dark:border-indigo-400/30 dark:bg-[#141224] dark:text-indigo-300 dark:hover:bg-[#1a1540]`}
          >
            <ArrowLeft size={18} />
            Back to Dashboard
          </Link>
        </div>

      
        <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-3">
              <div
                className={`${fade} rounded-xl bg-indigo-100 p-3 text-indigo-700 dark:bg-[#1a1540] dark:text-indigo-300`}
              >
                <UserRound size={26} />
              </div>

              <h1
                className={`${fade} text-3xl font-bold text-indigo-900 dark:text-white`}
              >
                Clients
              </h1>
            </div>

            <p
              className={`${fade} text-sm text-indigo-900/80 dark:text-slate-400`}
            >
              Manage your client details and assigned agents.
            </p>
          </div>

          <button
            type="button"
            onClick={handleAddClick}
            className="rounded-xl bg-gradient-to-r from-indigo-500 to-blue-600 px-6 py-3 font-semibold text-white shadow-md transition hover:-translate-y-0.5 hover:brightness-110 hover:shadow-lg"
          >
            {showForm ? "Cancel" : "+ Add Client"}
          </button>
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

        
        {showForm && (
          <form
            ref={editFormRef}
            onSubmit={handleSubmit}
            className={`${fade} mb-7 rounded-2xl border border-indigo-400 bg-white p-5 shadow-[0_12px_35px_rgba(67,56,202,0.15)] dark:border-indigo-400/30 dark:bg-[#0f0d1f] dark:shadow-[0_0_30px_rgba(99,102,241,0.12)] sm:p-7`}
          >
            <h2
              className={`${fade} mb-6 text-xl font-bold text-indigo-900 dark:text-white`}
            >
              {editingId !== null
                ? "Update Client Details"
                : "Add New Client"}
            </h2>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">

              
              <div>
                <label htmlFor="client-name" className={labelClass}>
                  Client Name
                </label>

                <input
                  id="client-name"
                  className={inputClass}
                  type="text"
                  name="name"
                  autoComplete="off"
                  placeholder="Client Name"
                  value={form.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div>
                <label htmlFor="client-email" className={labelClass}>
                  Email
                </label>

                <input
                  id="client-email"
                  className={inputClass}
                  type="email"
                  name="email"
                  autoComplete="off"
                  placeholder="example@gmail.com"
                  value={form.email}
                  onChange={handleEmailChange}
                  required
                />

                {emailError && (
                  <p className="mt-1 text-sm text-red-500 dark:text-red-400">
                    {emailError}
                  </p>
                )}
              </div>

             
              <div>
                <label htmlFor="client-phone" className={labelClass}>
                  Phone
                </label>

                <input
                  id="client-phone"
                  className={inputClass}
                  type="tel"
                  name="phone"
                  autoComplete="off"
                  placeholder="10-digit phone number"
                  value={form.phone}
                  onChange={handlePhoneChange}
                  maxLength={10}
                  inputMode="numeric"
                  pattern="[0-9]{10}"
                  title="Enter exactly 10 digits"
                  required
                />
              </div>
            </div>

            
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="submit"
                className="rounded-xl bg-gradient-to-r from-indigo-500 to-blue-600 px-6 py-3 font-semibold text-white shadow-md transition hover:brightness-110 hover:shadow-lg"
              >
                {editingId !== null ? "Update Client" : "Save Client"}
              </button>

              <button
                type="button"
                onClick={resetForm}
                className={`${fade} rounded-xl border border-slate-200 bg-slate-100 px-6 py-3 font-semibold text-slate-700 hover:bg-slate-200 dark:border-slate-700 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10`}
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        <div
          className={`${fade} overflow-hidden rounded-2xl border border-indigo-400 bg-white shadow-[0_12px_35px_rgba(67,56,202,0.15)] dark:border-indigo-400/30 dark:bg-[#0f0d1f] dark:shadow-[0_0_30px_rgba(99,102,241,0.12)]`}
        >
          {clients.length === 0 ? (
            <p
              className={`${fade} py-8 text-center text-slate-600 dark:text-slate-400`}
            >
              No clients found. Please add a client.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-gradient-to-r from-indigo-700 to-blue-700 text-white">
                  <tr>
                    <th className="p-4">ID</th>
                    <th className="p-4">Name</th>
                    <th className="p-4">Email</th>
                    <th className="p-4">Phone</th>
                    <th className="p-4">Assigned Agent</th>
                    <th className="p-4">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {currentClients.map((client, index) => {
                    const assignedAgent = getAssignedAgent(client.id);

                    const isExpanded = expandedClientId === client.id;

                    return (
                      <tr
                        key={client.id}
                        className={`${fade} border-t border-indigo-100 align-top hover:bg-indigo-50 dark:border-indigo-400/10 dark:hover:bg-white/5`}
                      >
                        <td
                          className={`${fade} p-4 font-semibold text-slate-500 dark:text-slate-400`}
                        >
                          {startIndex + index + 1}
                        </td>

                        <td
                          className={`${fade} p-4 font-semibold text-slate-800 dark:text-white`}
                        >
                          {client.name}
                        </td>

                        <td
                          className={`${fade} p-4 text-slate-600 dark:text-slate-300`}
                        >
                          <span className="break-all">{client.email}</span>
                        </td>

                        <td
                          className={`${fade} p-4 text-slate-600 dark:text-slate-300`}
                        >
                          {client.phone}
                        </td>

                        <td className="p-4">
                          {assignedAgent ? (
                            <div>
                              <button
                                type="button"
                                onClick={() =>
                                  toggleAssignedAgent(client.id)
                                }
                                aria-expanded={isExpanded}
                                className={`${fade} font-semibold text-indigo-600 hover:text-blue-700 hover:underline dark:text-indigo-300 dark:hover:text-blue-300`}
                              >
                                {assignedAgent.name}
                              </button>

                              {isExpanded && (
                                <div
                                  className={`${fade} mt-3 space-y-2 rounded-xl border border-indigo-200 bg-indigo-50 p-3 text-sm dark:border-indigo-400/20 dark:bg-white/5`}
                                >
                                  <p>
                                    <span
                                      className={`${fade} font-semibold text-slate-700 dark:text-slate-200`}
                                    >
                                      Email:{" "}
                                    </span>

                                    <button
                                      type="button"
                                      onClick={() =>
                                        setSelectedEmail(assignedAgent.email)
                                      }
                                      className={`${fade} break-all text-blue-600 underline hover:text-blue-800 dark:text-blue-300 dark:hover:text-blue-200`}
                                    >
                                      {assignedAgent.email}
                                    </button>
                                  </p>

                                  <p
                                    className={`${fade} text-slate-700 dark:text-slate-300`}
                                  >
                                    <span className="font-semibold">
                                      Phone:{" "}
                                    </span>

                                    {assignedAgent.phone || "Not available"}
                                  </p>
                                </div>
                              )}
                            </div>
                          ) : (
                            <span
                              className={`${fade} rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-500 dark:bg-white/10 dark:text-slate-400`}
                            >
                              Not assigned
                            </span>
                          )}
                        </td>

                        <td className="whitespace-nowrap p-4">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleEdit(client)}
                              className={`${fade} rounded-lg bg-indigo-100 p-2 text-indigo-600 hover:bg-indigo-600 hover:text-white dark:bg-indigo-500/15 dark:text-indigo-300 dark:hover:bg-indigo-500 dark:hover:text-white`}
                              title="Edit Client"
                              aria-label="Edit Client"
                            >
                              <Pencil size={18} />
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDelete(client.id)}
                              className={`${fade} rounded-lg bg-rose-100 p-2 text-rose-600 hover:bg-rose-600 hover:text-white dark:bg-rose-500/15 dark:text-rose-300 dark:hover:bg-rose-500 dark:hover:text-white`}
                              title="Delete Client"
                              aria-label="Delete Client"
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

        
        {clients.length > 0 && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4">

            <p className="text-sm text-slate-600 dark:text-slate-400">
              Showing {startRecord} to {endRecord} of {clients.length} clients
            </p>

            <div className="flex flex-wrap items-center gap-2">

           
              <button
                type="button"
                onClick={() => setCurrentPage((page) => page - 1)}
                disabled={currentPage === 1}
                className="rounded-lg border border-indigo-200 px-4 py-2 text-indigo-700 transition hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-indigo-400/20 dark:text-indigo-300 dark:hover:bg-white/5"
              >
                Previous
              </button>

         
              {pageNumbers.map((page) => (
                <button
                  key={page}
                  type="button"
                  onClick={() => setCurrentPage(page)}
                  aria-current={currentPage === page ? "page" : undefined}
                  className={`rounded-lg px-4 py-2 transition ${
                    currentPage === page
                      ? "bg-indigo-600 text-white"
                      : "border border-indigo-200 bg-white text-indigo-700 hover:bg-indigo-50 dark:border-indigo-400/20 dark:bg-[#141224] dark:text-indigo-300 dark:hover:bg-white/5"
                  }`}
                >
                  {page}
                </button>
              ))}

              
              <button
                type="button"
                onClick={() => setCurrentPage((page) => page + 1)}
                disabled={currentPage === safeTotalPages}
                className="rounded-lg border border-indigo-200 px-4 py-2 text-indigo-700 transition hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-indigo-400/20 dark:text-indigo-300 dark:hover:bg-white/5"
              >
                Next
              </button>

            </div>
          </div>
        )}

        
        {selectedEmail !== null && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
            onClick={() => setSelectedEmail(null)}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="client-email-popup-title"
              className="w-full max-w-md rounded-2xl border border-indigo-300 bg-white p-6 shadow-2xl dark:border-indigo-400/30 dark:bg-[#141224]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-4 flex items-center justify-between gap-3">
                <h2
                  id="client-email-popup-title"
                  className="text-xl font-bold text-indigo-900 dark:text-white"
                >
                  Email Address
                </h2>

                <button
                  type="button"
                  onClick={() => setSelectedEmail(null)}
                  aria-label="Close email popup"
                  className="rounded-lg px-3 py-2 text-slate-500 transition hover:bg-rose-100 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-500/10 dark:hover:text-rose-300"
                >
                  ✕
                </button>
              </div>

              <p className="break-all rounded-xl border border-indigo-200 bg-indigo-50 p-4 text-indigo-800 dark:border-indigo-400/20 dark:bg-white/5 dark:text-indigo-200">
                {selectedEmail}
              </p>

              <button
                type="button"
                onClick={() => setSelectedEmail(null)}
                className="mt-5 w-full rounded-xl bg-gradient-to-r from-indigo-500 to-blue-600 px-5 py-3 font-semibold text-white transition hover:brightness-110"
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

export default ClientPage;

