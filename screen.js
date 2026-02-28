import { db } from "./firebase.js";
import { ref, onValue }
from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

onValue(ref(db,"queue/OP"), snap=>{
  document.getElementById("op").innerText =
    `OP → ${snap.val().serving}`;
});

onValue(ref(db,"queue/Emergency"), snap=>{
  document.getElementById("em").innerText =
    `Emergency → ${snap.val().serving}`;
});

onValue(ref(db,"queue/Gynaecologist"), snap=>{
  document.getElementById("gyn").innerText =
    `Gynaecologist → ${snap.val().serving}`;
});