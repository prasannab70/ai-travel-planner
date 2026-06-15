import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate, Link } from "react-router-dom";
import { showToast } from "../utils/toast";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [homeCity, setHomeCity] = useState("");
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const getStrength = () => {
    if (password.length === 0) return { level: 0, label: "", color: "transparent" };
    if (password.length < 6) return { level: 1, label: "Weak", color: "#e74c3c" };
    if (/[0-9]/.test(password) && password.length >= 6) {
      if (/[^A-Za-z0-9]/.test(password)) return { level: 3, label: "Strong", color: "#27ae60" };
      return { level: 2, label: "Medium", color: "#f1c40f" };
    }
    return { level: 1, label: "Weak", color: "#e74c3c" };
  };

  const strength = getStrength();
  const passwordsMatch = confirmPassword.length > 0 && password === confirmPassword;
  const passwordsDontMatch = confirmPassword.length > 0 && password !== confirmPassword;

  const getErrorMessage = (code) => {
    const errors = {
      "auth/email-already-in-use": "An account with this email already exists",
      "auth/invalid-email": "Please enter a valid email address",
      "auth/weak-password": "Password should be at least 6 characters",
      "auth/operation-not-allowed": "Email/password registration is not enabled",
      "auth/network-request-failed": "Network error. Check your connection",
    };
    return errors[code] || "Registration failed. Please try again";
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!name || !email || !password || !confirmPassword) { showToast("Please fill all required fields", "error"); return; }
    if (password !== confirmPassword) { showToast("Passwords don't match", "error"); return; }
    if (password.length < 6) { showToast("Password must be at least 6 characters", "error"); return; }
    if (!agreeTerms) { showToast("Please agree to Terms and Privacy Policy", "warn"); return; }

    setLoading(true);
    try {
      await register(email, password, name, homeCity, phone);
      showToast(`Welcome, ${name}! 🎉`);
      navigate("/home");
    } catch (err) {
      showToast(getErrorMessage(err.code), "error");
    }
    setLoading(false);
  };

  const inputStyle = { width: "100%", padding: "14px 16px", borderRadius: 12, border: "1.5px solid #D4C4A8", background: "#fff", fontSize: 15, color: "#1A1208", outline: "none", transition: "all 0.3s", boxSizing: "border-box" };

  return (
    <div style={{ minHeight: "100vh", background: "#FFF8F0", display: "flex", alignItems: "center", justifyContent: "center", padding: "20px", animation: "fadeIn 0.6s ease-out" }}>
      {loading && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(26,18,8,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100, backdropFilter: "blur(4px)" }}>
          <div style={{ width: 48, height: 48, border: "4px solid #C4531A", borderTopColor: "transparent", borderRadius: "50%", animation: "spin-slow 1s linear infinite" }} />
        </div>
      )}

      <div style={{ width: "100%", maxWidth: 420, textAlign: "center" }}>
        <div style={{ marginBottom: 8 }}><span style={{ fontSize: 48 }}>✈️</span></div>
        <h1 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: 36, fontWeight: 800, color: "#1A1208", margin: "0 0 4px 0" }}>Create Account</h1>
        <p style={{ color: "#8B7355", fontSize: 15, marginBottom: 28, fontWeight: 500 }}>Start planning your adventures</p>

        <form onSubmit={handleRegister} style={{ textAlign: "left" }}>
          {/* Full Name */}
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#5C4A32", marginBottom: 6 }}>Full Name *</label>
            <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="John Doe" style={inputStyle}
              onFocus={e => e.target.style.borderColor = "#C4531A"} onBlur={e => e.target.style.borderColor = "#D4C4A8"} />
          </div>

          {/* Email */}
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#5C4A32", marginBottom: 6 }}>Email *</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" style={inputStyle}
              onFocus={e => e.target.style.borderColor = "#C4531A"} onBlur={e => e.target.style.borderColor = "#D4C4A8"} />
          </div>

          {/* Password */}
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#5C4A32", marginBottom: 6 }}>Password *</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Min 6 characters" style={inputStyle}
              onFocus={e => e.target.style.borderColor = "#C4531A"} onBlur={e => e.target.style.borderColor = "#D4C4A8"} />
            {password.length > 0 && (
              <div style={{ marginTop: 8 }}>
                <div style={{ display: "flex", gap: 4, marginBottom: 4 }}>
                  {[1, 2, 3].map(i => (
                    <div key={i} style={{ flex: 1, height: 4, borderRadius: 2, background: i <= strength.level ? strength.color : "#E8DCC8", transition: "all 0.3s" }} />
                  ))}
                </div>
                <span style={{ fontSize: 11, fontWeight: 600, color: strength.color }}>{strength.label}</span>
              </div>
            )}
          </div>

          {/* Confirm Password */}
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#5C4A32", marginBottom: 6 }}>Confirm Password *</label>
            <div style={{ position: "relative" }}>
              <input type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} placeholder="Re-enter password"
                style={{ ...inputStyle, borderColor: passwordsDontMatch ? "#e74c3c" : passwordsMatch ? "#27ae60" : "#D4C4A8" }} />
              {confirmPassword.length > 0 && (
                <span style={{ position: "absolute", right: 14, top: "50%", transform: "translateY(-50%)", fontSize: 16 }}>
                  {passwordsMatch ? "✅" : "❌"}
                </span>
              )}
            </div>
          </div>

          {/* Phone (Optional) */}
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#5C4A32", marginBottom: 6 }}>Phone Number <span style={{ fontWeight: 400, color: "#8B7355" }}>(optional)</span></label>
            <input type="tel" value={phone} onChange={e => setPhone(e.target.value)} placeholder="+91 XXXXX XXXXX" style={inputStyle}
              onFocus={e => e.target.style.borderColor = "#C4531A"} onBlur={e => e.target.style.borderColor = "#D4C4A8"} />
          </div>

          {/* Home City */}
          <div style={{ marginBottom: 20 }}>
            <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#5C4A32", marginBottom: 6 }}>Home City</label>
            <input type="text" value={homeCity} onChange={e => setHomeCity(e.target.value)} placeholder="Your city for better recommendations" style={inputStyle}
              onFocus={e => e.target.style.borderColor = "#C4531A"} onBlur={e => e.target.style.borderColor = "#D4C4A8"} />
          </div>

          {/* Terms */}
          <label style={{ display: "flex", alignItems: "flex-start", gap: 10, marginBottom: 24, cursor: "pointer" }}>
            <input type="checkbox" checked={agreeTerms} onChange={e => setAgreeTerms(e.target.checked)}
              style={{ accentColor: "#C4531A", width: 18, height: 18, marginTop: 2, flexShrink: 0 }} />
            <span style={{ fontSize: 13, color: "#5C4A32", lineHeight: 1.5 }}>
              I agree to the <span style={{ color: "#C4531A", fontWeight: 600 }}>Terms of Service</span> and <span style={{ color: "#C4531A", fontWeight: 600 }}>Privacy Policy</span>
            </span>
          </label>

          {/* Create Account Button */}
          <button type="submit" disabled={loading}
            style={{ width: "100%", height: 48, borderRadius: 12, background: "#C4531A", color: "#fff", fontSize: 16, fontWeight: 700, border: "none", cursor: "pointer", transition: "all 0.3s", boxShadow: "0 4px 16px rgba(196,83,26,0.3)" }}
            onMouseEnter={e => { e.target.style.background = "#A8441A"; e.target.style.transform = "translateY(-1px)"; }}
            onMouseLeave={e => { e.target.style.background = "#C4531A"; e.target.style.transform = "translateY(0)"; }}>
            {loading ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        <p style={{ marginTop: 24, fontSize: 14, color: "#5C4A32" }}>
          Already have an account?{" "}
          <Link to="/login" style={{ color: "#C4531A", fontWeight: 700, textDecoration: "none" }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}
