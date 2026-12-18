
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import {
  Users,
  UserRound,
  UserPlus,
  GitBranch,
  X,
  ArrowRight,
  LayoutDashboard,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import {
  createAgent,
  createClient,
} from "../Features/agentClient/agentClientSlice";

function Dashboard() {
  const dispatch = useDispatch();

  const { agents, clients, assignments } = useSelector(
    (state) => state.agentClient
  );

  const [activeForm, setActiveForm] = useState(null);
  const [message, setMessage] = useState("");
  const [currentSlide, setCurrentSlide] = useState(0);

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
  });

  const carouselSlides = [
    {
      title: "Agent Management",
      description:
        "Add, view, edit and manage all your agent details in one place.",
      icon: Users,
    },
    {
      title: "Client Management",
      description:
        "Manage client information and keep all your client records organized.",
      icon: UserRound,
    },
    {
      title: "Client Assignment",
      description:
        "Assign clients to agents and easily manage your assignments.",
      icon: GitBranch,
    },
  ];

  const ActiveIcon = carouselSlides[currentSlide].icon;

  
  function nextSlide() {
    setCurrentSlide(
      (previous) => (previous + 1) % carouselSlides.length
    );
  }

 
  function prevSlide() {
    setCurrentSlide(
      (previous) =>
        (previous - 1 + carouselSlides.length) % carouselSlides.length
    );
  }

 
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide(
        (previous) => (previous + 1) % carouselSlides.length
      );
    }, 3000);

    return () => clearInterval(timer);
  }, [carouselSlides.length]);


  function openForm(type) {
    setForm({
      name: "",
      email: "",
      phone: "",
    });

    setMessage("");
    setActiveForm(type);
  }


  function handleChange(e) {
    const { name, value } = e.target;

    if (name === "name" && !/^[a-zA-Z\s]*$/.test(value)) {
      return;
    }

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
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

  
  function handleEmailChange(e) {
    setForm((previous) => ({
      ...previous,
      email: e.target.value.toLowerCase(),
    }));
  }

 
  function closeForm() {
    setActiveForm(null);
    setMessage("");

    setForm({
      name: "",
      email: "",
      phone: "",
    });
  }

 
 async function handleSubmit(e) {
    e.preventDefault();
    setMessage("");

    const name = form.name.trim();
    const email = form.email.trim().toLowerCase();
    const phone = form.phone.trim();

    if (!name || !email || !phone) {
      setMessage("Please fill in all fields.");
      return;
    }

   
    const emailPattern = /^[a-z][a-z0-9._%+-]*@gmail\.com$/;

    if (!emailPattern.test(email)) {
      setMessage("Please enter a valid Gmail address.");
      return;
    }

  
    if (!/^[0-9]{10}$/.test(phone)) {
      setMessage("Please enter a valid 10-digit phone number.");
      return;
    }

    const formData = {
      name,
      email,
      phone,
    };

    try{
        if (activeForm === "agent") {
     await dispatch(createAgent(formData)).unwrap();
     setMessage("Agent added successfully");
    } else if (activeForm === "client") {
      await dispatch(createClient(formData)).unwrap();
      setMessage("Client added successfully");
    } else {
      return;
    }

    closeForm();
    }catch (error){
     setMessage(
      typeof error === "string"
      ? error 
      : "Failed to save .please try again"
     );
    }
   
  }

  
  const dashboardCards = [
    {
      title: "Total Agents",
      count: agents.length,
      link: "/agents",
      icon: Users,
      color: "from-violet-600 to-purple-700",
      light: "bg-violet-100 hover:bg-violet-200",
      text: "text-violet-800",
      description: "Manage your agents",
    },
    {
      title: "Total Clients",
      count: clients.length,
      link: "/clients",
      icon: UserRound,
      color: "from-indigo-500 to-blue-600",
      light: "bg-indigo-100 hover:bg-indigo-200",
      text: "text-indigo-800",
      description: "Manage your clients",
    },
    {
      title: "Total Assignments",
      count: assignments.length,
      link: "/assign-clients",
      icon: GitBranch,
      color: "from-purple-500 to-fuchsia-600",
      light: "bg-purple-100 hover:bg-purple-200",
      text: "text-purple-800",
      description: "View agent assignments",
    },
  ];

  
  const inputClass =
    "w-full rounded-xl border border-violet-200 bg-white px-4 py-3 text-slate-800 outline-none placeholder:text-slate-400 focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 dark:border-purple-500/20 dark:bg-[#0f1020] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-purple-400 dark:focus:ring-purple-400/20";

  return (
    <div className="relative px-3 py-5 text-slate-800 dark:text-white sm:px-6 sm:py-8">

     
      <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-0 dark:opacity-100">
        <div className="absolute -left-40 top-20 h-96 w-96 rounded-full bg-purple-700/20 blur-[130px]" />
        <div className="absolute -right-40 top-80 h-96 w-96 rounded-full bg-blue-700/20 blur-[130px]" />
        <div className="absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-pink-700/10 blur-[120px]" />
      </div>

      <div className="relative mx-auto max-w-7xl">

       
        <div className="relative mb-8 overflow-hidden rounded-3xl border border-violet-400 bg-white p-6 shadow-[0_12px_35px_rgba(91,33,182,0.15)] dark:border-purple-500/30 dark:bg-[#0d0a24] dark:shadow-[0_0_35px_rgba(124,58,237,0.18)] sm:p-8">

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white to-violet-100 dark:opacity-0" />

          <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-violet-400/20 blur-[100px] dark:bg-purple-600/25" />
          <div className="pointer-events-none absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-indigo-400/20 blur-[100px] dark:bg-blue-600/20" />

        <div className="relative flex flex-col justify-between gap-8 sm:flex-row sm:items-center">

            <div className="max-w-2xl">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-violet-300 bg-white/90 px-4 py-2 text-sm font-semibold text-violet-800 shadow-sm backdrop-blur-md dark:border-purple-400/30 dark:bg-purple-500/10 dark:text-purple-300">
                <LayoutDashboard size={17} />
                Management Overview
              </div>

              <h1 className="text-2xl font-extrabold text-violet-900 dark:text-white sm:text-3xl">
                {carouselSlides[currentSlide].title}
              </h1>

              <p className="mt-4 max-w-xl text-sm leading-7 text-violet-900 dark:text-slate-300 sm:text-base">
                {carouselSlides[currentSlide].description}
              </p>

             
              <div className="mt-6 flex items-center gap-2">
                {carouselSlides.map((slide, index) => (
                  <button
                    key={slide.title}
                    type="button"
                    onClick={() => setCurrentSlide(index)}
                    className={`h-2.5 rounded-full ${
                      currentSlide === index
                        ? "w-9 bg-violet-600 shadow-md dark:bg-purple-400 dark:shadow-[0_0_12px_rgba(168,85,247,0.8)]"
                        : "w-2.5 bg-violet-300 hover:bg-indigo-400 dark:bg-slate-600 dark:hover:bg-purple-400"
                    }`}
                    aria-label={`Go to slide ${index + 1}`}
                    aria-current={
                      currentSlide === index ? "true" : undefined
                    }
                  />
                ))}
              </div>
            </div>

           
            <div className="relative flex shrink-0 items-center justify-center gap-3">
              <button
                type="button"
                onClick={prevSlide}
                className="rounded-full border border-violet-300 bg-white p-3 text-violet-700 shadow-md hover:-translate-x-1 hover:bg-violet-50 dark:border-purple-400/30 dark:bg-[#1a1540] dark:text-purple-200 dark:hover:bg-purple-500/20"
                aria-label="Previous slide"
              >
                <ChevronLeft size={22} />
              </button>

              <div className="relative flex h-28 w-28 items-center justify-center overflow-hidden rounded-3xl border border-violet-300 bg-violet-50 shadow-[0_10px_30px_rgba(124,58,237,0.18)] dark:border-purple-400/40 dark:bg-[#1a1540] dark:shadow-[0_0_35px_rgba(139,92,246,0.25)] sm:h-36 sm:w-36">
                <ActiveIcon
                  size={58}
                  strokeWidth={1.6}
                  className="relative text-violet-700 dark:text-purple-300 sm:h-16 sm:w-16"
                />
              </div>

              <button
                type="button"
                onClick={nextSlide}
                className="rounded-full border border-violet-300 bg-white p-3 text-violet-700 shadow-md hover:translate-x-1 hover:bg-violet-50 dark:border-purple-400/30 dark:bg-[#1a1540] dark:text-purple-200 dark:hover:bg-purple-500/20"
                aria-label="Next slide"
              >
                <ChevronRight size={22} />
              </button>
            </div>

          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {dashboardCards.map((card) => {
            const Icon = card.icon;

            return (
              <div
                key={card.title}
                className="group overflow-hidden rounded-2xl border border-violet-400 bg-white shadow-[0_5px_20px_rgba(91,33,182,0.12)] transition hover:-translate-y-1 hover:shadow-xl dark:border-purple-500/20 dark:bg-[#141224] dark:shadow-[0_0_20px_rgba(124,58,237,0.08)] dark:hover:shadow-[0_0_25px_rgba(124,58,237,0.2)]"
              >
                <div className={`h-1.5 bg-gradient-to-r ${card.color}`} />

                <div className="p-5 sm:p-6">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-slate-600 dark:text-slate-400">
                        {card.title}
                      </p>

                      <p className={`mt-3 text-4xl font-bold ${card.text} dark:text-white`}>
                        {card.count}
                      </p>

                      <p className="mt-2 text-sm text-slate-500 dark:text-slate-500">
                        {card.description}
                      </p>
                    </div>

                    <div className={`rounded-2xl bg-gradient-to-br ${card.color} p-4 shadow-lg`}>
                      <Icon size={30} className="text-white" />
                    </div>
                  </div>

                  <Link
                    to={card.link}
                    state={{ fromDashboard: true }}
                    className={`mt-6 flex items-center justify-between rounded-xl ${card.light} px-4 py-3 text-sm font-semibold ${card.text} dark:bg-white/5 dark:text-purple-300 dark:hover:bg-purple-500/15`}
                  >
                    View Details
                    <ArrowRight
                      size={19}
                      className="transition group-hover:translate-x-1"
                    />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        
        <div className="mt-9 rounded-2xl border border-violet-200 bg-white p-5 shadow-md dark:border-purple-500/20 dark:bg-[#141224] sm:p-7">

          <div className="mb-5">
            <h2 className="text-xl font-bold text-gray-800 dark:text-white sm:text-2xl">
              Quick Actions
            </h2>

            <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
              Quickly add new agents and clients.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

            <button
              type="button"
              onClick={() => openForm("agent")}
              className="flex items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-violet-600 to-purple-700 px-5 py-4 font-semibold text-white shadow-md transition hover:-translate-y-1 hover:shadow-lg"
            >
              <UserPlus size={22} />
              Add Agent
            </button>

            <button
              type="button"
              onClick={() => openForm("client")}
              className="flex items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-violet-600 to-blue-700 px-5 py-4 font-semibold text-white shadow-md transition hover:-translate-y-1 hover:shadow-lg"
            >
              <UserRound size={22} />
              Add Client
            </button>

          </div>
        </div>

       
        {activeForm && (
          <div className="mt-8 overflow-hidden rounded-3xl border border-violet-400 bg-white shadow-[0_12px_35px_rgba(91,33,182,0.15)] dark:border-purple-500/30 dark:bg-[#0f0d1f] dark:shadow-[0_0_30px_rgba(124,58,237,0.12)]">

            <div
              className={`flex items-center justify-between gap-3 bg-gradient-to-r ${
                activeForm === "agent"
                  ? "from-violet-700 to-indigo-700"
                  : "from-indigo-600 to-blue-600"
              } p-5 text-white sm:p-6`}
            >
              <div>
                <h2 className="text-xl font-bold sm:text-2xl">
                  {activeForm === "agent"
                    ? "Add New Agent"
                    : "Add New Client"}
                </h2>

                <p className="mt-1 text-sm text-white/80">
                  Enter the details below.
                </p>
              </div>

              <button
                type="button"
                onClick={closeForm}
                className="rounded-lg p-2 hover:bg-white/20"
                aria-label="Close form"
              >
                <X size={24} />
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="grid grid-cols-1 gap-5 p-5 sm:p-6 md:grid-cols-2 xl:grid-cols-3"
            >
             
              <div>
                <label
                  htmlFor="dashboard-name"
                  className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200"
                >
                  Name
                </label>

                <input
                  id="dashboard-name"
                  name="name"
                  type="text"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Enter name"
                  className={inputClass}
                  required
                />
              </div>

             
              <div>
                <label
                  htmlFor="dashboard-email"
                  className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200"
                >
                  Email
                </label>

                <input
                  id="dashboard-email"
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleEmailChange}
                  placeholder="example@gmail.com"
                  className={inputClass}
                  required
                />
              </div>

              
              <div>
                <label
                  htmlFor="dashboard-phone"
                  className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200"
                >
                  Phone
                </label>

                <input
                  id="dashboard-phone"
                  name="phone"
                  type="tel"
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

              
              {message && (
                <p
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300 md:col-span-2 xl:col-span-3"
                >
                  {message}
                </p>
              )}

              
              <div className="flex flex-col gap-3 sm:flex-row md:col-span-2 xl:col-span-3">
                <button
                  type="submit"
                  className="rounded-xl bg-gradient-to-r from-violet-600 to-indigo-700 px-6 py-3 font-semibold text-white shadow-md hover:brightness-110 hover:shadow-lg"
                >
                  Save {activeForm === "agent" ? "Agent" : "Client"}
                </button>

                <button
                  type="button"
                  onClick={closeForm}
                  className="rounded-xl border border-slate-200 bg-slate-100 px-6 py-3 font-semibold text-slate-700 hover:bg-slate-200 dark:border-slate-700 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

      </div>
    </div>
  );
}

export default Dashboard;

