export function gerarHtmlMapa(latitude, longitude, titulo) {
  const tituloEscapado = JSON.stringify(titulo);

  return `
<!DOCTYPE html>
<html>
  <head>
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <link rel="stylesheet" href="https://unpkg.com/leaflet/dist/leaflet.css" />
    <script src="https://unpkg.com/leaflet/dist/leaflet.js"></script>
    <style>html, body, #mapa { height: 100%; margin: 0; }</style>
  </head>
  <body>
    <div id="mapa"></div>
    <script>
      const mapa = L.map("mapa").setView([${latitude}, ${longitude}], 16);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "© OpenStreetMap contributors",
      }).addTo(mapa);
      L.marker([${latitude}, ${longitude}]).addTo(mapa).bindPopup(${tituloEscapado}).openPopup();
    </script>
  </body>
</html>
`;
}
