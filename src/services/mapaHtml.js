export function gerarHtmlMapa(latitude, longitude, titulo) {
  // Embed oficial do Google Maps: não exige API key, só o par lat/lng.
  const src = `https://maps.google.com/maps?q=${latitude},${longitude}&z=16&output=embed`;
  const tituloEscapado = String(titulo ?? "").replace(/"/g, "&quot;");

  return `
<!DOCTYPE html>
<html>
  <head>
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${tituloEscapado}</title>
    <style>html, body, iframe { height: 100%; width: 100%; margin: 0; border: 0; }</style>
  </head>
  <body>
    <iframe src="${src}" title="${tituloEscapado}" allowfullscreen loading="lazy"></iframe>
  </body>
</html>
`;
}
