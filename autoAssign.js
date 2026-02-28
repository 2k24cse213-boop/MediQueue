import { db } from "./firebase.js";
import { ref, get } 
from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

export async function autoAssignDoctor(department){

  const deptRef = ref(db, `departments/${department}`);
  const snap = await get(deptRef);

  if(!snap.exists()){
    alert("No doctors found in department");
    return null;
  }

  const doctors = snap.val();

  const attendanceSnap = await get(ref(db, "attendance"));
  const attendanceData = attendanceSnap.exists() ? attendanceSnap.val() : {};

  let leastDoctor = null;
  let minToken = Infinity;

  for(let doc in doctors){

    if(
      attendanceData[doc] &&
      attendanceData[doc].status === "Present"
    ){

      const tokenCount = doctors[doc].tokenCount || 0;

      if(tokenCount < minToken){
        minToken = tokenCount;
        leastDoctor = doc;
      }

    }

  }

  if(!leastDoctor){
    alert("No doctors are present now");
    return null;
  }

  return {
    doctor: leastDoctor
  };
}