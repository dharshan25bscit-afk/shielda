(() => {
  const viewsMeta = {
    overview: {
      title: "Security Overview",
      subtitle: "Real-time monitoring across your devices and network",
    },
    firewall: {
      title: "Network & Firewall",
      subtitle: "Manage inbound and outbound traffic rules",
    },
    alerts: {
      title: "Threat Alerts",
      subtitle: "Inspect and resolve flagged security events",
    },
    vault: {
      title: "Privacy Vault",
      subtitle: "Local password evaluation and simulated exposure checks",
    },
    devices: {
      title: "Connected Devices",
      subtitle: "Monitor endpoints covered by Shielda",
    },
    settings: {
      title: "Settings",
      subtitle: "Customize your Shielda experience",
    },
  };

  const state = {
    shields: [
      { id: "realtime", name: "Real-time Shield", desc: "Blocks suspicious files and scripts", enabled: true },
      { id: "firewall", name: "Smart Firewall", desc: "Filters unauthorized port scans", enabled: true },
      { id: "tracker", name: "Anti-Tracker", desc: "Stops cross-site telemetry", enabled: true },
      { id: "vpn", name: "Encrypted VPN", desc: "Tunnels traffic through TLS 1.3", enabled: true },
      { id: "phishing", name: "Phishing Guard", desc: "Warns on spoofed login domains", enabled: true },
    ],
    firewallRules: [
      { name: "Block Inbound Telnet", direction: "Inbound", port: "23 / TCP", action: "Deny", enabled: true },
      { name: "Allow HTTPS Outbound", direction: "Outbound", port: "443 / TCP", action: "Allow", enabled: true },
      { name: "Drop SMB WAN Access", direction: "Inbound", port: "445 / TCP", action: "Deny", enabled: true },
      { name: "Allow DNS over HTTPS", direction: "Outbound", port: "443 / UDP", action: "Allow", enabled: true },
      { name: "Rate-Limit SSH Attempts", direction: "Inbound", port: "22 / TCP", action: "Limit", enabled: true },
      { name: "Block Known Ad Trackers", direction: "Outbound", port: "Any", action: "Deny", enabled: false },
    ],
    alerts: [
      { id: 1, title: "Repeated port scan blocked", source: "198.51.100.42", severity: "critical", time: "12 min ago", resolved: false },
      { id: 2, title: "Outdated TLS cipher rejected", source: "legacy-api.example", severity: "warning", time: "1 hr ago", resolved: false },
      { id: 3, title: "Tracking cookie quarantined", source: "metrics.adnet.test", severity: "info", time: "3 hrs ago", resolved: false },
      { id: 4, title: "New device joined local Wi-Fi", source: "Tablet-LivingRoom", severity: "warning", time: "Yesterday", resolved: false },
    ],
    devices: [
      { id: "d1", name: "Workstation-PC", os: "Windows 11", ip: "192.168.1.14", status: "Protected", locked: false, lastSeen: "Active now" },
      { id: "d2", name: "Dev-Laptop", os: "macOS 15", ip: "192.168.1.22", status: "Protected", locked: false, lastSeen: "4 min ago" },
      { id: "d3", name: "Pixel-Phone", os: "Android 16", ip: "192.168.1.35", status: "Protected", locked: false, lastSeen: "18 min ago" },
      { id: "d4", name: "Tablet-LivingRoom", os: "iPadOS 19", ip: "192.168.1.41", status: "Review", locked: false, lastSeen: "2 hrs ago" },
    ],
    traffic: [
      { day: "Mon", blocked: 142, trackers: 510 },
      { day: "Tue", blocked: 198, trackers: 640 },
      { day: "Wed", blocked: 165, trackers: 590 },
      { day: "Thu", blocked: 230, trackers: 780 },
      { day: "Fri", blocked: 210, trackers: 820 },
      { day: "Sat", blocked: 155, trackers: 690 },
      { day: "Sun", blocked: 184, trackers: 890 },
    ],
    alertFilter: "all",
  };

  // Elements
  const sidebar = document.getElementById("sidebar");
  const backdrop = document.getElementById("sidebarBackdrop");
  const menuToggle = document.getElementById("menuToggle");
  const themeToggle = document.getElementById("themeToggle");
  const settingsDarkToggle = document.getElementById("settingsDarkToggle");
  const pageTitle = document.getElementById("pageTitle");
  const pageSubtitle = document.getElementById("pageSubtitle");
  const quickScanBtn = document.getElementById("quickScanBtn");
  const scanBanner = document.getElementById("scanBanner");
  const scanStatusText = document.getElementById("scanStatusText");
  const scanPercent = document.getElementById("scanPercent");
  const scanProgress = document.getElementById("scanProgress");

  // Theme
  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("shielda-theme", theme);
    if (settingsDarkToggle) settingsDarkToggle.checked = theme === "dark";
    drawChart();
  }

  const savedTheme = localStorage.getItem("shielda-theme") || "dark";
  document.documentElement.setAttribute("data-theme", savedTheme);
  if (settingsDarkToggle) settingsDarkToggle.checked = savedTheme === "dark";

  themeToggle.addEventListener("click", () => {
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(next);
  });

  if (settingsDarkToggle) {
    settingsDarkToggle.addEventListener("change", (e) => {
      applyTheme(e.target.checked ? "dark" : "light");
    });
  }

  // Navigation
  function switchView(viewId) {
    document.querySelectorAll(".nav-item").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.view === viewId);
    });
    document.querySelectorAll(".view").forEach((v) => {
      v.classList.toggle("active", v.id === `view-${viewId}`);
    });
    const meta = viewsMeta[viewId] || viewsMeta.overview;
    pageTitle.textContent = meta.title;
    pageSubtitle.textContent = meta.subtitle;
    sidebar.classList.remove("open");
    backdrop.classList.remove("show");
    if (viewId === "overview") drawChart();
  }

  document.querySelectorAll(".nav-item").forEach((btn) => {
    btn.addEventListener("click", () => switchView(btn.dataset.view));
  });

  document.querySelectorAll("[data-jump]").forEach((btn) => {
    btn.addEventListener("click", () => switchView(btn.dataset.jump));
  });

  menuToggle.addEventListener("click", () => {
    sidebar.classList.toggle("open");
    backdrop.classList.toggle("show");
  });

  backdrop.addEventListener("click", () => {
    sidebar.classList.remove("open");
    backdrop.classList.remove("show");
  });

  // Score calculation
  function updateScore() {
    const activeCount = state.shields.filter((s) => s.enabled).length;
    const unresolvedCritical = state.alerts.filter((a) => !a.resolved && a.severity === "critical").length;
    const score = Math.max(20, Math.min(100, 42 + activeCount * 11 - unresolvedCritical * 5));

    const scoreEl = document.getElementById("scoreNumber");
    const ring = document.getElementById("scoreRingCircle");
    const caption = document.getElementById("scoreCaption");
    const kpiShields = document.getElementById("kpiShields");
    const statusDot = document.getElementById("globalStatusDot");
    const statusText = document.getElementById("globalStatusText");

    scoreEl.textContent = score;
    const circumference = 2 * Math.PI * 52;
    ring.style.strokeDashoffset = (circumference * (1 - score / 100)).toFixed(2);
    ring.style.stroke = score >= 80 ? "var(--ok)" : score >= 55 ? "var(--warn)" : "var(--danger)";
    kpiShields.textContent = `${activeCount} / ${state.shields.length}`;

    if (score >= 80) {
      caption.textContent = "Strong protection. All core shields are performing well.";
      statusDot.classList.remove("warn");
      statusText.textContent = "System Protected";
    } else {
      caption.textContent = "Attention recommended. Re-enable shields or resolve critical alerts.";
      statusDot.classList.add("warn");
      statusText.textContent = "Action Recommended";
    }
  }

  // Render shields
  function renderShields() {
    const container = document.getElementById("protectionToggles");
    container.innerHTML = state.shields
      .map(
        (s) => `
      <div class="toggle-row">
        <div>
          <strong>${s.name}</strong>
          <p class="muted">${s.desc}</p>
        </div>
        <label class="switch" aria-label="Toggle ${s.name}">
          <input type="checkbox" data-shield="${s.id}" ${s.enabled ? "checked" : ""} />
          <span class="slider"></span>
        </label>
      </div>`
      )
      .join("");

    container.querySelectorAll("input[data-shield]").forEach((input) => {
      input.addEventListener("change", (e) => {
        const shield = state.shields.find((s) => s.id === e.target.dataset.shield);
        if (shield) shield.enabled = e.target.checked;
        updateScore();
      });
    });
  }

  // Render activity preview
  function renderActivity() {
    const container = document.getElementById("activityList");
    const items = state.alerts.slice(0, 4);
    container.innerHTML = items
      .map((a) => {
        const cls = a.severity === "critical" ? "badge-danger" : a.severity === "warning" ? "badge-warn" : "badge-info";
        return `
      <div class="activity-item">
        <div>
          <strong>${a.title}</strong>
          <span class="muted">${a.source} • ${a.time}</span>
        </div>
        <span class="badge ${a.resolved ? "badge-ok" : cls}">${a.resolved ? "Resolved" : a.severity}</span>
      </div>`;
      })
      .join("");
  }

  // Render firewall table
  function renderFirewall(query = "") {
    const body = document.getElementById("firewallTableBody");
    const q = query.trim().toLowerCase();
    const rows = state.firewallRules.filter(
      (r) => r.name.toLowerCase().includes(q) || r.port.toLowerCase().includes(q) || r.direction.toLowerCase().includes(q)
    );
    body.innerHTML = rows
      .map((r) => {
        const origIdx = state.firewallRules.indexOf(r);
        const actionCls = r.action === "Deny" ? "badge-danger" : r.action === "Allow" ? "badge-ok" : "badge-warn";
        return `
      <tr>
        <td><strong>${r.name}</strong></td>
        <td>${r.direction}</td>
        <td><code>${r.port}</code></td>
        <td><span class="badge ${actionCls}">${r.action}</span></td>
        <td>
          <label class="switch" aria-label="Toggle ${r.name}">
            <input type="checkbox" data-fw="${origIdx}" ${r.enabled ? "checked" : ""} />
            <span class="slider"></span>
          </label>
        </td>
      </tr>`;
      })
      .join("");

    body.querySelectorAll("input[data-fw]").forEach((input) => {
      input.addEventListener("change", (e) => {
        const idx = Number(e.target.dataset.fw);
        state.firewallRules[idx].enabled = e.target.checked;
      });
    });
  }

  document.getElementById("firewallSearch").addEventListener("input", (e) => renderFirewall(e.target.value));

  // Render alerts
  function renderAlerts() {
    const container = document.getElementById("alertsList");
    const openCount = state.alerts.filter((a) => !a.resolved).length;
    const badge = document.getElementById("alertBadge");
    badge.textContent = openCount;
    badge.classList.toggle("hidden", openCount === 0);

    const list = state.alerts.filter((a) => state.alertFilter === "all" || a.severity === state.alertFilter);
    container.innerHTML = list
      .map((a) => {
        const cls = a.severity === "critical" ? "badge-danger" : a.severity === "warning" ? "badge-warn" : "badge-info";
        return `
      <div class="alert-item ${a.resolved ? "resolved" : ""}">
        <div class="alert-info">
          <strong>${a.title}</strong>
          <span class="muted">${a.source} • ${a.time}</span>
        </div>
        <div style="display:flex;align-items:center;gap:0.6rem;">
          <span class="badge ${cls}">${a.severity}</span>
          <button class="btn btn-secondary btn-sm" data-resolve="${a.id}" type="button">
            ${a.resolved ? "Reopen" : "Resolve"}
          </button>
        </div>
      </div>`;
      })
      .join("");

    container.querySelectorAll("button[data-resolve]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const alert = state.alerts.find((a) => a.id === Number(btn.dataset.resolve));
        if (alert) alert.resolved = !alert.resolved;
        renderAlerts();
        renderActivity();
        updateScore();
      });
    });
  }

  document.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.alertFilter = btn.dataset.severity;
      renderAlerts();
    });
  });

  // Render devices
  function renderDevices() {
    const grid = document.getElementById("devicesGrid");
    grid.innerHTML = state.devices
      .map(
        (d) => `
      <div class="card device-card">
        <div class="device-head">
          <div>
            <h3>${d.name}</h3>
            <span class="muted">${d.os}</span>
          </div>
          <span class="badge ${d.locked ? "badge-danger" : d.status === "Protected" ? "badge-ok" : "badge-warn"}">
            ${d.locked ? "Locked" : d.status}
          </span>
        </div>
        <div class="device-meta">
          <span>IP: <code>${d.ip}</code></span>
          <span>Last seen: ${d.lastSeen}</span>
        </div>
        <button class="btn btn-secondary btn-sm" data-lock="${d.id}" type="button">
          ${d.locked ? "Unlock Endpoint" : "Lock Endpoint"}
        </button>
      </div>`
      )
      .join("");

    grid.querySelectorAll("button[data-lock]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const dev = state.devices.find((d) => d.id === btn.dataset.lock);
        if (dev) dev.locked = !dev.locked;
        renderDevices();
      });
    });
  }

  // Responsive Canvas Chart
  function drawChart() {
    const canvas = document.getElementById("trafficChart");
    if (!canvas || !canvas.parentElement) return;
    const rect = canvas.parentElement.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    const ctx = canvas.getContext("2d");
    ctx.scale(dpr, dpr);

    const w = rect.width;
    const h = rect.height;
    const styles = getComputedStyle(document.documentElement);
    const muted = styles.getPropertyValue("--muted").trim();
    const border = styles.getPropertyValue("--border").trim();
    const accent = styles.getPropertyValue("--accent").trim();
    const ok = styles.getPropertyValue("--ok").trim();

    ctx.clearRect(0, 0, w, h);

    const pad = { top: 20, right: 16, bottom: 30, left: 40 };
    const plotW = w - pad.left - pad.right;
    const plotH = h - pad.top - pad.bottom;
    const maxVal = Math.max(...state.traffic.map((d) => d.trackers)) * 1.1;

    ctx.font = "11px system-ui, sans-serif";
    ctx.fillStyle = muted;
    ctx.strokeStyle = border;
    ctx.lineWidth = 1;

    for (let i = 0; i <= 4; i++) {
      const y = pad.top + (plotH / 4) * i;
      const val = Math.round(maxVal * (1 - i / 4));
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(w - pad.right, y);
      ctx.stroke();
      ctx.textAlign = "right";
      ctx.fillText(String(val), pad.left - 8, y + 4);
    }

    const step = plotW / state.traffic.length;
    const barW = Math.min(28, step * 0.45);

    state.traffic.forEach((d, i) => {
      const cx = pad.left + step * i + step / 2;
      const trackerH = (d.trackers / maxVal) * plotH;
      const blockedH = (d.blocked / maxVal) * plotH;

      ctx.fillStyle = accent;
      ctx.globalAlpha = 0.35;
      ctx.fillRect(cx - barW / 2, pad.top + plotH - trackerH, barW, trackerH);

      ctx.fillStyle = ok;
      ctx.globalAlpha = 0.9;
      ctx.fillRect(cx - barW / 2, pad.top + plotH - blockedH, barW, blockedH);

      ctx.globalAlpha = 1;
      ctx.fillStyle = muted;
      ctx.textAlign = "center";
      ctx.fillText(d.day, cx, h - 10);
    });
  }

  window.addEventListener("resize", () => {
    clearTimeout(window.__chartTimer);
    window.__chartTimer = setTimeout(drawChart, 80);
  });

  // Quick scan simulation
  let scanning = false;
  quickScanBtn.addEventListener("click", () => {
    if (scanning) return;
    scanning = true;
    quickScanBtn.disabled = true;
    scanBanner.classList.remove("hidden");

    const steps = [
      "Checking firewall policies...",
      "Verifying active shield modules...",
      "Scanning browser tracker lists...",
      "Reviewing endpoint status...",
      "Scan complete — no new threats found.",
    ];
    let pct = 0;
    const timer = setInterval(() => {
      pct = Math.min(100, pct + 10);
      scanProgress.style.width = `${pct}%`;
      scanPercent.textContent = `${pct}%`;
      const idx = Math.min(steps.length - 1, Math.floor((pct / 100) * steps.length));
      scanStatusText.textContent = steps[idx];
      if (pct >= 100) {
        clearInterval(timer);
        scanning = false;
        quickScanBtn.disabled = false;
        document.getElementById("lastScanLabel").textContent = "Last scan: Just now";
        setTimeout(() => scanBanner.classList.add("hidden"), 2200);
      }
    }, 180);
  });

  // Privacy Vault: Password strength
  const pwdInput = document.getElementById("passwordInput");
  const togglePwdBtn = document.getElementById("togglePwdVisibility");
  const strengthFill = document.getElementById("strengthFill");
  const strengthLabel = document.getElementById("strengthLabel");
  const strengthScore = document.getElementById("strengthScore");

  togglePwdBtn.addEventListener("click", () => {
    const isPwd = pwdInput.type === "password";
    pwdInput.type = isPwd ? "text" : "password";
    togglePwdBtn.textContent = isPwd ? "Hide" : "Show";
  });

  pwdInput.addEventListener("input", () => {
    const val = pwdInput.value;
    const rules = {
      length: val.length >= 12,
      upper: /[A-Z]/.test(val),
      number: /[0-9]/.test(val),
      symbol: /[^A-Za-z0-9]/.test(val),
    };
    let passed = 0;
    Object.entries(rules).forEach(([key, ok]) => {
      if (ok) passed++;
      const li = document.querySelector(`#pwdChecklist [data-rule="${key}"]`);
      if (li) li.classList.toggle("pass", ok);
    });

    const pct = (passed / 4) * 100;
    strengthFill.style.width = `${pct}%`;
    strengthScore.textContent = `${passed} / 4`;

    if (!val) {
      strengthLabel.textContent = "Enter a password";
      strengthFill.style.background = "var(--danger)";
    } else if (passed <= 1) {
      strengthLabel.textContent = "Weak";
      strengthFill.style.background = "var(--danger)";
    } else if (passed <= 3) {
      strengthLabel.textContent = "Moderate";
      strengthFill.style.background = "var(--warn)";
    } else {
      strengthLabel.textContent = "Strong";
      strengthFill.style.background = "var(--ok)";
    }
  });

  // Simulated breach check
  document.getElementById("breachForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const email = document.getElementById("breachEmail").value.trim().toLowerCase();
    const box = document.getElementById("breachResult");
    box.classList.remove("hidden");
    const flagged = email.includes("test") || email.includes("demo");
    if (flagged) {
      box.innerHTML = `<strong style="color:var(--warn)">1 simulated exposure found</strong><p class="muted" style="margin-top:0.25rem;">Demo record matched for <code>${email}</code>. Rotate passwords and enable 2FA.</p>`;
    } else {
      box.innerHTML = `<strong style="color:var(--ok)">No simulated exposures found</strong><p class="muted" style="margin-top:0.25rem;">No mock breach entries matched <code>${email}</code>.</p>`;
    }
  });

  // Init
  renderShields();
  renderActivity();
  renderFirewall();
  renderAlerts();
  renderDevices();
  updateScore();
  drawChart();
})();
