import { db } from "./firebase.js";
import { ref, onValue }
from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

onValue(ref(db,"log"), snap=>{

  const tbody = document.getElementById("log");
  tbody.innerHTML = "";

  snap.forEach(child=>{
    const p = child.val();

    const tr = document.createElement("tr");
    tr.innerHTML = `
  <td>${new Date(p.time).toLocaleDateString()}</td>
  <td>${p.name}</td>
  <td>${p.gender}</td>
  <td>${p.age}</td>
  <td>${p.phone}</td>
  <td>${p.guardian}</td>
  <td>${p.guardianPhone}</td>
  <td>${p.service}</td>
  <td>${p.doctor}</td>
  <td>${p.ticket}</td>
`;


    tbody.appendChild(tr);
  });
});