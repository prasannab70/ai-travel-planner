import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { showToast } from "../utils/toast";
import { db } from "../firebase/config";
import { collection, getDocs, deleteDoc, doc } from "firebase/firestore";
import { updatePassword, deleteUser, EmailAuthProvider, reauthenticateWithCredential } from "firebase/auth";

export default function ProfilePage() {
  const { currentUser, userProfile, logout } = useAuth();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [trips, setTrips] = useState([]);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [changePass, setChangePass] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [oldPassword, setOldPassword] = useState("");

  useEffect(() => {
    if (currentUser) loadTrips();
  }, [currentUser]);

  const loadTrips = async () => {
    try {
      const tripsRef = collection(db, "users", currentUser.uid, "trips");
      const snap = await getDocs(tripsRef);
      setTrips(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    } catch (e) {
      console.warn("Could not load trips:", e.message);
    }
  };

  const handleLogout = async () => {
    await logout();
    showToast("Logged out");
    navigate("/login");
  };

  const handleChangePassword = async () => {
    if (!newPassword || newPassword.length < 6) { showToast("Password must be at least 6 characters", "error"); return; }
    try {
      const credential = EmailAuthProvider.credential(currentUser.email, oldPassword);
      await reauthenticateWithCredential(currentUser, credential);
      await updatePassword(currentUser, newPassword);
      showToast("Password updated! ✅");
      setChangePass(false);
      setNewPassword("");
      setOldPassword("");
    } catch (err) {
      showToast("Failed to update password: " + err.message, "error");
    }
  };

  const handleDeleteAccount = async () => {
    try {
      await deleteUser(currentUser);
      showToast("Account deleted");
      navigate("/login");
    } catch (err) {
      showToast("Please re-login and try again", "error");
    }
  };

  const name = currentUser?.displayName || userProfile?.name || "User";
  const initial = name.charAt(0).toUpperCase();
  const memberSince = userProfile?.createdAt ? new Date(userProfile.createdAt).toLocaleDateString("en-IN", { year: "numeric", month: "long" }) : "Recently";

  const cardStyle = { background: "#fff", borderRadius: 16, padding: 20, border: "1px solid #E8DCC8", marginBottom: 16 };

  return (
    <div style={{ minHeight: "100vh", background: "#FFF8F0", padding: "20px", paddingTop: 80 }}>
      <div style={{ maxWidth: 600, margin: "0 auto" }}>
        {/* Avatar */}
        <div style={{ textAlign: "center", marginBottom: 24 }}>
          <div style={{ width: 80, height: 80, borderRadius: "50%", background: "#C4531A", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32, fontWeight: 700, fontFamily: "'Playfair Display', serif", margin: "0 auto 12px" }}>
            {initial}
          </div>
          <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 28, fontWeight: 700, color: "#1A1208", margin: 0 }}>{name}</h1>
          <p style={{ color: "#8B7355", fontSize: 14, marginTop: 4 }}>{currentUser?.email}</p>
        </div>

        {/* Info Card */}
        <div style={cardStyle}>
          <h3 style={{ fontSize: 16, fontWeight: 700, color: "#1A1208", marginBottom: 16 }}>📋 Profile Info</h3>
          <div style={{ display: "grid", gap: 12 }}>
            {[
              { label: "Name", value: name },
              { label: "Email", value: currentUser?.email },
              { label: "Home City", value: userProfile?.homeCity || "Not set" },
              { label: "Phone", value: userProfile?.phone || "Not set" },
              { label: "Member Since", value: memberSince },
            ].map((item, i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid #F0E6D6" }}>
                <span style={{ fontSize: 13, color: "#8B7355", fontWeight: 500 }}>{item.label}</span>
                <span style={{ fontSize: 13, color: "#1A1208", fontWeight: 600 }}>{item.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, marginBottom: 16 }}>
          {[
            { label: "Total Trips", value: trips.length || userProfile?.totalTrips || 0, emoji: "🗺️" },
            { label: "Cities", value: trips.reduce((a, t) => a + (t.tripData?.destinations?.length || 1), 0), emoji: "🏙️" },
            { label: "Budget Planned", value: "₹" + trips.reduce((a, t) => a + (Number(t.budget) || 0), 0).toLocaleString(), emoji: "💰" },
          ].map((s, i) => (
            <div key={i} style={{ background: "#fff", borderRadius: 14, padding: 16, textAlign: "center", border: "1px solid #E8DCC8" }}>
              <div style={{ fontSize: 24, marginBottom: 6 }}>{s.emoji}</div>
              <div style={{ fontSize: 20, fontWeight: 700, color: "#C4531A" }}>{s.value}</div>
              <div style={{ fontSize: 11, color: "#8B7355", fontWeight: 500, marginTop: 2 }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* My Trips */}
        {trips.length > 0 && (
          <div style={cardStyle}>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: "#1A1208", marginBottom: 12 }}>🗂️ My Trips</h3>
            <div style={{ display: "grid", gap: 8 }}>
              {trips.map((trip, i) => (
                <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: 12, borderRadius: 10, background: "#FFFDF8", border: "1px solid #F0E6D6" }}>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 600, color: "#1A1208" }}>{trip.destination || "Trip"}</div>
                    <div style={{ fontSize: 11, color: "#8B7355" }}>{trip.days} days • ₹{Number(trip.budget || 0).toLocaleString()}</div>
                  </div>
                  <div style={{ fontSize: 11, color: "#8B7355" }}>{trip.createdAt ? new Date(trip.createdAt).toLocaleDateString() : ""}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Change Password */}
        {changePass && (
          <div style={cardStyle}>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: "#1A1208", marginBottom: 12 }}>🔑 Change Password</h3>
            <input type="password" placeholder="Current password" value={oldPassword} onChange={e => setOldPassword(e.target.value)}
              style={{ width: "100%", padding: "12px 14px", borderRadius: 10, border: "1.5px solid #D4C4A8", background: "#fff", marginBottom: 10, fontSize: 14, outline: "none", boxSizing: "border-box" }} />
            <input type="password" placeholder="New password" value={newPassword} onChange={e => setNewPassword(e.target.value)}
              style={{ width: "100%", padding: "12px 14px", borderRadius: 10, border: "1.5px solid #D4C4A8", background: "#fff", marginBottom: 12, fontSize: 14, outline: "none", boxSizing: "border-box" }} />
            <div style={{ display: "flex", gap: 8 }}>
              <button onClick={handleChangePassword} style={{ flex: 1, padding: "10px", borderRadius: 10, background: "#C4531A", color: "#fff", border: "none", fontWeight: 600, cursor: "pointer" }}>Update</button>
              <button onClick={() => setChangePass(false)} style={{ flex: 1, padding: "10px", borderRadius: 10, background: "#E8DCC8", color: "#5C4A32", border: "none", fontWeight: 600, cursor: "pointer" }}>Cancel</button>
            </div>
          </div>
        )}

        {/* Delete Account Confirmation */}
        {showDeleteConfirm && (
          <div style={{ ...cardStyle, border: "2px solid #e74c3c" }}>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: "#e74c3c", marginBottom: 8 }}>⚠️ Delete Account</h3>
            <p style={{ fontSize: 13, color: "#5C4A32", marginBottom: 16 }}>This action is permanent and cannot be undone. All your data will be lost.</p>
            <div style={{ display: "flex", gap: 8 }}>
              <button onClick={handleDeleteAccount} style={{ flex: 1, padding: "10px", borderRadius: 10, background: "#e74c3c", color: "#fff", border: "none", fontWeight: 600, cursor: "pointer" }}>Delete Forever</button>
              <button onClick={() => setShowDeleteConfirm(false)} style={{ flex: 1, padding: "10px", borderRadius: 10, background: "#E8DCC8", color: "#5C4A32", border: "none", fontWeight: 600, cursor: "pointer" }}>Cancel</button>
            </div>
          </div>
        )}

        {/* Actions */}
        <div style={{ display: "grid", gap: 10, marginTop: 8 }}>
          {!changePass && (
            <button onClick={() => setChangePass(true)} style={{ width: "100%", padding: 14, borderRadius: 12, background: "#fff", color: "#5C4A32", border: "1.5px solid #D4C4A8", fontWeight: 600, fontSize: 14, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
              🔑 Change Password
            </button>
          )}
          <button onClick={handleLogout} style={{ width: "100%", padding: 14, borderRadius: 12, background: "#C4531A", color: "#fff", border: "none", fontWeight: 700, fontSize: 14, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
            🚪 Logout
          </button>
          {!showDeleteConfirm && (
            <button onClick={() => setShowDeleteConfirm(true)} style={{ width: "100%", padding: 14, borderRadius: 12, background: "transparent", color: "#e74c3c", border: "1.5px solid #e74c3c", fontWeight: 600, fontSize: 14, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
              🗑️ Delete Account
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
