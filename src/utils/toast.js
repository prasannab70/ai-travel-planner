// Global Toast Notification System
export const showToast = (msg, type = "info") => {
  const old = document.getElementById("wtoast");
  if (old) old.remove();
  const t = document.createElement("div");
  t.id = "wtoast";
  const bg = type === "error" ? "#C4531A" : type === "warn" ? "#D4A84B" : "#1A1208";
  t.style.cssText = "position:fixed;bottom:90px;left:50%;transform:translateX(-50%);background:" + bg + ";color:#fff;padding:12px 28px;border-radius:100px;font-size:14px;font-weight:600;z-index:9999;box-shadow:0 4px 24px rgba(0,0,0,0.25);white-space:nowrap;animation:fadeInUp 0.3s ease-out";
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => { if (t.parentNode) t.remove(); }, 3000);
};

// Make it globally available
window.showToast = showToast;
