
import { useState,useEffect } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  NavLink,
} from "react-router-dom";

import {
  Menu,
  X,
  LayoutDashboard,
  Users,
  UserRound,
  UserPlus,
  Moon,
  Sun,
} from "lucide-react";

import { useDispatch } from "react-redux";

import {
  fetchAgents,
  fetchClients,
  fetchAssignments,
} from "./Features/agentClient/agentClientSlice";

import Dashboard from "./pages/Dashboard";
import AgentPage from "./pages/AgentPage";
import ClientPage from "./pages/ClientPage";
import AssignClient from "./pages/AssignClient";

const links = [
  { to: "/dashboard", label: "Home", icon: LayoutDashboard },
  { to: "/agents", label: "Agents", icon: Users },
  { to: "/clients", label: "Clients", icon: UserRound },
  { to: "/assign-clients", label: "Assign Clients", icon: UserPlus },
];

function App() {
  const dispatch = useDispatch();


  const [menuOpen, setMenuOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  useEffect(()=>{
    dispatch(fetchAgents());
    dispatch(fetchClients());
    dispatch(fetchAssignments());
  },[dispatch]);

  return (
    <BrowserRouter>
      <div className={darkMode ? "dark" : ""}>
        <div className="flex min-h-screen flex-col bg-slate-100 text-slate-800 transition-colors duration-300 dark:bg-black dark:text-white">

          
          <header className="sticky top-0 z-50 bg-gradient-to-r from-blue-950 to-indigo-900 text-white shadow-lg">
            <div className="mx-auto flex min-h-[76px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">

             
              <NavLink
                to="/dashboard"
                className="flex shrink-0 items-center gap-2"
                onClick={() => setMenuOpen(false)}
              >
                <LayoutDashboard size={27} />
                <span className="text-lg font-bold sm:text-2xl">
                  Agent Client Website
                </span>
              </NavLink>

              
              <nav className="hidden items-center gap-3 lg:flex">
                {links.map((link) => {
                  const Icon = link.icon;

                  return (
                    <NavLink
                      key={link.to}
                      to={link.to}
                      state={{ fromDashboard: true }}
                      className={({ isActive }) =>
                        `flex items-center gap-2 rounded-lg px-4 py-3 text-sm font-medium transition ${
                          isActive
                            ? "bg-white text-indigo-950 shadow-md"
                            : "text-white hover:bg-white/15"
                        }`
                      }
                    >
                      <Icon size={19} />
                      <span>{link.label}</span>
                    </NavLink>
                  );
                })}
              </nav>

              
              <div className="flex items-center gap-3">

                <button
                  type="button"
                  onClick={() => setDarkMode((previous) => !previous)}
                  className="rounded-lg p-2 transition hover:bg-white/20"
                  aria-label={
                    darkMode ? "Switch to light mode" : "Switch to dark mode"
                  }
                  title={darkMode ? "Light mode" : "Dark mode"}
                >
                  {darkMode ? <Sun size={23} /> : <Moon size={23} />}
                </button>

                <button
                  type="button"
                  onClick={() => setMenuOpen((previous) => !previous)}
                  className="rounded-lg p-2 transition hover:bg-white/20 lg:hidden"
                  aria-label="Toggle navigation menu"
                  aria-expanded={menuOpen}
                >
                  {menuOpen ? <X size={25} /> : <Menu size={25} />}
                </button>

              </div>
            </div>


            {menuOpen && (
              <nav className="border-t border-white/20 px-4 py-3 lg:hidden">
                <div className="mx-auto flex max-w-7xl flex-col gap-2">
                  {links.map((link) => {
                    const Icon = link.icon;

                    return (
                      <NavLink
                        key={link.to}
                        to={link.to}
                        state={{ fromDashboard: true }}
                        onClick={() => setMenuOpen(false)}
                        className={({ isActive }) =>
                          `flex items-center gap-3 rounded-lg px-4 py-3 transition ${
                            isActive
                              ? "bg-white font-bold text-indigo-950"
                              : "text-white hover:bg-white/15"
                          }`
                        }
                      >
                        <Icon size={20} />
                        <span>{link.label}</span>
                      </NavLink>
                    );
                  })}
                </div>
              </nav>
            )}
          </header>

         
          <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-5 sm:px-6">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/agents" element={<AgentPage />} />
              <Route path="/clients" element={<ClientPage />} />
              <Route path="/assign-clients" element={<AssignClient />} />
            </Routes>
          </main>

          <footer className="mt-auto border-t border-slate-200 bg-white text-slate-600 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-400">
            <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-6 text-center sm:flex-row sm:text-left">

              <div>
                <h3 className="font-bold text-indigo-800 dark:text-white">
                  Agent Client Management
                </h3>
                <p className="mt-1 text-sm">
                  Manage agents, clients and assignments easily.
                </p>
              </div>

              <p className="text-sm">
                © {new Date().getFullYear()} Agent Client Management.
              </p>

            </div>
          </footer>

        </div>
      </div>
    </BrowserRouter>
  );
}

export default App;
