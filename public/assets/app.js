async function api(path, opts = {}) {
  const res = await fetch(path, {
    headers: { "Content-Type": "application/json", ...(opts.headers || {}) },
    credentials: "include",
    ...opts
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
}

function $(sel){ return document.querySelector(sel); }
function $all(sel){ return Array.from(document.querySelectorAll(sel)); }

async function loadMe() {
  try { return await api("/api/auth/me"); } catch { return { user: null }; }
}

function setNavUser(user) {
  const el = $("#navUser");
  if (!el) return;
  if (user) {
    el.innerHTML = `
      <span class="tag">👤 ${escapeHtml(user.full_name)} (${escapeHtml(user.role)})</span>
      <button class="btn" id="logoutBtn">Logout</button>
    `;
    $("#logoutBtn").addEventListener("click", async () => {
      await api("/api/auth/logout", { method: "POST", body: "{}" });
      location.href = "/";
    });
  } else {
    el.innerHTML = `<a class="btn" href="/login">Login</a><a class="btn primary" href="/register">Register</a>`;
  }
}

function escapeHtml(s){
  return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
