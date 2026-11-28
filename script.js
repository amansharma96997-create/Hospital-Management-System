"use strict";

/* ===================================================
   Hospital Management System - script.js
   Data is stored in the browser using localStorage.
   =================================================== */

const DB_KEY = "hms_data_v1";
const USER_KEY = "hms_user";
const ADMIN = { username: "admin", password: "admin123" };

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

/* ---------- 1. Data layer ---------- */
function defaultData() {
  return {
    patients: [],
    appointments: [],
    bills: [],
    seq: { P: 0, D: 4, A: 0, B: 0 },
    doctors: [
      { id: "D001", name: "Dr. Anil Sharma", spec: "Cardiologist",
        phone: "9812345670", fee: 800 },
      { id: "D002", name: "Dr. Meena Gupta", spec: "Pediatrician",
        phone: "9812345671", fee: 500 },
      { id: "D003", name: "Dr. Rohit Verma", spec: "Orthopedic",
        phone: "9812345672", fee: 700 },
      { id: "D004", name: "Dr. Sunita Rao", spec: "Dermatologist",
        phone: "9812345673", fee: 600 }
    ]
  };
}

function loadData() {
  try {
    const saved = localStorage.getItem(DB_KEY);
    if (saved) return JSON.parse(saved);
  } catch (err) {
    console.error("Could not read saved data", err);
  }
  return defaultData();
}

let db = loadData();

function saveData() {
  localStorage.setItem(DB_KEY, JSON.stringify(db));
}

function nextId(prefix) {
  db.seq[prefix] += 1;
  return prefix + String(db.seq[prefix]).padStart(3, "0");
}

/* ---------- 2. Helper functions ---------- */
function esc(text) {
  const div = document.createElement("div");
  div.textContent = String(text);
  return div.innerHTML;
}

function todayStr() {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return d.getFullYear() + "-" + m + "-" + day;
}

function money(n) {
  return "Rs. " + Number(n).toLocaleString("en-IN");
}

function toast(message) {
  const t = $("#toast");
  t.textContent = message;
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 2200);
}

function patientName(id) {
  const p = db.patients.find((x) => x.id === id);
  return p ? p.name : "(deleted)";
}

function doctorName(id) {
  const d = db.doctors.find((x) => x.id === id);
  return d ? d.name : "(deleted)";
}

function emptyRow(cols, msg) {
  return `<tr><td class="empty" colspan="${cols}">${msg}</td></tr>`;
}

function validPhone(phone) {
  return /^[6-9]\d{9}$/.test(phone);
}

/* ---------- 3. Login / logout ---------- */
function showApp() {
  $("#loginPage").classList.add("hidden");
  $("#app").classList.remove("hidden");
  $("#todayText").textContent = new Date().toDateString();
  renderAll();
}

$("#loginForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const u = $("#username").value.trim();
  const p = $("#password").value;
  if (u === ADMIN.username && p === ADMIN.password) {
    sessionStorage.setItem(USER_KEY, u);
    $("#loginError").textContent = "";
    showApp();
  } else {
    $("#loginError").textContent = "Invalid username or password";
  }
});

$("#logoutBtn").addEventListener("click", () => {
  sessionStorage.removeItem(USER_KEY);
  $("#app").classList.add("hidden");
  $("#loginPage").classList.remove("hidden");
  $("#loginForm").reset();
});

/* ---------- 4. Page navigation ---------- */
function showPage(name) {
  $$(".page").forEach((p) => p.classList.add("hidden"));
  $("#" + name).classList.remove("hidden");
  $$("#menu button").forEach((b) => {
    b.classList.toggle("active", b.dataset.page === name);
  });
  $("#pageTitle").textContent =
    name.charAt(0).toUpperCase() + name.slice(1);
  renderAll();
}

$("#menu").addEventListener("click", (e) => {
  if (e.target.dataset.page) showPage(e.target.dataset.page);
});

/* ---------- 5. Rendering ---------- */
function renderAll() {
  renderDashboard();
  renderPatients();
  renderDoctors();
  renderAppointments();
  renderBills();
  fillSelects();
}

function apptRowHtml(a) {
  return `<td>${a.id}</td><td>${esc(patientName(a.patientId))}</td>
    <td>${esc(doctorName(a.doctorId))}</td><td>${a.date}</td>
    <td>${a.time}</td>
    <td><span class="badge ${a.status}">${a.status}</span></td>`;
}

function renderDashboard() {
  const today = todayStr();
  const paid = db.bills.filter((b) => b.status === "Paid");
  $("#statPatients").textContent = db.patients.length;
  $("#statDoctors").textContent = db.doctors.length;
  $("#statToday").textContent =
    db.appointments.filter((a) => a.date === today).length;
  $("#statRevenue").textContent =
    money(paid.reduce((sum, b) => sum + b.total, 0));

  const upcoming = db.appointments
    .filter((a) => a.status === "Scheduled" && a.date >= today)
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
    .slice(0, 5);
  $("#dashBody").innerHTML = upcoming.length
    ? upcoming.map((a) => `<tr>${apptRowHtml(a)}</tr>`).join("")
    : emptyRow(6, "No upcoming appointments");
}

function renderPatients() {
  const q = $("#pSearch").value.trim().toLowerCase();
  const list = db.patients.filter((p) =>
    (p.name + p.phone + p.problem).toLowerCase().includes(q));
  $("#patientBody").innerHTML = list.length
    ? list.map((p) => `<tr><td>${p.id}</td><td>${esc(p.name)}</td>
        <td>${p.age}</td><td>${p.gender}</td><td>${p.phone}</td>
        <td>${esc(p.problem)}</td><td>
        <button class="btn small-btn" data-act="edit"
          data-id="${p.id}">Edit</button>
        <button class="btn small-btn danger" data-act="del"
          data-id="${p.id}">Delete</button></td></tr>`).join("")
    : emptyRow(7, "No patients found");
}

function renderDoctors() {
  $("#doctorBody").innerHTML = db.doctors.length
    ? db.doctors.map((d) => `<tr><td>${d.id}</td>
        <td>${esc(d.name)}</td><td>${esc(d.spec)}</td>
        <td>${d.phone}</td><td>${money(d.fee)}</td><td>
        <button class="btn small-btn danger" data-act="del"
          data-id="${d.id}">Delete</button></td></tr>`).join("")
    : emptyRow(6, "No doctors added");
}

function renderAppointments() {
  const list = [...db.appointments].sort((a, b) =>
    (b.date + b.time).localeCompare(a.date + a.time));
  $("#apptBody").innerHTML = list.length
    ? list.map((a) => `<tr>${apptRowHtml(a)}<td>
        <button class="btn small-btn ok" data-act="done"
          data-id="${a.id}">Done</button>
        <button class="btn small-btn grey" data-act="cancel"
          data-id="${a.id}">Cancel</button>
        <button class="btn small-btn danger" data-act="del"
          data-id="${a.id}">Delete</button></td></tr>`).join("")
    : emptyRow(7, "No appointments booked");
}

function renderBills() {
  $("#billBody").innerHTML = db.bills.length
    ? [...db.bills].reverse().map((b) => `<tr><td>${b.id}</td>
        <td>${esc(patientName(b.patientId))}</td>
        <td>${esc(doctorName(b.doctorId))}</td><td>${b.date}</td>
        <td>${money(b.total)}</td>
        <td><span class="badge ${b.status}">${b.status}</span></td>
        <td>
        <button class="btn small-btn ok" data-act="pay"
          data-id="${b.id}">Paid</button>
        <button class="btn small-btn" data-act="print"
          data-id="${b.id}">Print</button>
        <button class="btn small-btn danger" data-act="del"
          data-id="${b.id}">Delete</button></td></tr>`).join("")
    : emptyRow(7, "No bills generated");
}

function fillSelects() {
  const pOpts = db.patients.map((p) =>
    `<option value="${p.id}">${p.id} - ${esc(p.name)}</option>`).join("");
  const dOpts = db.doctors.map((d) =>
    `<option value="${d.id}">${esc(d.name)} (${esc(d.spec)})
     </option>`).join("");
  ["#aPatient", "#bPatient"].forEach((s) => {
    const keep = $(s).value;
    $(s).innerHTML = pOpts;
    if (keep) $(s).value = keep;
  });
  ["#aDoctor", "#bDoctor"].forEach((s) => {
    const keep = $(s).value;
    $(s).innerHTML = dOpts;
    if (keep) $(s).value = keep;
  });
  updateTotal();
}

/* ---------- 6. Patients module ---------- */
function clearPatientForm() {
  $("#patientForm").reset();
  $("#pId").value = "";
  $("#pSaveBtn").textContent = "Add Patient";
}

$("#patientForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const data = {
    name: $("#pName").value.trim(),
    age: Number($("#pAge").value),
    gender: $("#pGender").value,
    phone: $("#pPhone").value.trim(),
    address: $("#pAddress").value.trim(),
    problem: $("#pProblem").value.trim()
  };
  if (!validPhone(data.phone)) {
    return toast("Enter a valid 10-digit mobile number");
  }
  if (data.age < 0 || data.age > 120) {
    return toast("Age must be between 0 and 120");
  }
  const editId = $("#pId").value;
  if (editId) {
    Object.assign(db.patients.find((p) => p.id === editId), data);
    toast("Patient updated");
  } else {
    db.patients.push({ id: nextId("P"), ...data });
    toast("Patient added");
  }
  saveData();
  clearPatientForm();
  renderAll();
});

$("#pClearBtn").addEventListener("click", clearPatientForm);
$("#pSearch").addEventListener("input", renderPatients);

$("#patientBody").addEventListener("click", (e) => {
  const { act, id } = e.target.dataset;
  if (!act) return;
  const p = db.patients.find((x) => x.id === id);
  if (act === "edit") {
    $("#pId").value = p.id;
    $("#pName").value = p.name;
    $("#pAge").value = p.age;
    $("#pGender").value = p.gender;
    $("#pPhone").value = p.phone;
    $("#pAddress").value = p.address;
    $("#pProblem").value = p.problem;
    $("#pSaveBtn").textContent = "Update Patient";
    window.scrollTo({ top: 0, behavior: "smooth" });
  } else if (act === "del") {
    if (!confirm("Delete this patient and related records?")) return;
    db.patients = db.patients.filter((x) => x.id !== id);
    db.appointments = db.appointments.filter((a) => a.patientId !== id);
    db.bills = db.bills.filter((b) => b.patientId !== id);
    saveData();
    renderAll();
    toast("Patient deleted");
  }
});

/* ---------- 7. Doctors module ---------- */
$("#doctorForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const phone = $("#dPhone").value.trim();
  if (!validPhone(phone)) {
    return toast("Enter a valid 10-digit mobile number");
  }
  db.doctors.push({
    id: nextId("D"),
    name: $("#dName").value.trim(),
    spec: $("#dSpec").value.trim(),
    phone: phone,
    fee: Number($("#dFee").value)
  });
  saveData();
  $("#doctorForm").reset();
  renderAll();
  toast("Doctor added");
});

$("#doctorBody").addEventListener("click", (e) => {
  const { act, id } = e.target.dataset;
  if (act !== "del") return;
  if (db.appointments.some((a) => a.doctorId === id)) {
    return toast("Doctor has appointments, cannot delete");
  }
  if (!confirm("Delete this doctor?")) return;
  db.doctors = db.doctors.filter((d) => d.id !== id);
  saveData();
  renderAll();
});

/* ---------- 8. Appointments module ---------- */
$("#apptForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const appt = {
    patientId: $("#aPatient").value,
    doctorId: $("#aDoctor").value,
    date: $("#aDate").value,
    time: $("#aTime").value
  };
  if (!appt.patientId) return toast("Please add a patient first");
  if (appt.date < todayStr()) {
    return toast("Date cannot be in the past");
  }
  const clash = db.appointments.some((a) =>
    a.doctorId === appt.doctorId && a.date === appt.date &&
    a.time === appt.time && a.status !== "Cancelled");
  if (clash) return toast("Doctor is already booked at that time");

  db.appointments.push({ id: nextId("A"), ...appt,
                         status: "Scheduled" });
  saveData();
  $("#apptForm").reset();
  renderAll();
  toast("Appointment booked");
});

$("#apptBody").addEventListener("click", (e) => {
  const { act, id } = e.target.dataset;
  if (!act) return;
  const a = db.appointments.find((x) => x.id === id);
  if (act === "done") a.status = "Completed";
  if (act === "cancel") a.status = "Cancelled";
  if (act === "del") {
    if (!confirm("Delete this appointment?")) return;
    db.appointments = db.appointments.filter((x) => x.id !== id);
  }
  saveData();
  renderAll();
});

/* ---------- 9. Billing module ---------- */
function updateTotal() {
  const doc = db.doctors.find((d) => d.id === $("#bDoctor").value);
  const total = (doc ? doc.fee : 0) +
    Number($("#bMedicine").value || 0) +
    Number($("#bRoom").value || 0) +
    Number($("#bOther").value || 0);
  $("#bTotal").value = total;
  return total;
}

["#bDoctor", "#bMedicine", "#bRoom", "#bOther"].forEach((s) => {
  $(s).addEventListener("input", updateTotal);
});

$("#billForm").addEventListener("submit", (e) => {
  e.preventDefault();
  if (!$("#bPatient").value) return toast("Please add a patient first");
  db.bills.push({
    id: nextId("B"),
    patientId: $("#bPatient").value,
    doctorId: $("#bDoctor").value,
    date: todayStr(),
    total: updateTotal(),
    status: "Unpaid"
  });
  saveData();
  $("#billForm").reset();
  renderAll();
  toast("Bill generated");
});

function printBill(bill) {
  const w = window.open("", "_blank", "width=600,height=600");
  if (!w) return toast("Please allow pop-ups to print");
  w.document.write(`<html><head><title>Bill ${bill.id}</title></head>
    <body style="font-family:Arial;padding:30px">
    <h2>City Care Hospital</h2><hr>
    <p><b>Bill No:</b> ${bill.id}</p>
    <p><b>Date:</b> ${bill.date}</p>
    <p><b>Patient:</b> ${esc(patientName(bill.patientId))}</p>
    <p><b>Doctor:</b> ${esc(doctorName(bill.doctorId))}</p>
    <h3>Total: ${money(bill.total)}</h3>
    <p>Status: ${bill.status}</p></body></html>`);
  w.document.close();
  w.print();
}

$("#billBody").addEventListener("click", (e) => {
  const { act, id } = e.target.dataset;
  if (!act) return;
  const b = db.bills.find((x) => x.id === id);
  if (act === "pay") b.status = "Paid";
  if (act === "print") return printBill(b);
  if (act === "del") {
    if (!confirm("Delete this bill?")) return;
    db.bills = db.bills.filter((x) => x.id !== id);
  }
  saveData();
  renderAll();
});

/* ---------- 10. Start-up ---------- */
if (sessionStorage.getItem(USER_KEY)) {
  showApp();
}
