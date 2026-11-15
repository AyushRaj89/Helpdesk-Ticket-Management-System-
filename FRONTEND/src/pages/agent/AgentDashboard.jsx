import { useState, useEffect, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Headphones,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Search,
  Filter,
  RefreshCw,
  LogOut,
  ExternalLink,
  Eye,
  AlertCircle,
  X,
  Sparkles,
  Calendar,
  Check,
  User,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { ticketService } from "../../services/api";

const AgentDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Tickets state
  const [ticketsList, setTicketsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [notification, setNotification] = useState(null);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [priorityFilter, setPriorityFilter] = useState("ALL");

  // Ticket inspection & action modal
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [updatingTicketId, setUpdatingTicketId] = useState(null);

  const showToast = (message, type = "success") => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(null);
    }, 4000);
  };

  useEffect(() => {
    let ignore = false;

    const loadAssignedTickets = async () => {
      try {
        const data = await ticketService.getTickets();
        if (!ignore) {
          setTicketsList(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (!ignore) {
          console.error("Error fetching tickets:", err);
          setErrorMessage(
            "Unable to retrieve assigned tickets. Please ensure the backend server is running."
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadAssignedTickets();

    return () => {
      ignore = true;
    };
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    setErrorMessage("");
    try {
      const data = await ticketService.getTickets();
      setTicketsList(Array.isArray(data) ? data : []);
      showToast("Assigned tickets refreshed successfully");
    } catch (err) {
      console.error("Refresh error:", err);
      showToast("Failed to refresh tickets", "error");
    } finally {
      setRefreshing(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  // Status transition handler
  const handleStatusChange = async (ticketId, newStatus) => {
    setUpdatingTicketId(ticketId);
    try {
      const updated = await ticketService.updateTicketStatus(ticketId, newStatus);
      setTicketsList((prev) =>
        prev.map((t) => (t.id === ticketId ? { ...t, status: updated.status } : t))
      );
      if (selectedTicket && selectedTicket.id === ticketId) {
        setSelectedTicket((prev) => ({ ...prev, status: updated.status }));
      }
      showToast(`Ticket #${ticketId} status updated to ${newStatus}`);
    } catch (err) {
      console.error("Failed to update status:", err);
      showToast(
        err.response?.data?.message || "Failed to update ticket status. Please try again.",
        "error"
      );
    } finally {
      setUpdatingTicketId(null);
    }
  };

  // Metrics computation
  const metrics = useMemo(() => {
    const total = ticketsList.length;
    const open = ticketsList.filter((t) => t.status === "OPEN").length;
    const inProgress = ticketsList.filter((t) => t.status === "IN_PROGRESS").length;
    const resolved = ticketsList.filter(
      (t) => t.status === "RESOLVED" || t.status === "CLOSED"
    ).length;
    const urgent = ticketsList.filter(
      (t) => t.priority === "URGENT" || t.priority === "HIGH"
    ).length;

    return { total, open, inProgress, resolved, urgent };
  }, [ticketsList]);

  // Filtered tickets list
  const filteredTickets = useMemo(() => {
    return ticketsList.filter((t) => {
      const matchesSearch =
        (t.title && t.title.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (t.description && t.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (t.customerName && t.customerName.toLowerCase().includes(searchQuery.toLowerCase())) ||
        String(t.id).includes(searchQuery);

      const matchesStatus = statusFilter === "ALL" || t.status === statusFilter;
      const matchesPriority = priorityFilter === "ALL" || t.priority === priorityFilter;

      return matchesSearch && matchesStatus && matchesPriority;
    });
  }, [ticketsList, searchQuery, statusFilter, priorityFilter]);

  const getPriorityBadge = (priority) => {
    switch (priority) {
      case "CRITICAL":
      case "URGENT":
        return "bg-rose-100 text-rose-800 border-rose-200 font-bold";
      case "HIGH":
        return "bg-orange-100 text-orange-800 border-orange-200 font-semibold";
      case "MEDIUM":
        return "bg-amber-100 text-amber-800 border-amber-200";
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

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* Toast Alert */}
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

      {/* Top Navigation Bar */}
      <header className="bg-slate-900 border-b border-slate-800 text-white sticky top-0 z-30 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Logo & Workspace Title */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-linear-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-inner">
              <Headphones className="w-6 h-6 text-blue-100" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-white tracking-tight text-lg">DeskFlow</span>
                <span className="text-[10px] font-extrabold tracking-wider px-2 py-0.5 rounded-full bg-blue-500/25 border border-blue-400/30 text-blue-200 uppercase">
                  Agent Workspace
                </span>
              </div>
              <p className="text-xs text-slate-400 hidden sm:block">
                Dedicated Support Resolution Console
              </p>
            </div>
          </div>

          {/* Right Action Controls */}
          <div className="flex items-center gap-3 sm:gap-4">
            {/* User View Preview */}
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700/80 px-3 py-1.5 rounded-lg border border-slate-700 transition"
              title="Preview Customer Portal"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden md:inline">User Portal</span>
            </Link>

            {/* Refresh */}
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="p-2 text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700/80 rounded-lg border border-slate-700 transition cursor-pointer disabled:opacity-50"
              title="Refresh assigned tickets"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin text-blue-400" : ""}`} />
            </button>

            {/* Agent Profile Pill */}
            <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-slate-800/90 border border-slate-700/80">
              <div className="w-8 h-8 rounded-lg bg-linear-to-tr from-blue-500 to-indigo-500 text-white font-bold flex items-center justify-center text-xs shadow-xs">
                {user?.name ? user.name.slice(0, 2).toUpperCase() : "AG"}
              </div>
              <div className="text-left hidden sm:block">
                <p className="text-xs font-semibold text-white leading-tight">{user?.name}</p>
                <p className="text-[11px] text-slate-400 leading-tight">{user?.email}</p>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30">
                {user?.role || "AGENT"}
              </span>
            </div>

            {/* Logout */}
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-rose-300 bg-rose-950/40 hover:bg-rose-900/50 border border-rose-800/40 rounded-lg transition cursor-pointer"
              title="Sign out of Agent Workspace"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Error Alert */}
        {errorMessage && (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-semibold">Failed to Load Assigned Tickets</p>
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

        {/* Hero Greeting Banner */}
        <div className="bg-linear-to-r from-blue-900 via-indigo-900 to-slate-900 text-white rounded-2xl p-6 sm:p-8 shadow-lg relative overflow-hidden">
          <div className="absolute right-0 top-0 bottom-0 w-1/2 bg-radial from-white/10 to-transparent pointer-events-none"></div>
          <div className="relative z-10 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 border border-blue-400/30 text-xs text-blue-200 font-semibold mb-3">
              <Sparkles className="w-3.5 h-3.5 text-blue-300" />
              SUPPORT RESOLUTION DESK
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Welcome back, {user?.name}!
            </h1>
            <p className="text-sm text-blue-100/90 mt-2 leading-relaxed">
              Here are the support tickets currently assigned to you. Review customer inquiries,
              investigate details, and transition ticket status to keep resolution SLAs on track.
            </p>
          </div>
        </div>

        {/* Metrics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <div
            onClick={() => setStatusFilter("ALL")}
            className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition cursor-pointer group"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Assigned Queue
              </span>
              <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center group-hover:scale-105 transition">
                <Headphones className="w-5 h-5" />
              </div>
            </div>
            <p className="text-2xl font-black text-slate-900">{metrics.total}</p>
            <p className="text-[11px] text-slate-500 mt-1">Total assigned tickets</p>
          </div>

          <div
            onClick={() => setStatusFilter("OPEN")}
            className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition cursor-pointer group"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Awaiting Triage
              </span>
              <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center group-hover:scale-105 transition">
                <Clock className="w-5 h-5" />
              </div>
            </div>
            <p className="text-2xl font-black text-blue-600">{metrics.open}</p>
            <p className="text-[11px] text-slate-500 mt-1">Pending initial review</p>
          </div>

          <div
            onClick={() => setStatusFilter("IN_PROGRESS")}
            className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition cursor-pointer group"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                In Progress
              </span>
              <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center group-hover:scale-105 transition">
                <AlertTriangle className="w-5 h-5" />
              </div>
            </div>
            <p className="text-2xl font-black text-amber-600">{metrics.inProgress}</p>
            <p className="text-[11px] text-slate-500 mt-1">Actively investigating</p>
          </div>

          <div
            onClick={() => setStatusFilter("RESOLVED")}
            className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition cursor-pointer group"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Resolved & Closed
              </span>
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:scale-105 transition">
                <CheckCircle2 className="w-5 h-5" />
              </div>
            </div>
            <p className="text-2xl font-black text-emerald-600">{metrics.resolved}</p>
            <p className="text-[11px] text-slate-500 mt-1">Successfully completed</p>
          </div>
        </div>

        {/* Search & Filters */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative w-full md:w-96">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              placeholder="Search by ticket title, description, or customer..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="block w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-slate-50 focus:bg-white rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-hidden transition"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            {/* Status Filter */}
            <div className="flex items-center gap-1.5">
              <Filter className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-xs font-semibold text-slate-600">Status:</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="text-xs bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 font-medium text-slate-700 focus:outline-hidden focus:border-blue-500"
              >
                <option value="ALL">All Statuses ({ticketsList.length})</option>
                <option value="OPEN">Open ({metrics.open})</option>
                <option value="IN_PROGRESS">In Progress ({metrics.inProgress})</option>
                <option value="RESOLVED">Resolved ({metrics.resolved})</option>
                <option value="CLOSED">Closed</option>
              </select>
            </div>

            {/* Priority Filter */}
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-semibold text-slate-600">Priority:</span>
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="text-xs bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 font-medium text-slate-700 focus:outline-hidden focus:border-blue-500"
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

        {/* Tickets Assigned Table */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">Your Assigned Tickets</h2>
              <p className="text-xs text-slate-500">
                Click on any ticket to view complete conversation details or update status
              </p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
              Showing {filteredTickets.length} of {ticketsList.length}
            </span>
          </div>

          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center text-slate-500">
              <RefreshCw className="w-8 h-8 animate-spin text-blue-600 mb-3" />
              <p className="text-sm font-medium">Fetching assigned tickets...</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-slate-50/80 text-slate-600 uppercase text-[11px] font-semibold border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-3.5">Ticket</th>
                    <th className="px-6 py-3.5">Customer</th>
                    <th className="px-6 py-3.5">Priority</th>
                    <th className="px-6 py-3.5">Current Status</th>
                    <th className="px-6 py-3.5">Status Action</th>
                    <th className="px-6 py-3.5 text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredTickets.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-16 text-center text-slate-400">
                        <Headphones className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                        <p className="font-semibold text-slate-600 text-sm">
                          No assigned tickets found
                        </p>
                        <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                          {ticketsList.length === 0
                            ? "You currently have no tickets assigned. New tickets assigned by administrators will appear here."
                            : "No tickets match your search or filter settings."}
                        </p>
                      </td>
                    </tr>
                  ) : (
                    filteredTickets.map((t) => {
                      const isUpdating = updatingTicketId === t.id;

                      return (
                        <tr key={t.id} className="hover:bg-slate-50/70 transition">
                          {/* Ticket Title & Desc */}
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
                            <div className="flex items-center gap-2">
                              <div className="w-6 h-6 rounded-md bg-slate-100 text-slate-600 font-bold flex items-center justify-center text-[10px]">
                                <User className="w-3.5 h-3.5" />
                              </div>
                              <span className="font-medium text-slate-800">
                                {t.customerName || `Customer #${t.customerId}`}
                              </span>
                            </div>
                          </td>

                          {/* Priority */}
                          <td className="px-6 py-4">
                            <span
                              className={`inline-flex items-center text-xs px-2.5 py-0.5 rounded-full border ${getPriorityBadge(
                                t.priority
                              )}`}
                            >
                              {t.priority}
                            </span>
                          </td>

                          {/* Status */}
                          <td className="px-6 py-4">
                            <span
                              className={`inline-flex items-center text-xs font-semibold px-2.5 py-0.5 rounded-full border ${getStatusBadge(
                                t.status
                              )}`}
                            >
                              {t.status}
                            </span>
                          </td>

                          {/* Quick Status Transition Dropdown */}
                          <td className="px-6 py-4">
                            <div className="inline-flex items-center gap-2">
                              <select
                                value={t.status}
                                disabled={isUpdating}
                                onChange={(e) => handleStatusChange(t.id, e.target.value)}
                                className="text-xs bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 font-medium text-slate-700 shadow-xs hover:border-slate-300 focus:outline-hidden focus:border-blue-500 disabled:opacity-50 cursor-pointer"
                              >
                                <option value="OPEN">OPEN</option>
                                <option value="IN_PROGRESS">IN_PROGRESS</option>
                                <option value="RESOLVED">RESOLVED</option>
                                <option value="CLOSED">CLOSED</option>
                              </select>
                              {isUpdating && (
                                <RefreshCw className="w-3.5 h-3.5 animate-spin text-blue-600" />
                              )}
                            </div>
                          </td>

                          {/* View Detail Action */}
                          <td className="px-6 py-4 text-right">
                            <button
                              onClick={() => setSelectedTicket(t)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg transition cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              Inspect
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      {/* Ticket Details Inspection Modal */}
      {selectedTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-100 max-w-2xl w-full overflow-hidden">
            {/* Modal Header */}
            <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="font-mono text-xs px-2 py-0.5 rounded-md bg-blue-500/20 text-blue-300 font-bold border border-blue-400/30">
                  #{selectedTicket.id}
                </span>
                <h3 className="font-bold text-base text-white">Ticket Resolution Details</h3>
              </div>
              <button
                onClick={() => setSelectedTicket(null)}
                className="text-slate-400 hover:text-white transition p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-6 text-sm">
              <div>
                <h4 className="text-lg font-bold text-slate-900">{selectedTicket.title}</h4>
                <div className="flex flex-wrap items-center gap-3 mt-2">
                  <span
                    className={`inline-flex items-center text-xs px-2.5 py-0.5 rounded-full border ${getPriorityBadge(
                      selectedTicket.priority
                    )}`}
                  >
                    Priority: {selectedTicket.priority}
                  </span>
                  <span
                    className={`inline-flex items-center text-xs font-semibold px-2.5 py-0.5 rounded-full border ${getStatusBadge(
                      selectedTicket.status
                    )}`}
                  >
                    Status: {selectedTicket.status}
                  </span>
                </div>
              </div>

              {/* Description */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/80">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1.5">
                  Issue Description
                </span>
                <p className="text-slate-800 whitespace-pre-wrap leading-relaxed text-sm">
                  {selectedTicket.description}
                </p>
              </div>

              {/* Metadata Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center gap-3">
                  <User className="w-4 h-4 text-slate-500" />
                  <div>
                    <span className="text-slate-500 font-medium block">Customer</span>
                    <span className="font-semibold text-slate-800">
                      {selectedTicket.customerName || `Customer #${selectedTicket.customerId}`}
                    </span>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center gap-3">
                  <Calendar className="w-4 h-4 text-slate-500" />
                  <div>
                    <span className="text-slate-500 font-medium block">Created Date</span>
                    <span className="font-semibold text-slate-800">
                      {selectedTicket.createdAt
                        ? new Date(selectedTicket.createdAt).toLocaleString()
                        : "N/A"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Status Update Quick Bar */}
              <div className="pt-4 border-t border-slate-100">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700 block mb-2.5">
                  Update Ticket Status:
                </span>
                <div className="flex flex-wrap gap-2">
                  {["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"].map((status) => {
                    const isCurrent = selectedTicket.status === status;
                    return (
                      <button
                        key={status}
                        type="button"
                        onClick={() => handleStatusChange(selectedTicket.id, status)}
                        className={`text-xs px-3.5 py-2 rounded-xl font-semibold border transition cursor-pointer flex items-center gap-1.5 ${
                          isCurrent
                            ? "bg-blue-600 text-white border-blue-600 shadow-xs"
                            : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                        }`}
                      >
                        {isCurrent && <Check className="w-3.5 h-3.5" />}
                        {status}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-100 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedTicket(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AgentDashboard;

