export function gerarHtmlMapa(latitude, longitude, titulo) {
  // Embed oficial do Google Maps: não exige API key, só o par lat/lng.
  const src = `https://maps.google.com/maps?q=${latitude},${longitude}&z=16&output=embed`;

  return `
<!DOCTYPE html>
<html>
  <head>
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <style>html, body, iframe { height: 100%; width: 100%; margin: 0; border: 0; }</style>
  </head>
  <body>
    <iframe src="${src}" allowfullscreen loading="lazy"></iframe>
  </body>
</html>
`;
}
