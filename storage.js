/* ==========================================================================
   MAINTAIN IQ — storage.js
   Single source of truth for all localStorage data operations.
   Every page includes this file before its own page script.
   ========================================================================== */

const DB_KEYS = {
  USERS: "miq_users",
  ASSETS: "miq_assets",
  ISSUES: "miq_issues",
  SEEDED: "miq_seeded_v1",
};

/* ---------------------------- generic helpers ---------------------------- */

function _read(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error("MaintainIQ: failed to read", key, e);
    return [];
  }
}

function _write(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
    return true;
  } catch (e) {
    console.error("MaintainIQ: failed to write", key, e);
    return false;
  }
}

function generateId(prefix) {
  return `${prefix}-${Date.now().toString(36).toUpperCase()}-${Math.floor(
    Math.random() * 900 + 100
  )}`;
}

function nowISO() {
  return new Date().toISOString();
}

/* ------------------------------- users ----------------------------------- */

function getUsers() {
  return _read(DB_KEYS.USERS);
}
function saveUsers(users) {
  return _write(DB_KEYS.USERS, users);
}
function addUser(user) {
  const users = getUsers();
  const newUser = { id: generateId("USR"), ...user };
  users.push(newUser);
  saveUsers(users);
  return newUser;
}
function deleteUser(id) {
  saveUsers(getUsers().filter((u) => u.id !== id));
}
function findUserByCredentials(email, password) {
  return getUsers().find(
    (u) =>
      u.email.trim().toLowerCase() === email.trim().toLowerCase() &&
      u.password === password
  );
}
function getTechnicians() {
  return getUsers().filter((u) => u.role === "technician");
}
function getUserById(id) {
  return getUsers().find((u) => u.id === id);
}

/* ------------------------------- assets ----------------------------------- */

function getAssets() {
  return _read(DB_KEYS.ASSETS);
}
function saveAssets(assets) {
  return _write(DB_KEYS.ASSETS, assets);
}
function addAsset(asset) {
  const assets = getAssets();
  const newAsset = {
    id: generateId("AST"),
    dateAdded: nowISO(),
    healthStatus: asset.healthStatus || "Good",
    ...asset,
  };
  assets.push(newAsset);
  saveAssets(assets);
  return newAsset;
}
function getAssetById(id) {
  return getAssets().find((a) => a.id === id);
}
function updateAsset(id, updates) {
  const assets = getAssets();
  const idx = assets.findIndex((a) => a.id === id);
  if (idx === -1) return null;
  assets[idx] = { ...assets[idx], ...updates };
  saveAssets(assets);
  return assets[idx];
}
function deleteAsset(id) {
  saveAssets(getAssets().filter((a) => a.id !== id));
}

/* ------------------------------- issues ------------------------------------ */

function getIssues() {
  return _read(DB_KEYS.ISSUES);
}
function saveIssues(issues) {
  return _write(DB_KEYS.ISSUES, issues);
}
function addIssue(issue) {
  const issues = getIssues();
  const newIssue = {
    id: generateId("ISS"),
    status: "Pending",
    assignedTo: null,
    maintenanceNotes: "",
    dateReported: nowISO(),
    dateResolved: null,
    ...issue,
  };
  issues.push(newIssue);
  saveIssues(issues);
  return newIssue;
}
function getIssueById(id) {
  return getIssues().find((i) => i.id === id);
}
function updateIssue(id, updates) {
  const issues = getIssues();
  const idx = issues.findIndex((i) => i.id === id);
  if (idx === -1) return null;
  issues[idx] = { ...issues[idx], ...updates };
  saveIssues(issues);
  return issues[idx];
}
function getIssuesByTechnician(technicianId) {
  return getIssues().filter((i) => i.assignedTo === technicianId);
}
function getPendingIssues() {
  return getIssues().filter((i) => i.status === "Pending");
}

/* ------------------------------- seed data --------------------------------- */

function seedDatabase() {
  if (localStorage.getItem(DB_KEYS.SEEDED)) return;

  const users = [
    {
      id: generateId("USR"),
      name: "Ayesha Khan",
      email: "admin@maintainiq.com",
      password: "admin123",
      role: "admin",
    },
    {
      id: generateId("USR"),
      name: "Bilal Ahmed",
      email: "bilal.tech@maintainiq.com",
      password: "tech123",
      role: "technician",
    },
    {
      id: generateId("USR"),
      name: "Sara Malik",
      email: "sara.tech@maintainiq.com",
      password: "tech123",
      role: "technician",
    },
  ];
  saveUsers(users);

  const assets = [
    {
      id: generateId("AST"),
      name: "Projector — Auditorium A",
      category: "Projector",
      location: "Main Auditorium",
      healthStatus: "Good",
      dateAdded: nowISO(),
    },
    {
      id: generateId("AST"),
      name: "Split AC Unit — Lab 3",
      category: "HVAC",
      location: "Computer Lab 3",
      healthStatus: "Warning",
      dateAdded: nowISO(),
    },
    {
      id: generateId("AST"),
      name: "Backup Generator — Block C",
      category: "Generator",
      location: "Block C Basement",
      healthStatus: "Critical",
      dateAdded: nowISO(),
    },
    {
      id: generateId("AST"),
      name: "Water Cooler — Reception",
      category: "Appliance",
      location: "Ground Floor Reception",
      healthStatus: "Good",
      dateAdded: nowISO(),
    },
  ];
  saveAssets(assets);

  const issues = [
    {
      id: generateId("ISS"),
      assetId: assets[1].id,
      reporterName: "Fatima Noor",
      reporterContact: "0312-9988776",
      description: "AC is leaking water onto the floor near the desks.",
      status: "Pending",
      assignedTo: null,
      maintenanceNotes: "",
      dateReported: nowISO(),
      dateResolved: null,
    },
    {
      id: generateId("ISS"),
      assetId: assets[2].id,
      reporterName: "Usman Tariq",
      reporterContact: "0333-1122334",
      description: "Generator did not start during last power outage.",
      status: "Pending",
      assignedTo: null,
      maintenanceNotes: "",
      dateReported: nowISO(),
      dateResolved: null,
    },
  ];
  saveIssues(issues);

  localStorage.setItem(DB_KEYS.SEEDED, "true");
}

seedDatabase();

/* ------------------------------- session ------------------------------------ */

function getCurrentUser() {
  try {
    const raw = sessionStorage.getItem("miq_current_user");
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}
function setCurrentUser(user) {
  sessionStorage.setItem("miq_current_user", JSON.stringify(user));
}
function logoutCurrentUser() {
  sessionStorage.removeItem("miq_current_user");
  window.location.href = "login.html";
}
function requireRole(role) {
  const user = getCurrentUser();
  if (!user || user.role !== role) {
    window.location.href = "login.html";
    return null;
  }
  return user;
}