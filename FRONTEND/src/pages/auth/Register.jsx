import { useState, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { 
  User, 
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
  Ticket, 
  Clock 
} from "lucide-react";
import { authService } from "../../services/api";

const Register = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    agreeTerms: true,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
    if (errorMessage) setErrorMessage("");
  };

  // Password strength calculation
  const passwordStrength = useMemo(() => {
    const pwd = formData.password;
    if (!pwd) return { score: 0, label: "", color: "bg-slate-200" };

    let score = 0;
    if (pwd.length >= 6) score += 1;
    if (pwd.length >= 8) score += 1;
    if (/[A-Z]/.test(pwd) && /[a-z]/.test(pwd)) score += 1;
    if (/[0-9]/.test(pwd) || /[^A-Za-z0-9]/.test(pwd)) score += 1;

    switch (score) {
      case 1:
        return { score: 25, label: "Weak", color: "bg-rose-500", text: "text-rose-500" };
      case 2:
        return { score: 50, label: "Fair", color: "bg-amber-500", text: "text-amber-500" };
      case 3:
        return { score: 75, label: "Good", color: "bg-blue-500", text: "text-blue-500" };
      case 4:
        return { score: 100, label: "Strong", color: "bg-emerald-500", text: "text-emerald-500" };
      default:
        return { score: 0, label: "", color: "bg-slate-200", text: "text-slate-400" };
    }
  }, [formData.password]);

  const passwordsMatch = formData.confirmPassword
    ? formData.password === formData.confirmPassword
    : true;

  const validate = () => {
    if (!formData.name.trim()) {
      setErrorMessage("Please enter your full name.");
      return false;
    }
    if (!formData.email.trim()) {
      setErrorMessage("Please enter your email address.");
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email.trim())) {
      setErrorMessage("Please enter a valid email address (e.g. name@example.com).");
      return false;
    }
    if (!formData.password) {
      setErrorMessage("Please enter a password.");
      return false;
    }
    if (formData.password.length < 6) {
      setErrorMessage("Password must be at least 6 characters long.");
      return false;
    }
    if (formData.password !== formData.confirmPassword) {
      setErrorMessage("Passwords do not match. Please verify both password fields.");
      return false;
    }
    if (!formData.agreeTerms) {
      setErrorMessage("You must accept the terms of service to create an account.");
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
      await authService.register({
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
      });

      setSuccessMessage("Account created successfully! Redirecting you to sign in...");

      setTimeout(() => {
        navigate("/login", {
          state: {
            registeredMessage: "Account created successfully! Please sign in with your credentials.",
          },
        });
      }, 1200);
    } catch (err) {
      if (err.response?.data?.message) {
        setErrorMessage(err.response.data.message);
      } else if (err.response?.status === 409) {
        setErrorMessage("An account with this email address already exists.");
      } else if (!err.response) {
        setErrorMessage("Cannot connect to server. Please check your backend connection.");
      } else {
        setErrorMessage("An error occurred during registration. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-900 via-slate-800 to-indigo-950 flex items-center justify-center p-4 sm:p-6 lg:p-8">
      {/* Background Decorative Blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-indigo-500/15 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-blue-500/15 rounded-full blur-3xl"></div>
      </div>

      <div className="relative w-full max-w-5xl bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-slate-100 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left Branding / Information Panel */}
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
                Start managing tickets with ease.
              </h2>
              <p className="text-sm text-indigo-100/90 leading-relaxed">
                Create your customer account to submit queries, track real-time resolution progress, and collaborate directly with assigned agents.
              </p>
            </div>

            <div className="space-y-3.5 pt-4">
              <div className="flex items-start gap-3 text-sm text-indigo-100">
                <div className="p-1 rounded-md bg-white/10 text-emerald-300 mt-0.5">
                  <Ticket className="w-4 h-4" />
                </div>
                <span>Create and track support tickets with customizable priorities</span>
              </div>
              <div className="flex items-start gap-3 text-sm text-indigo-100">
                <div className="p-1 rounded-md bg-white/10 text-emerald-300 mt-0.5">
                  <Clock className="w-4 h-4" />
                </div>
                <span>Real-time resolution updates and full ticket history</span>
              </div>
              <div className="flex items-start gap-3 text-sm text-indigo-100">
                <div className="p-1 rounded-md bg-white/10 text-emerald-300 mt-0.5">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <span>Enterprise grade encryption for all user communications</span>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-white/15">
            <p className="text-xs text-indigo-200">
              Already registered? Sign in to resume ticket tracking.
            </p>
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 mt-2 text-xs font-semibold text-white bg-white/15 hover:bg-white/25 px-3 py-1.5 rounded-lg border border-white/20 transition cursor-pointer"
            >
              Go to Sign In <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="lg:col-span-7 p-8 sm:p-10 lg:p-12 flex flex-col justify-center">
          <div className="w-full max-w-md mx-auto">
            {/* Header */}
            <div className="mb-6">
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                Create an account
              </h2>
              <p className="text-sm text-slate-500 mt-1.5">
                Fill in your details below to set up your support portal profile.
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
                  <p className="font-medium">Registration Error</p>
                  <p className="mt-0.5 text-xs text-rose-700 leading-relaxed">{errorMessage}</p>
                </div>
              </div>
            )}

            {/* Register Form */}
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {/* Name Field */}
              <div>
                <label 
                  htmlFor="register-name" 
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5"
                >
                  Full Name
                </label>
                <div className="relative rounded-xl shadow-xs">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <User className="w-5 h-5" />
                  </div>
                  <input
                    id="register-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    required
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="e.g. Sarah Jenkins"
                    disabled={loading}
                    className="block w-full pl-10 pr-3 py-2.5 text-slate-900 text-sm bg-slate-50/70 hover:bg-slate-50 focus:bg-white rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-hidden transition duration-150 disabled:bg-slate-100 disabled:cursor-not-allowed"
                  />
                </div>
              </div>

              {/* Email Field */}
              <div>
                <label 
                  htmlFor="register-email" 
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5"
                >
                  Email Address
                </label>
                <div className="relative rounded-xl shadow-xs">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Mail className="w-5 h-5" />
                  </div>
                  <input
                    id="register-email"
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
                    htmlFor="register-password" 
                    className="block text-xs font-semibold uppercase tracking-wider text-slate-700"
                  >
                    Password
                  </label>
                  {formData.password && (
                    <span className={`text-xs font-semibold ${passwordStrength.text}`}>
                      {passwordStrength.label}
                    </span>
                  )}
                </div>
                <div className="relative rounded-xl shadow-xs">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-5 h-5" />
                  </div>
                  <input
                    id="register-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    required
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="At least 6 characters"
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

                {/* Password Strength Bar */}
                {formData.password && (
                  <div className="mt-2 w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${passwordStrength.color}`}
                      style={{ width: `${passwordStrength.score}%` }}
                    ></div>
                  </div>
                )}
              </div>

              {/* Confirm Password Field */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label 
                    htmlFor="register-confirm-password" 
                    className="block text-xs font-semibold uppercase tracking-wider text-slate-700"
                  >
                    Confirm Password
                  </label>
                  {!passwordsMatch && formData.confirmPassword && (
                    <span className="text-xs text-rose-600 font-medium">Passwords don't match</span>
                  )}
                </div>
                <div className="relative rounded-xl shadow-xs">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-5 h-5" />
                  </div>
                  <input
                    id="register-confirm-password"
                    name="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    autoComplete="new-password"
                    required
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder="Re-enter password"
                    disabled={loading}
                    className={`block w-full pl-10 pr-10 py-2.5 text-slate-900 text-sm bg-slate-50/70 hover:bg-slate-50 focus:bg-white rounded-xl border ${
                      !passwordsMatch && formData.confirmPassword
                        ? "border-rose-400 focus:border-rose-500 focus:ring-rose-200"
                        : "border-slate-200 focus:border-indigo-500 focus:ring-indigo-200"
                    } outline-hidden transition duration-150 disabled:bg-slate-100 disabled:cursor-not-allowed`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    tabIndex={-1}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 transition focus:outline-hidden"
                    title={showConfirmPassword ? "Hide password" : "Show password"}
                  >
                    {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              {/* Terms Checkbox */}
              <div className="flex items-start pt-1">
                <input
                  id="agree-terms"
                  name="agreeTerms"
                  type="checkbox"
                  checked={formData.agreeTerms}
                  onChange={handleChange}
                  className="h-4 w-4 mt-0.5 rounded-sm border-slate-300 text-indigo-600 focus:ring-indigo-500 accent-indigo-600 cursor-pointer"
                />
                <label 
                  htmlFor="agree-terms" 
                  className="ml-2 block text-xs text-slate-600 cursor-pointer leading-snug"
                >
                  I agree to the{" "}
                  <span className="text-indigo-600 hover:underline cursor-pointer">Terms of Service</span>{" "}
                  and{" "}
                  <span className="text-indigo-600 hover:underline cursor-pointer">Privacy Policy</span>.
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
                    <span>Creating your account...</span>
                  </>
                ) : (
                  <>
                    <span>Create Account</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            {/* Bottom link to Login */}
            <div className="mt-6 pt-5 border-t border-slate-100 text-center">
              <p className="text-sm text-slate-600">
                Already have an account?{" "}
                <Link
                  to="/login"
                  className="font-semibold text-indigo-600 hover:text-indigo-700 hover:underline transition"
                >
                  Sign in instead
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;

