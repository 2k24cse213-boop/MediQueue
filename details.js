import { db } from "./firebase.js";
import { ref, push, set, update, get }
from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

import { autoAssignDoctor } from "./autoAssign.js";

const form = document.getElementById("form");
const dateInput = document.getElementById("appointmentDate");

const today = new Date().toISOString().split("T")[0];
dateInput.min = today;

/* ===============================
   SLOT GENERATION
================================= */
async function generateSlots(service, doctorName) {

  const selectedDate = document.getElementById("appointmentDate").value;
  if (!selectedDate) return;

  const doctorRef = ref(db, `departments/${service}/${doctorName}`);
  const doctorSnap = await get(doctorRef);

  if (!doctorSnap.exists()) {
    alert("Doctor data missing.");
    return;
  }

  const doctorData = doctorSnap.val();
  const start = doctorData.startHour;
  const end = doctorData.endHour;
  const limit = doctorData.slotLimit || 5;

  const slotSelect = document.getElementById("timeSlot");
  slotSelect.innerHTML = `<option value="">Select Time Slot</option>`;

  for (let hour = start; hour < end; hour++) {

    const slot = `${hour}-${hour+1}`;

    const slotRef = ref(
      db,
      `appointments/${service}/${doctorName}/${selectedDate}/${slot}`
    );

    const snap = await get(slotRef);

    let count = 0;
    if (snap.exists()) {
      count = snap.val().count || 0;
    }

    const option = document.createElement("option");
    option.value = slot;

    if (count >= limit) {
      option.textContent = `${hour}:00 - ${hour+1}:00 (Unavailable)`;
      option.disabled = true;
    } else {
      option.textContent = `${hour}:00 - ${hour+1}:00 (${limit - count} left)`;
    }

    slotSelect.appendChild(option);
  }
}

/* ===============================
   DATE CHANGE → SHOW SLOTS
================================= */
document.getElementById("appointmentDate")
  .addEventListener("change", async () => {

    const service = localStorage.getItem("selectedService");
    if (!service) return;

    const deptRef = ref(db, `departments/${service}`);
    const snap = await get(deptRef);

    if (!snap.exists()) return;

    const doctors = snap.val();

    let leastDoctor = null;
    let min = Infinity;

    for (let doc in doctors) {
      const token = doctors[doc].tokenCount || 0;
      if (token < min) {
        min = token;
        leastDoctor = doc;
      }
    }

    if (leastDoctor) {
      generateSlots(service, leastDoctor);
    }
});

/* ===============================
   FORM SUBMIT
================================= */
form.addEventListener("submit", async (e) => {

  e.preventDefault();

  const name = document.getElementById("name").value;
  const gender = document.getElementById("gender").value;
  const age = document.getElementById("age").value;
  const phone = document.getElementById("phone").value;
  const guardian = document.getElementById("guardian").value;
  const guardianPhone = document.getElementById("guardianPhone").value;
  const selectedSlot = document.getElementById("timeSlot").value;

  const service = localStorage.getItem("selectedService");

  if (!name || !gender || !age || !phone || !guardian || !guardianPhone || !service || !selectedSlot) {
    alert("Please fill all details and select slot.");
    return;
  }

  const ageNum = Number(age);
  if (isNaN(ageNum) || ageNum < 1 || ageNum > 100) {
    alert("Enter a valid age.");
    return;
  }

  const phoneRegex = /^[6-9]\d{9}$/;

  if (!phoneRegex.test(phone) || !phoneRegex.test(guardianPhone)) {
    alert("Enter valid 10-digit phone numbers.");
    return;
  }

  try {

    // 🔥 Assign doctor
    const result = await autoAssignDoctor(service);
    if (!result) return;

    // 🔥 Increase doctor token
    const docRef = ref(db, `departments/${service}/${result.doctor}`);
    const docSnap = await get(docRef);

    let currentToken = 0;
    if (docSnap.exists()) {
      currentToken = docSnap.val().tokenCount || 0;
    }

    let newToken = currentToken + 1;
    await update(docRef, { tokenCount: newToken });

    

    // 🔥 Create patient
    const patientRef = push(ref(db, "patients"));
    const id = patientRef.key;

    // 🔥 Queue logic
    const queueRef = ref(db, `queue/${service}`);
    const snap = await get(queueRef);

    let last = 0;
    if (snap.exists() && snap.val().last) {
      last = snap.val().last;
    }

    last++;
    await update(queueRef, { last });

    const ticket = `${service[0].toUpperCase()}-${last}`;

    const data = {
      id,
      name,
      gender,
      age,
      phone,
      guardian,
      guardianPhone,
      service,
      doctor: result.doctor,
      doctorToken: newToken,   // ✅ FIXED
      slot: selectedSlot,
      ticket,
      time: Date.now()
    };

    await set(patientRef, data);
    await push(ref(db, "log"), data);

    localStorage.setItem("ticketData", JSON.stringify(data));

    window.location.href = "ticket.html";

  } catch (error) {
    console.error("FULL ERROR:", error);
    alert(error.message);
  }

});