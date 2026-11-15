import { useState, useEffect, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  LogOut,
  Users,
  UserCheck,
  Ticket,
  ShieldCheck,
  RefreshCw,
  Search,
  CheckCircle2,
  AlertCircle,
  Clock,
  AlertTriangle,
  ExternalLink,
  Briefcase,
  ShieldAlert,
  Sparkles,
  Filter,
  Headphones,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { userService, ticketService } from "../../services/api";

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Active tab: 'overview' | 'users' | 'tickets'
  const [activeTab, setActiveTab] = useState("overview");

  // Data states
  const [usersList, setUsersList] = useState([]);
  const [ticketsList, setTicketsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [notification, setNotification] = useState(null);

  // Filters & Search
  const [userSearch, setUserSearch] = useState("");
  const [userRoleFilter, setUserRoleFilter] = useState("ALL");

  const [ticketSearch, setTicketSearch] = useState("");
  const [ticketStatusFilter, setTicketStatusFilter] = useState("ALL");
  const [ticketPriorityFilter, setTicketPriorityFilter] = useState("ALL");

  // Role update state tracking
  const [updatingUserId, setUpdatingUserId] = useState(null);
  // Ticket assignment state tracking
  const [assigningTicketId, setAssigningTicketId] = useState(null);
  const [selectedAgents, setSelectedAgents] = useState({});

  const showToast = (message, type = "success") => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(null);
    }, 4000);
  };

  useEffect(() => {
    let ignore = false;

    const loadInitialData = async () => {
      try {
        const [fetchedUsers, fetchedTickets] = await Promise.allSettled([
          userService.getAllUsers(),
          ticketService.getTickets(),
        ]);

        if (ignore) return;

        if (fetchedUsers.status === "fulfilled") {
          setUsersList(Array.isArray(fetchedUsers.value) ? fetchedUsers.value : []);
        } else {
          console.error("Error fetching users:", fetchedUsers.reason);
        }

        if (fetchedTickets.status === "fulfilled") {
          setTicketsList(Array.isArray(fetchedTickets.value) ? fetchedTickets.value : []);
        } else {
          console.error("Error fetching tickets:", fetchedTickets.reason);
        }

        if (fetchedUsers.status === "rejected" && fetchedTickets.status === "rejected") {
          setErrorMessage(
            "Unable to connect to backend service. Please ensure the Spring Boot server is running on port 8080."
          );
        }
      } catch (err) {
        if (!ignore) {
          setErrorMessage("An unexpected error occurred while loading dashboard data.");
          console.error(err);
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadInitialData();

    return () => {
      ignore = true;
    };
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    setErrorMessage("");
    try {
      const [fetchedUsers, fetchedTickets] = await Promise.allSettled([
        userService.getAllUsers(),
        ticketService.getTickets(),
      ]);

      if (fetchedUsers.status === "fulfilled") {
        setUsersList(Array.isArray(fetchedUsers.value) ? fetchedUsers.value : []);
      }
      if (fetchedTickets.status === "fulfilled") {
        setTicketsList(Array.isArray(fetchedTickets.value) ? fetchedTickets.value : []);
      }
      showToast("Data refreshed successfully");
    } catch (err) {
      console.error(err);
      showToast("Failed to refresh data", "error");
    } finally {
      setRefreshing(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  // Handle User Role Change
  const handleRoleChange = async (userId, newRole) => {
    if (userId === user?.id && newRole !== "ADMIN") {
      const confirmSelfDemotion = window.confirm(
        "Warning: You are changing your own role from ADMIN. You will lose access to this Admin Console immediately. Proceed?"
      );
      if (!confirmSelfDemotion) return;
    }

    setUpdatingUserId(userId);
    try {
      const updated = await userService.updateUserRole(userId, newRole);
      setUsersList((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, role: updated.role } : u))
      );
      showToast(`User ${updated.name || `#${userId}`} role updated to ${newRole}`);

      if (userId === user?.id && newRole !== "ADMIN") {
        logout();
        navigate("/dashboard", { replace: true });
      }
    } catch (err) {
      console.error("Failed to update role:", err);
      showToast(
        err.response?.data?.message || "Failed to update user role. Please try again.",
        "error"
      );
    } finally {
      setUpdatingUserId(null);
    }
  };

  // Handle Ticket Assignment
  const handleAssignTicket = async (ticketId) => {
    const agentId = selectedAgents[ticketId];
    if (!agentId) {
      showToast("Please select an agent to assign.", "error");
      return;
    }

    setAssigningTicketId(ticketId);
    try {
      const updatedTicket = await ticketService.assignTicket(ticketId, Number(agentId));
      setTicketsList((prev) =>
        prev.map((t) => (t.id === ticketId ? { ...t, ...updatedTicket } : t))
      );
      showToast(`Ticket #${ticketId} assigned successfully to agent.`);
    } catch (err) {
      console.error("Failed to assign ticket:", err);
      showToast(
        err.response?.data?.message || "Failed to assign ticket. Please try again.",
        "error"
      );
    } finally {
      setAssigningTicketId(null);
    }
  };

  // Available Agents list for assignment
  const agentUsers = useMemo(() => {
    return usersList.filter((u) => u.role === "AGENT");
  }, [usersList]);

  // Analytics Metrics
  const metrics = useMemo(() => {
    const totalUsers = usersList.length;
    const adminCount = usersList.filter((u) => u.role === "ADMIN").length;
    const agentCount = usersList.filter((u) => u.role === "AGENT").length;
    const customerCount = usersList.filter((u) => u.role === "CUSTOMER").length;

    const totalTickets = ticketsList.length;
    const openTickets = ticketsList.filter((t) => t.status === "OPEN").length;
    const inProgressTickets = ticketsList.filter((t) => t.status === "IN_PROGRESS").length;
    const resolvedTickets = ticketsList.filter(
      (t) => t.status === "RESOLVED" || t.status === "CLOSED"
    ).length;
    const unassignedTickets = ticketsList.filter((t) => !t.assignedAgentId).length;
    const urgentTickets = ticketsList.filter(
      (t) => t.priority === "URGENT" || t.priority === "HIGH"
    ).length;

    return {
      totalUsers,
      adminCount,
      agentCount,
      customerCount,
      totalTickets,
      openTickets,
      inProgressTickets,
      resolvedTickets,
      unassignedTickets,
      urgentTickets,
    };
  }, [usersList, ticketsList]);

  // Filtered Users
  const filteredUsers = useMemo(() => {
    return usersList.filter((u) => {
      const matchesSearch =
        (u.name && u.name.toLowerCase().includes(userSearch.toLowerCase())) ||
        (u.email && u.email.toLowerCase().includes(userSearch.toLowerCase())) ||
        String(u.id).includes(userSearch);

      const matchesRole = userRoleFilter === "ALL" || u.role === userRoleFilter;

      return matchesSearch && matchesRole;
    });
  }, [usersList, userSearch, userRoleFilter]);

  // Filtered Tickets
  const filteredTickets = useMemo(() => {
    return ticketsList.filter((t) => {
      const matchesSearch =
        (t.title && t.title.toLowerCase().includes(ticketSearch.toLowerCase())) ||
        (t.description && t.description.toLowerCase().includes(ticketSearch.toLowerCase())) ||
        (t.customerName && t.customerName.toLowerCase().includes(ticketSearch.toLowerCase())) ||
        (t.assignedAgentName &&
          t.assignedAgentName.toLowerCase().includes(ticketSearch.toLowerCase())) ||
        String(t.id).includes(ticketSearch);

      const matchesStatus = ticketStatusFilter === "ALL" || t.status === ticketStatusFilter;
      const matchesPriority =
        ticketPriorityFilter === "ALL" || t.priority === ticketPriorityFilter;

      return matchesSearch && matchesStatus && matchesPriority;
    });
  }, [ticketsList, ticketSearch, ticketStatusFilter, ticketPriorityFilter]);

  const getPriorityBadge = (priority) => {
    switch (priority) {
      case "CRITICAL":
      case "URGENT":
        return "bg-rose-100 text-rose-700 border-rose-200 font-bold";
      case "HIGH":
        return "bg-orange-100 text-orange-700 border-orange-200 font-semibold";
      case "MEDIUM":
        return "bg-amber-100 text-amber-700 border-amber-200";
      case "LOW":
      default:
        return "bg-slate-100 text-slate-700 border-slate-200";
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "OPEN":
        return "bg-blue-50 text-blue-700 border-blue-200";
      case "IN_PROGRESS":
        return "bg-amber-50 text-amber-700 border-amber-200";
      case "RESOLVED":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "CLOSED":
        return "bg-slate-100 text-slate-600 border-slate-200";
      default:
        return "bg-slate-50 text-slate-600 border-slate-200";
    }
  };

  const getRoleBadge = (role) => {
    switch (role) {
      case "ADMIN":
        return "bg-purple-100 text-purple-800 border-purple-200";
      case "AGENT":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "CUSTOMER":
      default:
        return "bg-emerald-100 text-emerald-800 border-emerald-200";
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* Toast Notification */}
      {notification && (
        <div
          className={`fixed bottom-5 right-5 z-50 max-w-md p-4 rounded-xl shadow-lg border flex items-center gap-3 transition-all transform animate-bounce-once ${
            notification.type === "error"
              ? "bg-rose-50 border-rose-200 text-rose-800"
              : "bg-emerald-50 border-emerald-200 text-emerald-800"
          }`}
        >
          {notification.type === "error" ? (
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
          ) : (
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          )}
          <p className="text-sm font-medium">{notification.message}</p>
        </div>
      )}

      {/* Top Admin Navigation Header */}
      <header className="bg-slate-900 border-b border-slate-800 text-white sticky top-0 z-30 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Brand & Console Title */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-linear-to-tr from-purple-600 to-indigo-600 flex items-center justify-center text-white shadow-inner">
              <ShieldCheck className="w-6 h-6 text-purple-100" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-white tracking-tight text-lg">DeskFlow</span>
                <span className="text-[10px] font-extrabold tracking-wider px-2 py-0.5 rounded-full bg-purple-500/30 border border-purple-400/40 text-purple-200 uppercase">
                  Admin Console
                </span>
              </div>
              <p className="text-xs text-slate-400 hidden sm:block">
                Enterprise System & User Administration
              </p>
            </div>
          </div>

          {/* Right Action Controls */}
          <div className="flex items-center gap-3 sm:gap-4">
            {/* Agent Workspace Link */}
            <Link
              to="/agent"
              className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700/80 px-3 py-1.5 rounded-lg border border-slate-700 transition"
              title="Inspect Agent Workspace"
            >
              <Headphones className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Agent View</span>
            </Link>

            {/* Customer Portal Link */}
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700/80 px-3 py-1.5 rounded-lg border border-slate-700 transition"
              title="Preview Customer/Standard View"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden md:inline">User Portal</span>
            </Link>

            {/* Refresh Button */}
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="p-2 text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700/80 rounded-lg border border-slate-700 transition cursor-pointer disabled:opacity-50"
              title="Refresh all data"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin text-indigo-400" : ""}`} />
            </button>

            {/* Admin Profile Pill */}
            <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-slate-800/90 border border-slate-700/80">
              <div className="w-8 h-8 rounded-lg bg-linear-to-tr from-purple-500 to-indigo-500 text-white font-bold flex items-center justify-center text-xs shadow-xs">
                {user?.name ? user.name.slice(0, 2).toUpperCase() : "AD"}
              </div>
              <div className="text-left hidden sm:block">
                <p className="text-xs font-semibold text-white leading-tight">{user?.name}</p>
                <p className="text-[11px] text-slate-400 leading-tight">{user?.email}</p>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30">
                ADMIN
              </span>
            </div>

            {/* Logout Button */}
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-rose-300 bg-rose-950/40 hover:bg-rose-900/50 border border-rose-800/40 rounded-lg transition cursor-pointer"
              title="Sign out of Admin Console"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>

        {/* Console Navigation Tabs */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-slate-800 flex gap-2 sm:gap-6">
          <button
            onClick={() => setActiveTab("overview")}
            className={`py-3 px-3 text-xs sm:text-sm font-semibold border-b-2 transition flex items-center gap-2 cursor-pointer ${
              activeTab === "overview"
                ? "border-purple-500 text-purple-400"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            <Sparkles className="w-4 h-4" />
            Overview
          </button>
          <button
            onClick={() => setActiveTab("users")}
            className={`py-3 px-3 text-xs sm:text-sm font-semibold border-b-2 transition flex items-center gap-2 cursor-pointer ${
              activeTab === "users"
                ? "border-purple-500 text-purple-400"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            <Users className="w-4 h-4" />
            User & Role Management
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-slate-800 text-slate-300 border border-slate-700">
              {usersList.length}
            </span>
          </button>
          <button
            onClick={() => setActiveTab("tickets")}
            className={`py-3 px-3 text-xs sm:text-sm font-semibold border-b-2 transition flex items-center gap-2 cursor-pointer ${
              activeTab === "tickets"
                ? "border-purple-500 text-purple-400"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            <Ticket className="w-4 h-4" />
            Ticket Oversight & Triage
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-slate-800 text-slate-300 border border-slate-700">
              {ticketsList.length}
            </span>
          </button>
        </div>
      </header>

      {/* Main Admin Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Error Alert */}
        {errorMessage && (
          <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-semibold">Backend Communication Error</p>
              <p className="mt-0.5 text-xs text-rose-700">{errorMessage}</p>
            </div>
            <button
              onClick={handleRefresh}
              className="text-xs px-3 py-1 rounded-md bg-rose-600 hover:bg-rose-700 text-white font-medium transition cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

        {/* Loading Overlay State */}
        {loading && (
          <div className="py-20 flex flex-col items-center justify-center text-slate-500">
            <RefreshCw className="w-8 h-8 animate-spin text-purple-600 mb-3" />
            <p className="text-sm font-medium">Loading administrative records...</p>
          </div>
        )}

        {!loading && (
          <>
            {/* TAB 1: OVERVIEW */}
            {activeTab === "overview" && (
              <div className="space-y-8 animate-fade-in">
                {/* Hero Greeting Card */}
                <div className="bg-linear-to-r from-purple-900 via-indigo-900 to-slate-900 text-white rounded-2xl p-6 sm:p-8 shadow-lg relative overflow-hidden">
                  <div className="absolute right-0 top-0 bottom-0 w-1/2 bg-radial from-white/10 to-transparent pointer-events-none"></div>
                  <div className="relative z-10 max-w-2xl">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/20 border border-purple-400/30 text-xs text-purple-200 font-semibold mb-3">
                      <ShieldCheck className="w-3.5 h-3.5 text-purple-300" />
                      ADMINISTRATOR SESSION
                    </div>
                    <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                      System Governance & Monitoring
                    </h1>
                    <p className="text-sm text-purple-100/90 mt-2 leading-relaxed">
                      Welcome, <span className="font-semibold text-white">{user?.name}</span>. You
                      have full privileges to manage user roles, audit support queues, and assign
                      incoming tickets to support agents.
                    </p>
                  </div>
                </div>

                {/* Key Metrics Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                  {/* Total Users */}
                  <div
                    onClick={() => setActiveTab("users")}
                    className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition cursor-pointer group"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Total Users
                      </span>
                      <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center group-hover:scale-105 transition">
                        <Users className="w-5 h-5" />
                      </div>
                    </div>
                    <p className="text-2xl font-black text-slate-900">{metrics.totalUsers}</p>
                    <div className="flex items-center gap-2 mt-2 text-[11px] text-slate-500">
                      <span>{metrics.adminCount} Admins</span>
                      <span>•</span>
                      <span>{metrics.agentCount} Agents</span>
                      <span>•</span>
                      <span>{metrics.customerCount} Customers</span>
                    </div>
                  </div>

                  {/* Total Tickets */}
                  <div
                    onClick={() => setActiveTab("tickets")}
                    className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition cursor-pointer group"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Total Tickets
                      </span>
                      <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center group-hover:scale-105 transition">
                        <Ticket className="w-5 h-5" />
                      </div>
                    </div>
                    <p className="text-2xl font-black text-slate-900">{metrics.totalTickets}</p>
                    <div className="flex items-center gap-2 mt-2 text-[11px] text-slate-500">
                      <span className="text-blue-600 font-medium">{metrics.openTickets} Open</span>
                      <span>•</span>
                      <span className="text-amber-600 font-medium">
                        {metrics.inProgressTickets} In Progress
                      </span>
                      <span>•</span>
                      <span className="text-emerald-600 font-medium">
                        {metrics.resolvedTickets} Resolved
                      </span>
                    </div>
                  </div>

                  {/* Unassigned Tickets */}
                  <div
                    onClick={() => {
                      setActiveTab("tickets");
                      setTicketStatusFilter("OPEN");
                    }}
                    className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition cursor-pointer group"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Unassigned Queue
                      </span>
                      <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center group-hover:scale-105 transition">
                        <AlertTriangle className="w-5 h-5" />
                      </div>
                    </div>
                    <p className="text-2xl font-black text-amber-600">
                      {metrics.unassignedTickets}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-2">
                      Tickets needing agent assignment
                    </p>
                  </div>

                  {/* High Priority Tickets */}
                  <div
                    onClick={() => {
                      setActiveTab("tickets");
                      setTicketPriorityFilter("URGENT");
                    }}
                    className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition cursor-pointer group"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        High & Urgent
                      </span>
                      <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center group-hover:scale-105 transition">
                        <ShieldAlert className="w-5 h-5" />
                      </div>
                    </div>
                    <p className="text-2xl font-black text-rose-600">{metrics.urgentTickets}</p>
                    <p className="text-[11px] text-slate-500 mt-2">Requires priority attention</p>
                  </div>
                </div>

                {/* Quick Action & System Health Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* System Administration Shortcuts */}
                  <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-xs p-6">
                    <h2 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
                      <Briefcase className="w-4 h-4 text-purple-600" />
                      Administrative Control Center
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <button
                        onClick={() => setActiveTab("users")}
                        className="p-4 rounded-xl border border-slate-200 hover:border-purple-300 hover:bg-purple-50/50 transition text-left cursor-pointer group"
                      >
                        <div className="w-8 h-8 rounded-lg bg-purple-100 text-purple-700 flex items-center justify-center mb-2 group-hover:scale-105 transition">
                          <UserCheck className="w-4 h-4" />
                        </div>
                        <h3 className="font-semibold text-slate-900 text-sm">Manage User Roles</h3>
                        <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                          Promote customer accounts to Support Agents or Administrators.
                        </p>
                      </button>

                      <button
                        onClick={() => setActiveTab("tickets")}
                        className="p-4 rounded-xl border border-slate-200 hover:border-blue-300 hover:bg-blue-50/50 transition text-left cursor-pointer group"
                      >
                        <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center mb-2 group-hover:scale-105 transition">
                          <Ticket className="w-4 h-4" />
                        </div>
                        <h3 className="font-semibold text-slate-900 text-sm">Triage & Assign</h3>
                        <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                          Allocate unassigned tickets to active agents to meet SLA targets.
                        </p>
                      </button>
                    </div>

                    <div className="mt-6 pt-5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                      <span>Database: PostgreSQL (port 5000/helpdesk)</span>
                      <span className="flex items-center gap-1 text-emerald-600 font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Security Filters Active
                      </span>
                    </div>
                  </div>

                  {/* Active Agents Snapshot */}
                  <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                        <UserCheck className="w-4 h-4 text-indigo-600" />
                        Support Agents
                      </h2>
                      <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                        {agentUsers.length} Active
                      </span>
                    </div>

                    {agentUsers.length === 0 ? (
                      <div className="py-6 text-center text-slate-400 text-xs">
                        <p>No agents designated yet.</p>
                        <button
                          onClick={() => setActiveTab("users")}
                          className="mt-2 text-indigo-600 hover:underline font-semibold"
                        >
                          Promote a user to AGENT →
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {agentUsers.slice(0, 4).map((agent) => (
                          <div
                            key={agent.id}
                            className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs"
                          >
                            <div className="flex items-center gap-2.5">
                              <div className="w-7 h-7 rounded-lg bg-blue-100 text-blue-700 font-bold flex items-center justify-center text-[11px]">
                                {agent.name ? agent.name.slice(0, 2).toUpperCase() : "AG"}
                              </div>
                              <div>
                                <p className="font-semibold text-slate-800">{agent.name}</p>
                                <p className="text-[10px] text-slate-400">{agent.email}</p>
                              </div>
                            </div>
                            <span className="text-[10px] font-mono text-slate-400">#{agent.id}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: USER & ROLE MANAGEMENT */}
            {activeTab === "users" && (
              <div className="space-y-6 animate-fade-in">
                {/* Search & Filter Bar */}
                <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row gap-4 items-center justify-between">
                  <div className="relative w-full md:w-80">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <Search className="w-4 h-4" />
                    </div>
                    <input
                      type="text"
                      placeholder="Search users by name or email..."
                      value={userSearch}
                      onChange={(e) => setUserSearch(e.target.value)}
                      className="block w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-slate-50 focus:bg-white rounded-xl border border-slate-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 outline-hidden transition"
                    />
                  </div>

                  <div className="flex items-center gap-2 w-full md:w-auto">
                    <Filter className="w-4 h-4 text-slate-400" />
                    <span className="text-xs font-semibold text-slate-600">Role:</span>
                    <select
                      value={userRoleFilter}
                      onChange={(e) => setUserRoleFilter(e.target.value)}
                      className="text-xs bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 font-medium text-slate-700 focus:outline-hidden focus:border-purple-500"
                    >
                      <option value="ALL">All Roles ({usersList.length})</option>
                      <option value="ADMIN">Administrators ({metrics.adminCount})</option>
                      <option value="AGENT">Agents ({metrics.agentCount})</option>
                      <option value="CUSTOMER">Customers ({metrics.customerCount})</option>
                    </select>
                  </div>
                </div>

                {/* Users Table Card */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                  <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                    <div>
                      <h2 className="text-base font-bold text-slate-900">Registered Accounts</h2>
                      <p className="text-xs text-slate-500">
                        Manage permissions and assign roles across the organisation
                      </p>
                    </div>
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
                      Showing {filteredUsers.length} of {usersList.length}
                    </span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs sm:text-sm">
                      <thead className="bg-slate-50/80 text-slate-600 uppercase text-[11px] font-semibold border-b border-slate-200">
                        <tr>
                          <th className="px-6 py-3.5">User</th>
                          <th className="px-6 py-3.5">User ID</th>
                          <th className="px-6 py-3.5">Current Role</th>
                          <th className="px-6 py-3.5 text-right">Role Assignment</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredUsers.length === 0 ? (
                          <tr>
                            <td colSpan={4} className="px-6 py-12 text-center text-slate-400">
                              No users match the selected criteria.
                            </td>
                          </tr>
                        ) : (
                          filteredUsers.map((u) => {
                            const isCurrentUser = u.id === user?.id;
                            const isUpdating = updatingUserId === u.id;

                            return (
                              <tr
                                key={u.id}
                                className={`hover:bg-slate-50/70 transition ${
                                  isCurrentUser ? "bg-purple-50/30" : ""
                                }`}
                              >
                                {/* User Details */}
                                <td className="px-6 py-4">
                                  <div className="flex items-center gap-3">
                                    <div
                                      className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs ${
                                        u.role === "ADMIN"
                                          ? "bg-purple-100 text-purple-700"
                                          : u.role === "AGENT"
                                          ? "bg-blue-100 text-blue-700"
                                          : "bg-emerald-100 text-emerald-700"
                                      }`}
                                    >
                                      {u.name ? u.name.slice(0, 2).toUpperCase() : "U"}
                                    </div>
                                    <div>
                                      <div className="font-semibold text-slate-900 flex items-center gap-2">
                                        {u.name}
                                        {isCurrentUser && (
                                          <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-md bg-purple-100 text-purple-700">
                                            You
                                          </span>
                                        )}
                                      </div>
                                      <div className="text-xs text-slate-500">{u.email}</div>
                                    </div>
                                  </div>
                                </td>

                                {/* ID */}
                                <td className="px-6 py-4 font-mono text-xs text-slate-500">
                                  #{u.id}
                                </td>

                                {/* Role Badge */}
                                <td className="px-6 py-4">
                                  <span
                                    className={`inline-flex items-center text-xs font-bold px-2.5 py-1 rounded-full border ${getRoleBadge(
                                      u.role
                                    )}`}
                                  >
                                    {u.role}
                                  </span>
                                </td>

                                {/* Role Action Dropdown */}
                                <td className="px-6 py-4 text-right">
                                  <div className="inline-flex items-center gap-2">
                                    <select
                                      value={u.role}
                                      disabled={isUpdating}
                                      onChange={(e) => handleRoleChange(u.id, e.target.value)}
                                      className="text-xs bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 font-medium text-slate-700 shadow-xs hover:border-slate-300 focus:outline-hidden focus:border-purple-500 disabled:opacity-50 cursor-pointer"
                                    >
                                      <option value="CUSTOMER">CUSTOMER</option>
                                      <option value="AGENT">AGENT</option>
                                      <option value="ADMIN">ADMIN</option>
                                    </select>
                                    {isUpdating && (
                                      <RefreshCw className="w-3.5 h-3.5 animate-spin text-purple-600" />
                                    )}
                                  </div>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: TICKET OVERSIGHT & TRIAGE */}
            {activeTab === "tickets" && (
              <div className="space-y-6 animate-fade-in">
                {/* Search & Filters Bar */}
                <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col lg:flex-row gap-4 items-center justify-between">
                  <div className="relative w-full lg:w-96">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <Search className="w-4 h-4" />
                    </div>
                    <input
                      type="text"
                      placeholder="Search tickets by title, customer, or agent..."
                      value={ticketSearch}
                      onChange={(e) => setTicketSearch(e.target.value)}
                      className="block w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-slate-50 focus:bg-white rounded-xl border border-slate-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 outline-hidden transition"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
                    {/* Status Filter */}
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-semibold text-slate-600">Status:</span>
                      <select
                        value={ticketStatusFilter}
                        onChange={(e) => setTicketStatusFilter(e.target.value)}
                        className="text-xs bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 font-medium text-slate-700 focus:outline-hidden focus:border-purple-500"
                      >
                        <option value="ALL">All Statuses ({ticketsList.length})</option>
                        <option value="OPEN">Open ({metrics.openTickets})</option>
                        <option value="IN_PROGRESS">
                          In Progress ({metrics.inProgressTickets})
                        </option>
                        <option value="RESOLVED">Resolved ({metrics.resolvedTickets})</option>
                      </select>
                    </div>

                    {/* Priority Filter */}
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-semibold text-slate-600">Priority:</span>
                      <select
                        value={ticketPriorityFilter}
                        onChange={(e) => setTicketPriorityFilter(e.target.value)}
                        className="text-xs bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 font-medium text-slate-700 focus:outline-hidden focus:border-purple-500"
                      >
                        <option value="ALL">All Priorities</option>
                        <option value="CRITICAL">Critical</option>
                        <option value="HIGH">High</option>
                        <option value="MEDIUM">Medium</option>
                        <option value="LOW">Low</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Tickets Table / List */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                  <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                    <div>
                      <h2 className="text-base font-bold text-slate-900">All Support Tickets</h2>
                      <p className="text-xs text-slate-500">
                        Real-time cross-system view of all customer submissions
                      </p>
                    </div>
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
                      Showing {filteredTickets.length} of {ticketsList.length}
                    </span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs sm:text-sm">
                      <thead className="bg-slate-50/80 text-slate-600 uppercase text-[11px] font-semibold border-b border-slate-200">
                        <tr>
                          <th className="px-6 py-3.5">Ticket</th>
                          <th className="px-6 py-3.5">Customer</th>
                          <th className="px-6 py-3.5">Priority</th>
                          <th className="px-6 py-3.5">Status</th>
                          <th className="px-6 py-3.5">Assigned Agent</th>
                          <th className="px-6 py-3.5 text-right">Assign Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredTickets.length === 0 ? (
                          <tr>
                            <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                              No support tickets found matching your filter criteria.
                            </td>
                          </tr>
                        ) : (
                          filteredTickets.map((t) => {
                            const isAssigning = assigningTicketId === t.id;
                            const hasAgent = Boolean(t.assignedAgentId);

                            return (
                              <tr key={t.id} className="hover:bg-slate-50/70 transition">
                                {/* Ticket details */}
                                <td className="px-6 py-4 max-w-xs">
                                  <div className="flex items-start gap-2.5">
                                    <span className="font-mono text-xs font-bold text-slate-400 mt-0.5">
                                      #{t.id}
                                    </span>
                                    <div>
                                      <p className="font-semibold text-slate-900 line-clamp-1">
                                        {t.title}
                                      </p>
                                      <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">
                                        {t.description}
                                      </p>
                                    </div>
                                  </div>
                                </td>

                                {/* Customer */}
                                <td className="px-6 py-4">
                                  <div className="font-medium text-slate-800">
                                    {t.customerName || `Customer #${t.customerId}`}
                                  </div>
                                </td>

                                {/* Priority Badge */}
                                <td className="px-6 py-4">
                                  <span
                                    className={`inline-flex items-center text-xs px-2.5 py-0.5 rounded-full border ${getPriorityBadge(
                                      t.priority
                                    )}`}
                                  >
                                    {t.priority}
                                  </span>
                                </td>

                                {/* Status Badge */}
                                <td className="px-6 py-4">
                                  <span
                                    className={`inline-flex items-center text-xs font-semibold px-2.5 py-0.5 rounded-full border ${getStatusBadge(
                                      t.status
                                    )}`}
                                  >
                                    {t.status}
                                  </span>
                                </td>

                                {/* Assigned Agent */}
                                <td className="px-6 py-4">
                                  {hasAgent ? (
                                    <div className="flex items-center gap-2">
                                      <div className="w-6 h-6 rounded-md bg-blue-100 text-blue-700 font-bold flex items-center justify-center text-[10px]">
                                        {t.assignedAgentName
                                          ? t.assignedAgentName.slice(0, 2).toUpperCase()
                                          : "AG"}
                                      </div>
                                      <span className="text-xs font-medium text-slate-700">
                                        {t.assignedAgentName}
                                      </span>
                                    </div>
                                  ) : (
                                    <span className="inline-flex items-center gap-1 text-xs text-amber-600 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">
                                      <Clock className="w-3 h-3" /> Unassigned
                                    </span>
                                  )}
                                </td>

                                {/* Assign Agent Action */}
                                <td className="px-6 py-4 text-right">
                                  <div className="inline-flex items-center gap-2">
                                    <select
                                      value={selectedAgents[t.id] ?? t.assignedAgentId ?? ""}
                                      onChange={(e) =>
                                        setSelectedAgents((prev) => ({
                                          ...prev,
                                          [t.id]: e.target.value,
                                        }))
                                      }
                                      className="text-xs bg-white border border-slate-200 rounded-lg px-2 py-1.5 font-medium text-slate-700 shadow-xs focus:outline-hidden focus:border-purple-500 cursor-pointer"
                                    >
                                      <option value="">Select Agent...</option>
                                      {agentUsers.map((ag) => (
                                        <option key={ag.id} value={ag.id}>
                                          {ag.name} (#{ag.id})
                                        </option>
                                      ))}
                                    </select>

                                    <button
                                      type="button"
                                      disabled={
                                        isAssigning ||
                                        !selectedAgents[t.id] ||
                                        Number(selectedAgents[t.id]) === t.assignedAgentId
                                      }
                                      onClick={() => handleAssignTicket(t.id)}
                                      className="px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white shadow-xs transition disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer flex items-center gap-1"
                                      title="Confirm Agent Assignment"
                                    >
                                      {isAssigning ? (
                                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                                      ) : (
                                        "Assign"
                                      )}
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
};

export default AdminDashboard;
