import { useState, useEffect, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  LifeBuoy,
  Plus,
  Ticket,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Search,
  Filter,
  RefreshCw,
  LogOut,
  Eye,
  AlertCircle,
  X,
  Calendar,
  User,
  ShieldCheck,
  Headphones,
  Send,
  MessageSquare,
  FileText,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { ticketService } from "../../services/api";

const CustomerDashboard = () => {
  const { user, logout, isAdmin, isAgent } = useAuth();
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

  // Create Ticket Modal State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [createFormData, setCreateFormData] = useState({
    title: "",
    description: "",
    priority: "MEDIUM",
  });
  const [createSubmitting, setCreateSubmitting] = useState(false);
  const [createError, setCreateError] = useState("");

  // Inspect Ticket Modal State
  const [selectedTicket, setSelectedTicket] = useState(null);

  const showToast = (message, type = "success") => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(null);
    }, 4000);
  };

  useEffect(() => {
    let ignore = false;

    const loadCustomerTickets = async () => {
      try {
        const data = await ticketService.getTickets();
        if (!ignore) {
          setTicketsList(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (!ignore) {
          console.error("Error fetching tickets:", err);
          setErrorMessage(
            "Unable to retrieve your tickets. Please check that the backend server is running."
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadCustomerTickets();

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
      showToast("Tickets refreshed successfully");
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

  // Create Ticket Handler
  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    setCreateError("");

    if (!createFormData.title.trim()) {
      setCreateError("Please provide a title for your support request.");
      return;
    }
    if (createFormData.title.trim().length > 200) {
      setCreateError("Title must not exceed 200 characters.");
      return;
    }
    if (!createFormData.description.trim()) {
      setCreateError("Please describe the issue or question in detail.");
      return;
    }

    setCreateSubmitting(true);
    try {
      const newTicket = await ticketService.createTicket({
        title: createFormData.title.trim(),
        description: createFormData.description.trim(),
        priority: createFormData.priority,
      });

      setTicketsList((prev) => [newTicket, ...prev]);
      setIsCreateModalOpen(false);
      setCreateFormData({
        title: "",
        description: "",
        priority: "MEDIUM",
      });
      showToast(`Support Ticket #${newTicket.id} created successfully!`);
    } catch (err) {
      console.error("Create ticket error:", err);
      setCreateError(
        err.response?.data?.message || "Failed to create support ticket. Please try again."
      );
    } finally {
      setCreateSubmitting(false);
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
    const critical = ticketsList.filter(
      (t) => t.priority === "CRITICAL" || t.priority === "HIGH"
    ).length;

    return { total, open, inProgress, resolved, critical };
  }, [ticketsList]);

  // Filtered tickets
  const filteredTickets = useMemo(() => {
    return ticketsList.filter((t) => {
      const matchesSearch =
        (t.title && t.title.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (t.description && t.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (t.assignedAgentName &&
          t.assignedAgentName.toLowerCase().includes(searchQuery.toLowerCase())) ||
        String(t.id).includes(searchQuery);

      const matchesStatus = statusFilter === "ALL" || t.status === statusFilter;
      const matchesPriority = priorityFilter === "ALL" || t.priority === priorityFilter;

      return matchesSearch && matchesStatus && matchesPriority;
    });
  }, [ticketsList, searchQuery, statusFilter, priorityFilter]);

  const getPriorityBadge = (priority) => {
    switch (priority) {
      case "CRITICAL":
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
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Brand Logo & Name */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-sm">
              <LifeBuoy className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900 tracking-tight text-lg">DeskFlow</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700">
                  Customer Portal
                </span>
              </div>
              <p className="text-xs text-slate-500 hidden sm:block">Support & Ticket Management</p>
            </div>
          </div>

          {/* Right Action Controls */}
          <div className="flex items-center gap-3 sm:gap-4">
            {/* Admin Console shortcut if user has Admin role */}
            {isAdmin && (
              <Link
                to="/admin"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-purple-700 bg-purple-50 hover:bg-purple-100 border border-purple-200 rounded-xl transition"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Admin Console</span>
              </Link>
            )}

            {/* Agent Workspace shortcut if user has Agent role */}
            {isAgent && (
              <Link
                to="/agent"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-xl transition"
              >
                <Headphones className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Agent Workspace</span>
              </Link>
            )}

            {/* Create Ticket Primary CTA */}
            <button
              onClick={() => setIsCreateModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 rounded-xl shadow-xs transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>New Ticket</span>
            </button>

            {/* Refresh */}
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="p-2 text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200/80 rounded-xl transition cursor-pointer disabled:opacity-50"
              title="Refresh tickets"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin text-indigo-600" : ""}`} />
            </button>

            {/* Customer Profile Pill */}
            <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-slate-100 border border-slate-200">
              <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-700 font-semibold flex items-center justify-center text-xs">
                {user?.name ? user.name.slice(0, 2).toUpperCase() : "CU"}
              </div>
              <div className="text-left hidden sm:block">
                <p className="text-xs font-semibold text-slate-800 leading-tight">{user?.name}</p>
                <p className="text-[11px] text-slate-500 leading-tight">{user?.email}</p>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full border bg-emerald-100 text-emerald-700 border-emerald-200">
                {user?.role || "CUSTOMER"}
              </span>
            </div>

            {/* Logout */}
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-xl transition cursor-pointer"
              title="Sign out"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Error Alert */}
        {errorMessage && (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-semibold">Unable to Load Tickets</p>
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

        {/* Hero Welcome Banner */}
        <div className="bg-linear-to-r from-indigo-900 via-indigo-800 to-slate-900 text-white rounded-2xl p-6 sm:p-8 shadow-md relative overflow-hidden">
          <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-radial from-white/10 to-transparent pointer-events-none"></div>

          <div className="relative z-10 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs text-indigo-200 font-medium mb-3">
              <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />
              Customer Support Center
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Welcome back, {user?.name}!
            </h1>
            <p className="text-sm text-indigo-100/90 mt-2 leading-relaxed">
              Submit support tickets, track real-time resolution updates, and communicate directly
              with dedicated agents assigned to resolve your inquiries.
            </p>

            <div className="mt-5 flex flex-wrap gap-3">
              <button
                onClick={() => setIsCreateModalOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white text-indigo-900 font-semibold text-xs shadow-md hover:bg-indigo-50 transition cursor-pointer"
              >
                <Plus className="w-4 h-4 text-indigo-600" />
                Submit a Support Ticket
              </button>
            </div>
          </div>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <div
            onClick={() => setStatusFilter("ALL")}
            className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition cursor-pointer group"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Your Tickets
              </span>
              <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center group-hover:scale-105 transition">
                <Ticket className="w-5 h-5" />
              </div>
            </div>
            <p className="text-2xl font-black text-slate-900">{metrics.total}</p>
            <p className="text-[11px] text-slate-500 mt-1">Total submitted tickets</p>
          </div>

          <div
            onClick={() => setStatusFilter("OPEN")}
            className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition cursor-pointer group"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Open & Queued
              </span>
              <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center group-hover:scale-105 transition">
                <Clock className="w-5 h-5" />
              </div>
            </div>
            <p className="text-2xl font-black text-blue-600">{metrics.open}</p>
            <p className="text-[11px] text-slate-500 mt-1">Pending agent assignment</p>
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
            <p className="text-[11px] text-slate-500 mt-1">Being actively resolved</p>
          </div>

          <div
            onClick={() => setStatusFilter("RESOLVED")}
            className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition cursor-pointer group"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Resolved Tickets
              </span>
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:scale-105 transition">
                <CheckCircle2 className="w-5 h-5" />
              </div>
            </div>
            <p className="text-2xl font-black text-emerald-600">{metrics.resolved}</p>
            <p className="text-[11px] text-slate-500 mt-1">Successfully resolved</p>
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
              placeholder="Search by ticket title, description, or ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="block w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-slate-50 focus:bg-white rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-hidden transition"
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
                className="text-xs bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 font-medium text-slate-700 focus:outline-hidden focus:border-indigo-500"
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
                className="text-xs bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 font-medium text-slate-700 focus:outline-hidden focus:border-indigo-500"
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

        {/* Tickets List Table */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">Your Support Tickets</h2>
              <p className="text-xs text-slate-500">
                Track status and view updates from assigned technical agents
              </p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
              Showing {filteredTickets.length} of {ticketsList.length}
            </span>
          </div>

          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center text-slate-500">
              <RefreshCw className="w-8 h-8 animate-spin text-indigo-600 mb-3" />
              <p className="text-sm font-medium">Loading your support tickets...</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-slate-50/80 text-slate-600 uppercase text-[11px] font-semibold border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-3.5">Ticket</th>
                    <th className="px-6 py-3.5">Priority</th>
                    <th className="px-6 py-3.5">Status</th>
                    <th className="px-6 py-3.5">Assigned Agent</th>
                    <th className="px-6 py-3.5">Created Date</th>
                    <th className="px-6 py-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredTickets.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-16 text-center text-slate-400">
                        <Ticket className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                        <p className="font-semibold text-slate-600 text-sm">
                          {ticketsList.length === 0
                            ? "No support tickets submitted yet"
                            : "No tickets match your filter criteria"}
                        </p>
                        <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                          {ticketsList.length === 0
                            ? "Need assistance or have an issue? Submit a ticket and our support agents will respond promptly."
                            : "Try clearing your search query or adjusting your filters."}
                        </p>
                        {ticketsList.length === 0 && (
                          <button
                            onClick={() => setIsCreateModalOpen(true)}
                            className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition cursor-pointer"
                          >
                            <Plus className="w-4 h-4" />
                            Create Your First Ticket
                          </button>
                        )}
                      </td>
                    </tr>
                  ) : (
                    filteredTickets.map((t) => (
                      <tr key={t.id} className="hover:bg-slate-50/70 transition">
                        {/* Title & snippet */}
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

                        {/* Assigned Agent */}
                        <td className="px-6 py-4">
                          {t.assignedAgentName ? (
                            <div className="flex items-center gap-2">
                              <div className="w-6 h-6 rounded-md bg-blue-100 text-blue-700 font-bold flex items-center justify-center text-[10px]">
                                {t.assignedAgentName.slice(0, 2).toUpperCase()}
                              </div>
                              <span className="text-xs font-medium text-slate-700">
                                {t.assignedAgentName}
                              </span>
                            </div>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-xs text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-full">
                              <Clock className="w-3 h-3 text-slate-400" /> Awaiting Agent
                            </span>
                          )}
                        </td>

                        {/* Created Date */}
                        <td className="px-6 py-4 text-xs text-slate-500">
                          {t.createdAt ? new Date(t.createdAt).toLocaleDateString() : "Recent"}
                        </td>

                        {/* View action */}
                        <td className="px-6 py-4 text-right">
                          <button
                            onClick={() => setSelectedTicket(t)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-lg transition cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            View
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      {/* CREATE TICKET MODAL */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-100 max-w-lg w-full overflow-hidden">
            {/* Modal Header */}
            <div className="bg-indigo-600 text-white px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-indigo-200" />
                <h3 className="font-bold text-base text-white">Create New Support Ticket</h3>
              </div>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="text-indigo-200 hover:text-white transition p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleCreateSubmit} className="p-6 space-y-4" noValidate>
              {createError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <p>{createError}</p>
                </div>
              )}

              {/* Title */}
              <div>
                <label
                  htmlFor="ticket-title"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5"
                >
                  Ticket Subject / Title <span className="text-rose-500">*</span>
                </label>
                <input
                  id="ticket-title"
                  type="text"
                  required
                  placeholder="e.g. Cannot connect to VPN server from remote office"
                  value={createFormData.title}
                  onChange={(e) =>
                    setCreateFormData((prev) => ({ ...prev, title: e.target.value }))
                  }
                  className="block w-full px-3.5 py-2 text-xs sm:text-sm bg-slate-50 focus:bg-white rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-hidden transition"
                />
              </div>

              {/* Priority */}
              <div>
                <label
                  htmlFor="ticket-priority"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5"
                >
                  Urgency / Priority <span className="text-rose-500">*</span>
                </label>
                <select
                  id="ticket-priority"
                  value={createFormData.priority}
                  onChange={(e) =>
                    setCreateFormData((prev) => ({ ...prev, priority: e.target.value }))
                  }
                  className="block w-full px-3.5 py-2 text-xs sm:text-sm bg-slate-50 focus:bg-white rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-hidden transition cursor-pointer"
                >
                  <option value="LOW">Low — General inquiry, cosmetic question</option>
                  <option value="MEDIUM">Medium — Standard technical issue, normal business impact</option>
                  <option value="HIGH">High — Important functionality impaired</option>
                  <option value="CRITICAL">Critical — Complete blocker or system outage</option>
                </select>
              </div>

              {/* Description */}
              <div>
                <label
                  htmlFor="ticket-desc"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5"
                >
                  Detailed Description <span className="text-rose-500">*</span>
                </label>
                <textarea
                  id="ticket-desc"
                  rows={4}
                  required
                  placeholder="Please describe what happened, steps to reproduce, or error messages received..."
                  value={createFormData.description}
                  onChange={(e) =>
                    setCreateFormData((prev) => ({ ...prev, description: e.target.value }))
                  }
                  className="block w-full px-3.5 py-2 text-xs sm:text-sm bg-slate-50 focus:bg-white rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-hidden transition resize-y"
                />
              </div>

              {/* Modal Actions */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createSubmitting}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 rounded-xl shadow-xs transition disabled:opacity-50 cursor-pointer"
                >
                  {createSubmitting ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Submitting...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      <span>Submit Ticket</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* TICKET DETAILS INSPECT MODAL */}
      {selectedTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-100 max-w-2xl w-full overflow-hidden">
            {/* Modal Header */}
            <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="font-mono text-xs px-2 py-0.5 rounded-md bg-indigo-500/20 text-indigo-300 font-bold border border-indigo-400/30">
                  #{selectedTicket.id}
                </span>
                <h3 className="font-bold text-base text-white">Support Ticket Overview</h3>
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
                <div className="flex flex-wrap items-center gap-2.5 mt-2">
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

              {/* Visual Resolution Stepper */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/80">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-3">
                  Resolution Progress
                </span>
                <div className="grid grid-cols-4 gap-2 text-center text-xs">
                  <div className="p-2 rounded-lg bg-emerald-100 text-emerald-800 font-semibold border border-emerald-200">
                    1. Submitted
                  </div>
                  <div
                    className={`p-2 rounded-lg border font-semibold ${
                      selectedTicket.assignedAgentName
                        ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                        : "bg-slate-100 text-slate-400 border-slate-200"
                    }`}
                  >
                    2. Assigned
                  </div>
                  <div
                    className={`p-2 rounded-lg border font-semibold ${
                      selectedTicket.status === "IN_PROGRESS" ||
                      selectedTicket.status === "RESOLVED" ||
                      selectedTicket.status === "CLOSED"
                        ? "bg-amber-100 text-amber-800 border-amber-200"
                        : "bg-slate-100 text-slate-400 border-slate-200"
                    }`}
                  >
                    3. Working
                  </div>
                  <div
                    className={`p-2 rounded-lg border font-semibold ${
                      selectedTicket.status === "RESOLVED" || selectedTicket.status === "CLOSED"
                        ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                        : "bg-slate-100 text-slate-400 border-slate-200"
                    }`}
                  >
                    4. Resolved
                  </div>
                </div>
              </div>

              {/* Description */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/80">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1.5">
                  Your Problem Description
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
                    <span className="text-slate-500 font-medium block">Assigned Support Agent</span>
                    <span className="font-semibold text-slate-800">
                      {selectedTicket.assignedAgentName || "Currently awaiting agent assignment"}
                    </span>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center gap-3">
                  <Calendar className="w-4 h-4 text-slate-500" />
                  <div>
                    <span className="text-slate-500 font-medium block">Submission Date</span>
                    <span className="font-semibold text-slate-800">
                      {selectedTicket.createdAt
                        ? new Date(selectedTicket.createdAt).toLocaleString()
                        : "N/A"}
                    </span>
                  </div>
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

export default CustomerDashboard;

