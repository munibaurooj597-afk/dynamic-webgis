// Create the Leaflet map.
const map = L.map("map").setView([33.6844, 73.0479], 11);

// Add a basemap.
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  attribution: "&copy; OpenStreetMap contributors",
  maxZoom: 19
}).addTo(map);

// Choose a marker colour from the risk category.
function getMarkerColor(risk) {
  switch (risk) {
    case "Low": return "#2e8b57";
    case "Moderate": return "#e6b800";
    case "High": return "#e87500";
    case "Very High": return "#c62828";
    default: return "#3366cc";
  }
}

// Show the date in Pakistan time, e.g. 20/10/2026.
function formatDate(value) {
  return new Date(value).toLocaleDateString("en-GB", { timeZone: "Asia/Karachi" });
}

// Retrieve the records from the API.
async function loadStations() {
  const status = document.getElementById("status");
  const count = document.getElementById("station-count");

  try {
    status.textContent = "Loading data from the database...";

    const response = await fetch("/api/stations");
    if (!response.ok) {
      throw new Error("API request failed: " + response.status);
    }
    const geojson = await response.json();

    const stationLayer = L.geoJSON(geojson, {
      pointToLayer: function (feature, latlng) {
        const color = getMarkerColor(feature.properties.risk_level);
        return L.circleMarker(latlng, {
          radius: 8,
          color: color,
          fillColor: color,
          fillOpacity: 0.8,
          weight: 2
        });
      },
      onEachFeature: function (feature, layer) {
        const p = feature.properties;
        layer.bindPopup(`
          <strong>${p.station_name}</strong><br>
          Rainfall: ${p.rainfall_mm} mm<br>
          Risk category: ${p.risk_level}<br>
          Observation date: ${formatDate(p.observation_date)}
        `);
      }
    }).addTo(map);

    const numberOfStations = geojson.features.length;
    count.textContent = "Stations loaded: " + numberOfStations;
    status.textContent = "Data successfully loaded from PostGIS.";

    if (numberOfStations > 0) {
      map.fitBounds(stationLayer.getBounds(), { padding: [25, 25] });
    }
  } catch (error) {
    console.error(error);
    status.textContent = "Unable to load data. Check the server and database connection.";
  }
}

loadStations();