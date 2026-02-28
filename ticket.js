import { db } from "./firebase.js";
import { ref, onValue }
from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

document.addEventListener("DOMContentLoaded", () => {

  // 🔥 Ask confirmation first
  const confirmGenerate = confirm("Are you sure you want to generate this ticket?");

  if (!confirmGenerate) {
    // Go back to previous page
    window.history.back();
    return;
  }

  generateTicket();

});


function generateTicket() {

  const data = JSON.parse(localStorage.getItem("ticketData"));

  if (!data) {
    alert("No ticket data found!");
    window.history.back();
    return;
  }

  // Fill ticket details
  document.getElementById("service").innerText = data.service;
  document.getElementById("doctor").innerText = data.doctor;
  document.getElementById("ticket").innerText = data.ticket;

  const queueRef = ref(db, `queue/${data.service}`);

  onValue(queueRef, (snap) => {

    if (!snap.exists()) return;

    const queueData = snap.val();
    const serving = queueData.serving || 1;

    document.getElementById("serving").innerText =
      `${data.service[0]}-${serving}`;

    calculateWaiting(serving, data.ticket);

  });

}


function calculateWaiting(serving, ticket) {

  const ticketNumber = Number(ticket.split("-")[1]);
  const peopleAhead = ticketNumber - serving;

  const avgServiceTime = 10; // minutes per patient
  document.getElementById("serviceTime").innerText = avgServiceTime;

  if (peopleAhead <= 0) {
    document.getElementById("waiting").innerText = "0";
    return;
  }

  document.getElementById("waiting").innerText =
    peopleAhead * avgServiceTime;

}