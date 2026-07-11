/* ==========================================================================
   MAINTAIN IQ — sidebar.js
   Renders the role-aware collapsible sidebar and wires up the toggle.
   Expects a <div id="sidebar-root"></div> in the page markup.
   ========================================================================== */

const ICONS = {
  assets: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="4" width="18" height="14" rx="2"/><path d="M3 9h18"/><path d="M8 4v14"/></svg>`,
  issues: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 9v4"/><circle cx="12" cy="16.5" r="0.5" fill="currentColor"/><path d="M10.3 3.9 1.8 18.5A1.6 1.6 0 0 0 3.2 21h17.6a1.6 1.6 0 0 0 1.4-2.5L13.7 3.9a1.6 1.6 0 0 0-2.8 0Z"/></svg>`,
  techs: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="9" cy="8" r="3.2"/><path d="M2.5 20c.8-3.6 3.4-5.8 6.5-5.8s5.7 2.2 6.5 5.8"/><path d="M16.5 4.8c1.7.5 2.9 2 2.9 3.8 0 1.9-1.3 3.4-3.1 3.9"/><path d="M17 14.3c2.6.6 4.5 2.6 5 5.7"/></svg>`,
  myissues: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>`,
  home: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1Z"/></svg>`,
  logout: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/></svg>`,
};

const NAV_CONFIG = {
  admin: [
    { href: "admin-dashboard.html#assets", label: "Assets", icon: ICONS.assets, key: "assets" },
    { href: "admin-dashboard.html#issues", label: "Issues", icon: ICONS.issues, key: "issues" },
    { href: "admin-dashboard.html#technicians", label: "Technicians", icon: ICONS.techs, key: "technicians" },
  ],
  technician: [
    { href: "technician-dashboard.html", label: "My Issues", icon: ICONS.myissues, key: "myissues" },
  ],
};

function initials(name) {
  return name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function renderSidebar(activeKey) {
  const user = getCurrentUser();
  const root = document.getElementById("sidebar-root");
  if (!root || !user) return;

  const links = NAV_CONFIG[user.role] || [];
  const linksHTML = links
    .map(
      (l) => `
      <a href="${l.href}" class="sidebar-link ${l.key === activeKey ? "active" : ""}" data-key="${l.key}">
        ${l.icon}
        <span>${l.label}</span>
      </a>`
    )
    .join("");

  root.innerHTML = `
    <div class="sidebar-backdrop" id="sidebarBackdrop"></div>
    <button class="sidebar-toggle" id="sidebarToggle" aria-label="Toggle navigation">
      <span class="bar"></span><span class="bar"></span><span class="bar"></span>
    </button>
    <aside class="sidebar" id="sidebar">
      <div class="sidebar-brand">
        <div class="sidebar-brand-mark">MQ</div>
        <div class="sidebar-brand-text">Maintain IQ<span>Asset Intelligence</span></div>
      </div>
      <div class="sidebar-user">
        <div class="sidebar-user-avatar">${initials(user.name)}</div>
        <div class="sidebar-user-info">
          <p>${user.name}</p>
          <span>${user.role}</span>
        </div>
      </div>
      <nav class="sidebar-nav">
        <a href="index.html" class="sidebar-link" data-key="home">${ICONS.home}<span>Landing Page</span></a>
        ${linksHTML}
      </nav>
      <div class="sidebar-footer">
        <button class="btn btn-danger btn-full btn-sm" id="logoutBtn">${ICONS.logout}<span>Log Out</span></button>
      </div>
    </aside>
  `;

  setupSidebarToggle();

  document.getElementById("logoutBtn").addEventListener("click", () => {
    logoutCurrentUser();
  });
}

function setupSidebarToggle() {
  const sidebar = document.getElementById("sidebar");
  const toggle = document.getElementById("sidebarToggle");
  const backdrop = document.getElementById("sidebarBackdrop");
  const main = document.querySelector(".app-main");

  function isDesktop() {
    return window.innerWidth >= 1024;
  }

  function openSidebar() {
    sidebar.classList.add("open");
    toggle.classList.add("active");
    if (isDesktop()) {
      main && main.classList.add("shifted");
      toggle.style.left = `calc(var(--sidebar-w) + 22px)`;
    } else {
      backdrop.classList.add("show");
    }
    localStorage.setItem("miq_sidebar_open", "true");
  }

  function closeSidebar() {
    sidebar.classList.remove("open");
    toggle.classList.remove("active");
    main && main.classList.remove("shifted");
    backdrop.classList.remove("show");
    toggle.style.left = "22px";
    localStorage.setItem("miq_sidebar_open", "false");
  }

  toggle.addEventListener("click", () => {
    sidebar.classList.contains("open") ? closeSidebar() : openSidebar();
  });
  backdrop.addEventListener("click", closeSidebar);

  window.addEventListener("resize", () => {
    if (sidebar.classList.contains("open") && isDesktop()) {
      backdrop.classList.remove("show");
      main && main.classList.add("shifted");
      toggle.style.left = `calc(var(--sidebar-w) + 22px)`;
    } else if (sidebar.classList.contains("open")) {
      main && main.classList.remove("shifted");
      toggle.style.left = "22px";
    }
  });

  // default: open on desktop, closed on mobile
  const stored = localStorage.getItem("miq_sidebar_open");
  if (stored === "true" || (stored === null && isDesktop())) {
    openSidebar();
  } else {
    closeSidebar();
  }
}