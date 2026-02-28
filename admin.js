import { db } from "./firebase.js";
import { ref, onValue, update }
from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

window.next = async (dept)=>{
  const r = ref(db, `queue/${dept}`);
  onValue(r, snap=>{
    const { serving, last } = snap.val();
    if(serving < last){
      update(r, { serving: serving + 1 });
    }
  }, { onlyOnce: true });
};

onValue(ref(db,"queue/OP"), snap=>{
  document.getElementById("opStatus").innerText =
    `Serving: ${snap.val().serving} | Total: ${snap.val().last}`;
});

onValue(ref(db,"queue/Emergency"), snap=>{
  document.getElementById("emStatus").innerText =
    `Serving: ${snap.val().serving} | Total: ${snap.val().last}`;
});

onValue(ref(db,"queue/Gynaecologist"), snap=>{
  document.getElementById("gynStatus").innerText =
    `Serving: ${snap.val().serving} | Total: ${snap.val().last}`;
});