import { db } from "./firebase.js";
import { ref, get } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

console.log("Analytics JS Loaded");

// ================== LINE CHART ==================

const lineChart = new Chart(document.getElementById("lineChart"), {
  type: "line",
  data: {
    labels: [],
    datasets: [{
      label: "Patients per Hour",
      data: [],
      borderColor: "#163db4",
      backgroundColor: "rgba(78,115,223,0.2)",
      fill: true,
      tension: 0.4
    }]
  },
  options: {
    responsive: true,
    plugins: {
      legend: { display: true }
    }
  }
});

// ================== DOUGHNUT CHART ==================

const pieChart = new Chart(document.getElementById("pieChart"), {
  type: "doughnut",
  data: {
    labels: [],
    datasets: [{
      data: [],
      backgroundColor: ["#4e73df","#71db98","#961674","#ac2c20"]
    }]
  },
  options: {
    cutout: "65%",
    responsive: true,
    plugins: {
      legend: {
        display: true,
        position: "bottom"
      },
      datalabels: {
        color: "#fff",
        font: {
          weight: "bold",
          size: 13
        },
        formatter: (value, context) => {

          const dataArr = context.chart.data.datasets[0].data;
          const total = dataArr.reduce((a, b) => a + b, 0) || 1;
          const percentage = ((value / total) * 100).toFixed(0) + "%";
          const label = context.chart.data.labels[context.dataIndex];

          // Show Department Name inside slice
          return label;

          // If you want Name + Percentage use:
          // return label + "\n" + percentage;
        }
      }
    }
  },
  plugins: [ChartDataLabels]
});

// ================== BAR CHART (Doctor Load) ==================

const barChart = new Chart(document.getElementById("barChart"), {
  type: "bar",
  data: {
    labels: [],
    datasets: [{
      label: "Doctor Load",
      data: [],
      backgroundColor: "#1611b7"
    }]
  },
  options: {
    indexAxis: "y",
    responsive: true,
    plugins: {
      legend: { display: true }
    }
  }
});

// ================== TOTAL PATIENTS ==================

get(ref(db, "patients")).then(snapshot => {
  if (snapshot.exists()) {
    document.getElementById("totalPatients").innerText =
      Object.keys(snapshot.val()).length;
  } else {
    document.getElementById("totalPatients").innerText = 0;
  }
});

// ================== VISIT LOG ANALYTICS ==================

get(ref(db, "log")).then(snapshot => {

  if (!snapshot.exists()) return;

  const data = snapshot.val();
  const hours = {};
  const doctorCount = {};

  const totalVisits = Object.keys(data).length;
  document.getElementById("totalAppointments").innerText = totalVisits;

  Object.values(data).forEach(entry => {

    if (!entry.time) return;

    const dateObj = new Date(entry.time);
    const hour = dateObj.getHours();

    hours[hour] = (hours[hour] || 0) + 1;

    if (entry.doctor) {
      doctorCount[entry.doctor] =
        (doctorCount[entry.doctor] || 0) + 1;
    }
  });

  // ================== PEAK HOUR ==================

  let peakHour = "--";
  let max = 0;

  for (let h in hours) {
    if (hours[h] > max) {
      max = hours[h];
      peakHour = h + ":00";
    }
  }

  document.getElementById("peakHour").innerText = peakHour;

  // ================== AI PREDICTION ==================

  const activeHours = Object.keys(hours).length || 1;
  const avgPerHour = totalVisits / activeHours;
  const predicted = Math.round(avgPerHour * 1.4);

  document.getElementById("prediction").innerText =
    "Next rush ≈ " + predicted + " patients/hour";

  // ================== UPDATE LINE CHART ==================

  const sortedHours = Object.keys(hours).sort((a,b)=>a-b);

  lineChart.data.labels = sortedHours.map(h => h + ":00");
  lineChart.data.datasets[0].data =
    sortedHours.map(h => hours[h]);
  lineChart.update();

  // ================== UPDATE DOCTOR BAR CHART ==================

  barChart.data.labels = Object.keys(doctorCount);
  barChart.data.datasets[0].data = Object.values(doctorCount);
  barChart.update();

});

// ================== DEPARTMENT DISTRIBUTION ==================

get(ref(db, "queue")).then(snapshot => {

  if (!snapshot.exists()) return;

  const queueData = snapshot.val();
  const deptCount = {};

  Object.keys(queueData).forEach(dept => {
    if (typeof queueData[dept] === "object") {
      deptCount[dept] =
        Object.keys(queueData[dept]).length;
    }
  });

  pieChart.data.labels = Object.keys(deptCount);
  pieChart.data.datasets[0].data = Object.values(deptCount);
  pieChart.update();

});