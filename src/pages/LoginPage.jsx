import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate, Link } from "react-router-dom";
import { showToast } from "../utils/toast";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login, loginWithGoogle, resetPassword } = useAuth();
  const navigate = useNavigate();

  const getErrorMessage = (code) => {
    const errors = {
      "auth/user-not-found": "No account found with this email",
      "auth/wrong-password": "Incorrect password. Try again",
      "auth/invalid-email": "Please enter a valid email address",
      "auth/too-many-requests": "Too many attempts. Please try later",
      "auth/user-disabled": "This account has been disabled",
      "auth/invalid-credential": "Invalid email or password",
      "auth/network-request-failed": "Network error. Check your connection",
    };
    return errors[code] || "Login failed. Please try again";
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!email || !password) { showToast("Please fill all fields", "error"); return; }
    setLoading(true);
    try {
      await login(email, password);
      showToast("Welcome back! 🎉");
      navigate("/home");
    } catch (err) {
      showToast(getErrorMessage(err.code), "error");
    }
    setLoading(false);
  };

  const handleGoogle = async () => {
    setLoading(true);
    try {
      await loginWithGoogle();
      showToast("Welcome! 🎉");
      navigate("/home");
    } catch (err) {
      showToast(getErrorMessage(err.code), "error");
    }
    setLoading(false);
  };

  const handleForgotPassword = async () => {
    if (!email) { showToast("Enter your email first", "warn"); return; }
    try {
      await resetPassword(email);
      showToast("Reset email sent! Check your inbox");
    } catch (err) {
      showToast(getErrorMessage(err.code), "error");
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "#FFF8F0", display: "flex", alignItems: "center", justifyContent: "center", padding: "20px", animation: "fadeIn 0.6s ease-out" }}>
      {/* Loading Overlay */}
      {loading && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(26,18,8,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100, backdropFilter: "blur(4px)" }}>
          <div style={{ width: 48, height: 48, border: "4px solid #C4531A", borderTopColor: "transparent", borderRadius: "50%", animation: "spin-slow 1s linear infinite" }} />
        </div>
      )}

      <div style={{ width: "100%", maxWidth: 420, textAlign: "center" }}>
        {/* Logo */}
        <div style={{ marginBottom: 8 }}>
          <span style={{ fontSize: 48 }}>✈️</span>
        </div>
        <h1 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: 42, fontWeight: 800, color: "#1A1208", margin: "0 0 4px 0" }}>
          Wandr
        </h1>
        <p style={{ color: "#8B7355", fontSize: 16, marginBottom: 36, fontWeight: 500 }}>
          Plan your perfect adventure
        </p>

        {/* Form */}
        <form onSubmit={handleLogin} style={{ textAlign: "left" }}>
          {/* Email */}
          <div style={{ position: "relative", marginBottom: 20 }}>
            <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#5C4A32", marginBottom: 6 }}>Email</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="you@example.com"
              style={{ width: "100%", padding: "14px 16px", borderRadius: 12, border: "1.5px solid #D4C4A8", background: "#fff", fontSize: 15, color: "#1A1208", outline: "none", transition: "all 0.3s", boxSizing: "border-box" }}
              onFocus={e => e.target.style.borderColor = "#C4531A"}
              onBlur={e => e.target.style.borderColor = "#D4C4A8"}
            />
          </div>

          {/* Password */}
          <div style={{ position: "relative", marginBottom: 12 }}>
            <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#5C4A32", marginBottom: 6 }}>Password</label>
            <div style={{ position: "relative" }}>
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                style={{ width: "100%", padding: "14px 48px 14px 16px", borderRadius: 12, border: "1.5px solid #D4C4A8", background: "#fff", fontSize: 15, color: "#1A1208", outline: "none", transition: "all 0.3s", boxSizing: "border-box" }}
                onFocus={e => e.target.style.borderColor = "#C4531A"}
                onBlur={e => e.target.style.borderColor = "#D4C4A8"}
              />
              <button type="button" onClick={() => setShowPassword(!showPassword)}
                style={{ position: "absolute", right: 14, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", fontSize: 18, color: "#8B7355" }}>
                {showPassword ? "🙈" : "👁️"}
              </button>
            </div>
          </div>

          {/* Remember + Forgot */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
            <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "#5C4A32", cursor: "pointer" }}>
              <input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)}
                style={{ accentColor: "#C4531A", width: 16, height: 16 }} />
              Remember me
            </label>
            <button type="button" onClick={handleForgotPassword}
              style={{ background: "none", border: "none", color: "#C4531A", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
              Forgot Password?
            </button>
          </div>

          {/* Login Button */}
          <button type="submit" disabled={loading}
            style={{ width: "100%", height: 48, borderRadius: 12, background: "#C4531A", color: "#fff", fontSize: 16, fontWeight: 700, border: "none", cursor: "pointer", transition: "all 0.3s", boxShadow: "0 4px 16px rgba(196,83,26,0.3)" }}
            onMouseEnter={e => { e.target.style.background = "#A8441A"; e.target.style.transform = "translateY(-1px)"; }}
            onMouseLeave={e => { e.target.style.background = "#C4531A"; e.target.style.transform = "translateY(0)"; }}>
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        {/* Divider */}
        <div style={{ display: "flex", alignItems: "center", gap: 16, margin: "24px 0" }}>
          <div style={{ flex: 1, height: 1, background: "#D4C4A8" }} />
          <span style={{ fontSize: 13, color: "#8B7355", fontWeight: 500 }}>or continue with</span>
          <div style={{ flex: 1, height: 1, background: "#D4C4A8" }} />
        </div>

        {/* Google Button */}
        <button onClick={handleGoogle} disabled={loading}
          style={{ width: "100%", height: 48, borderRadius: 12, background: "#fff", color: "#1A1208", fontSize: 15, fontWeight: 600, border: "1.5px solid #D4C4A8", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 10, transition: "all 0.3s" }}
          onMouseEnter={e => { e.target.style.borderColor = "#C4531A"; e.target.style.background = "#FFFDF8"; }}
          onMouseLeave={e => { e.target.style.borderColor = "#D4C4A8"; e.target.style.background = "#fff"; }}>
          <svg width="20" height="20" viewBox="0 0 24 24">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
          </svg>
          Sign in with Google
        </button>

        {/* Register Link */}
        <p style={{ marginTop: 28, fontSize: 14, color: "#5C4A32" }}>
          Don't have an account?{" "}
          <Link to="/register" style={{ color: "#C4531A", fontWeight: 700, textDecoration: "none" }}>
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}
