
// GAROWE ECOLOGICAL MONITORING DASHBOARD
// Annual environmental trends using CSV datasets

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
    console.error("Chart unavailable:", canvasId);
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
        fill: true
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
              `${context.parsed.y.toFixed(3)} ${unit}`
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

// Initialize four environmental charts
const ndviChart = createChart(
  "ndviChart",
  "Annual Vegetation Index (NDVI)",
  "#168447",
  "NDVI"
);

const saviChart = createChart(
  "saviChart",
  "Soil-Adjusted Vegetation Index (SAVI)",
  "#70A83B",
  "SAVI"
);

const lstChart = createChart(
  "lstChart",
  "Land Surface Temperature (LST)",
  "#D97706",
  "Temperature"
);

const rainfallChart = createChart(
  "rainfallChart",
  "Annual Rainfall (CHIRPS)",
  "#2478C4",
  "Rainfall"
);

// Read CSV data
async function loadCSV(file) {
  const response = await fetch(file);

  if (!response.ok) {
    throw new Error("Could not load " + file);
  }

  const text = await response.text();
  const lines = text.trim().split(/\r?\n/);

  const headers = lines[0].split(",").map(h => h.trim());

  return lines.slice(1).map(line => {
    const values = line.split(",");
    const record = {};

    headers.forEach((header, index) => {
      record[header] = values[index]?.trim();
    });

    return record;
  });
}

// Load environmental indicator
async function loadIndicator(file, chart, valueField) {
  if (!chart) return;

  try {
    const records = await loadCSV(file);

    const validRecords = records
      .filter(record =>
        Number.isFinite(Number(record.year)) &&
        Number.isFinite(Number(record[valueField])) &&
        record[valueField] !== ""
      )
      .sort((a, b) => Number(a.year) - Number(b.year));

    chart.data.labels = validRecords.map(
      record => Number(record.year)
    );

    chart.data.datasets[0].data = validRecords.map(
      record => Number(record[valueField])
    );

    chart.update();

    console.log(file, valueField, "loaded:", validRecords.length);

  } catch (error) {
    console.error(file, error);
  }
}

// Initialize dashboard
async function initializeDashboard() {
  await Promise.all([
    loadIndicator(
      "Garoowe_Annual_Ecological_Statistics.csv",
      ndviChart,
      "NDVI"
    ),

    loadIndicator(
      "Garoowe_Annual_Ecological_Statistics.csv",
      saviChart,
      "SAVI"
    ),

    loadIndicator(
      "Garoowe_Annual_Ecological_Statistics.csv",
      lstChart,
      "LST"
    ),

    loadIndicator(
      "Garoowe_Annual_CHIRPS_Rainfall.csv",
      rainfallChart,
      "Rainfall"
    )
  ]);

  console.log("All four environmental charts initialized.");
}

initializeDashboard();
