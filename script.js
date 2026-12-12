
// ===================================================
// GAROWE ECOLOGICAL MONITORING DASHBOARD
// Annual environmental trend visualization
// Period: 2000–2026
// ===================================================

const YEARS = Array.from(
  { length: 27 },
  (_, i) => 2000 + i
);

// Dashboard chart configuration
const chartOptions = {
  responsive: true,
  maintainAspectRatio: true,
  plugins: {
    legend: {
      display: true,
      position: "bottom"
    }
  },
  scales: {
    x: {
      title: {
        display: true,
        text: "Year"
      }
    }
  }
};

// Create chart
function createChart(canvasId, label, color, unit) {
  const canvas = document.getElementById(canvasId);

  if (!canvas || typeof Chart === "undefined") {
    console.error("Chart canvas or Chart.js unavailable:", canvasId);
    return null;
  }

  return new Chart(canvas, {
    type: "line",
    data: {
      labels: [],
      datasets: [{
        label: label,
        data: [],
        borderColor: color,
        backgroundColor: color + "22",
        borderWidth: 2,
        pointRadius: 3,
        tension: 0.25,
        fill: true,
        spanGaps: false
      }]
    },
    options: {
      ...chartOptions,
      plugins: {
        ...chartOptions.plugins,
        title: {
          display: true,
          text: label
        },
        tooltip: {
          callbacks: {
            label: context =>
              `${context.parsed.y} ${unit}`
          }
        }
      },
      scales: {
        ...chartOptions.scales,
        y: {
          title: {
            display: true,
            text: unit
          }
        }
      }
    }
  });
}

// Initialize dashboard charts
const ndviChart = createChart(
  "ndviChart",
  "Annual Vegetation Index (NDVI)",
  "#168447",
  "NDVI"
);

const rainfallChart = createChart(
  "rainfallChart",
  "Annual Rainfall (CHIRPS)",
  "#2478C4",
  "mm"
);

// Load annual environmental data
async function loadIndicator(file, chart, valueField) {
  if (!chart) return;

  try {
    const response = await fetch(file);

    if (!response.ok) {
      throw new Error("Dataset not available");
    }

    const records = await response.json();

    if (!Array.isArray(records)) {
      throw new Error("Invalid dataset format");
    }

    const validRecords = records
      .filter(record =>
        Number.isInteger(Number(record.year)) &&
        Number(record.year) >= 2000 &&
        Number(record.year) <= 2026 &&
        record[valueField] !== null &&
        Number.isFinite(Number(record[valueField]))
      )
      .sort((a, b) => Number(a.year) - Number(b.year));

    chart.data.labels = validRecords.map(
      record => record.year
    );

    chart.data.datasets[0].data = validRecords.map(
      record => Number(record[valueField])
    );

    chart.update();

    console.log(file, "loaded:", validRecords.length);

  } catch (error) {
    console.warn(file, error.message);
    chart.data.labels = [];
    chart.data.datasets[0].data = [];
    chart.update();
  }
}

// Load NDVI and rainfall datasets
async function initializeDashboard() {

  await Promise.all([
    loadIndicator(
      "data/annual_ndvi.json",
      ndviChart,
      "NDVI"
    ),

    loadIndicator(
      "data/annual_rainfall.json",
      rainfallChart,
      "Rainfall_mm"
    )
  ]);

  console.log(
    "Garowe ecological dashboard initialized."
  );
}

initializeDashboard();
