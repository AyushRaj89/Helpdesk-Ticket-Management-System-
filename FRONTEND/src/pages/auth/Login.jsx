import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  ArrowRight, 
  AlertCircle, 
  CheckCircle2, 
  Loader2, 
  LifeBuoy, 
  ShieldCheck, 
  Headphones, 
  Sparkles 
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { authService } from "../../services/api";

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    email: localStorage.getItem("helpdesk_remember_email") || "",
    password: "",
    rememberMe: Boolean(localStorage.getItem("helpdesk_remember_email")),
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState(
    location.state?.registeredMessage || ""
  );

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
    if (errorMessage) setErrorMessage("");
  };

  const validate = () => {
    if (!formData.email.trim()) {
      setErrorMessage("Please enter your email address.");
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email.trim())) {
      setErrorMessage("Please provide a valid email address.");
      return false;
    }
    if (!formData.password) {
      setErrorMessage("Please enter your password.");
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const data = await authService.login({
        email: formData.email.trim(),
        password: formData.password,
      });

      if (formData.rememberMe) {
        localStorage.setItem("helpdesk_remember_email", formData.email.trim());
      } else {
        localStorage.removeItem("helpdesk_remember_email");
      }

      login(data);
      setSuccessMessage("Login successful! Redirecting to portal...");

      const fromPath = location.state?.from?.pathname;
      let targetPath = "/dashboard";

      if (data.role === "ADMIN") {
        targetPath = fromPath && fromPath.startsWith("/admin") ? fromPath : "/admin";
      } else if (data.role === "AGENT") {
        targetPath = fromPath && fromPath.startsWith("/agent") ? fromPath : "/agent";
      } else {
        targetPath = fromPath && !fromPath.startsWith("/admin") && !fromPath.startsWith("/agent")
          ? fromPath
          : "/dashboard";
      }
      
      setTimeout(() => {
        navigate(targetPath, { replace: true });
      }, 700);
    } catch (err) {
      if (err.response?.data?.message) {
        setErrorMessage(err.response.data.message);
      } else if (err.response?.status === 401) {
        setErrorMessage("Invalid email or password. Please verify your credentials.");
      } else if (!err.response) {
        setErrorMessage("Cannot connect to the server. Please ensure the backend is running at http://localhost:8080.");
      } else {
        setErrorMessage("An unexpected error occurred during login. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleQuickFill = (role, email, password) => {
    setFormData((prev) => ({
      ...prev,
      email,
      password,
    }));
    setErrorMessage("");
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-900 via-slate-800 to-indigo-950 flex items-center justify-center p-4 sm:p-6 lg:p-8">
      {/* Background Decorative Blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-indigo-500/15 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-blue-500/15 rounded-full blur-3xl"></div>
      </div>

      <div className="relative w-full max-w-5xl bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-slate-100 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left Branding / Features Panel */}
        <div className="lg:col-span-5 bg-linear-to-br from-indigo-600 via-indigo-700 to-slate-900 text-white p-8 lg:p-10 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute inset-0 bg-radial from-white/10 to-transparent opacity-30 pointer-events-none"></div>

          <div>
            <div className="flex items-center gap-3 mb-8">
              <div className="w-11 h-11 rounded-xl bg-white/15 flex items-center justify-center backdrop-blur-md border border-white/20 shadow-inner">
                <LifeBuoy className="w-6 h-6 text-indigo-200" />
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
                  DeskFlow <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-indigo-400/25 border border-indigo-300/30 text-indigo-100">PRO</span>
                </h1>
                <p className="text-xs text-indigo-200/80">Support & Ticket Management</p>
              </div>
            </div>

            <div className="space-y-4 my-8">
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight text-white">
                Empowering fast, seamless support resolution.
              </h2>
              <p className="text-sm text-indigo-100/90 leading-relaxed">
                Connect your customers with dedicated support agents and track issues in real-time with enterprise-grade SLA management.
              </p>
            </div>

            <div className="space-y-3.5 pt-4">
              <div className="flex items-start gap-3 text-sm text-indigo-100">
                <div className="p-1 rounded-md bg-white/10 text-emerald-300 mt-0.5">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <span>Role-based access control for Admins, Agents, and Customers</span>
              </div>
              <div className="flex items-start gap-3 text-sm text-indigo-100">
                <div className="p-1 rounded-md bg-white/10 text-emerald-300 mt-0.5">
                  <Headphones className="w-4 h-4" />
                </div>
                <span>Fast ticket assignment, prioritization & status workflows</span>
              </div>
              <div className="flex items-start gap-3 text-sm text-indigo-100">
                <div className="p-1 rounded-md bg-white/10 text-emerald-300 mt-0.5">
                  <Sparkles className="w-4 h-4" />
                </div>
                <span>Secure token-based authentication and session safety</span>
              </div>
            </div>
          </div>

          {/* Quick Demo Test Accounts Helper */}
          <div className="mt-8 pt-6 border-t border-white/15">
            <p className="text-xs font-semibold text-indigo-200 uppercase tracking-wider mb-2.5">
              Quick Test Autofill
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => handleQuickFill("Customer", "customer@helpdesk.com", "password123")}
                className="text-xs px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 transition border border-white/15 text-indigo-100 font-medium cursor-pointer"
                title="Fill Customer credentials"
              >
                Customer
              </button>
              <button
                type="button"
                onClick={() => handleQuickFill("Agent", "agent@helpdesk.com", "password123")}
                className="text-xs px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 transition border border-white/15 text-indigo-100 font-medium cursor-pointer"
                title="Fill Agent credentials"
              >
                Agent
              </button>
              <button
                type="button"
                onClick={() => handleQuickFill("Admin", "admin@helpdesk.com", "admin123")}
                className="text-xs px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 transition border border-white/15 text-indigo-100 font-medium cursor-pointer"
                title="Fill Admin credentials"
              >
                Admin
              </button>
            </div>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="lg:col-span-7 p-8 sm:p-10 lg:p-12 flex flex-col justify-center">
          <div className="w-full max-w-md mx-auto">
            {/* Header */}
            <div className="mb-8">
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                Welcome back
              </h2>
              <p className="text-sm text-slate-500 mt-1.5">
                Sign in with your credentials to access your support dashboard.
              </p>
            </div>

            {/* Success Alert Banner */}
            {successMessage && (
              <div className="mb-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-start gap-3 animate-fade-in">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <p className="leading-snug">{successMessage}</p>
              </div>
            )}

            {/* Error Alert Banner */}
            {errorMessage && (
              <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-start gap-3 animate-fade-in">
                <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="font-medium">Authentication Failed</p>
                  <p className="mt-0.5 text-xs text-rose-700 leading-relaxed">{errorMessage}</p>
                </div>
              </div>
            )}

            {/* Login Form */}
            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              {/* Email Field */}
              <div>
                <label 
                  htmlFor="login-email" 
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5"
                >
                  Email Address
                </label>
                <div className="relative rounded-xl shadow-xs">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Mail className="w-5 h-5" />
                  </div>
                  <input
                    id="login-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="name@example.com"
                    disabled={loading}
                    className="block w-full pl-10 pr-3 py-2.5 text-slate-900 text-sm bg-slate-50/70 hover:bg-slate-50 focus:bg-white rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-hidden transition duration-150 disabled:bg-slate-100 disabled:cursor-not-allowed"
                  />
                </div>
              </div>

              {/* Password Field */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label 
                    htmlFor="login-password" 
                    className="block text-xs font-semibold uppercase tracking-wider text-slate-700"
                  >
                    Password
                  </label>
                  <span className="text-xs text-indigo-600 hover:text-indigo-700 cursor-pointer font-medium hover:underline">
                    Forgot password?
                  </span>
                </div>
                <div className="relative rounded-xl shadow-xs">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-5 h-5" />
                  </div>
                  <input
                    id="login-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                    disabled={loading}
                    className="block w-full pl-10 pr-10 py-2.5 text-slate-900 text-sm bg-slate-50/70 hover:bg-slate-50 focus:bg-white rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-hidden transition duration-150 disabled:bg-slate-100 disabled:cursor-not-allowed"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    tabIndex={-1}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 transition focus:outline-hidden"
                    title={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              {/* Remember Me Option */}
              <div className="flex items-center">
                <input
                  id="remember-me"
                  name="rememberMe"
                  type="checkbox"
                  checked={formData.rememberMe}
                  onChange={handleChange}
                  className="h-4 w-4 rounded-sm border-slate-300 text-indigo-600 focus:ring-indigo-500 accent-indigo-600 cursor-pointer"
                />
                <label 
                  htmlFor="remember-me" 
                  className="ml-2 block text-xs font-medium text-slate-600 cursor-pointer"
                >
                  Remember my email on this device
                </label>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 py-3 px-4 rounded-xl font-semibold text-sm text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 shadow-md hover:shadow-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-all duration-150 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Signing in...</span>
                  </>
                ) : (
                  <>
                    <span>Sign In</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            {/* Bottom link to Register */}
            <div className="mt-8 pt-6 border-t border-slate-100 text-center">
              <p className="text-sm text-slate-600">
                Don't have an account yet?{" "}
                <Link
                  to="/register"
                  className="font-semibold text-indigo-600 hover:text-indigo-700 hover:underline transition"
                >
                  Create an account
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;

