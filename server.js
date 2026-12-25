// MUNDO APP — porta de entrada do endereço curto mundo-app.onrender.com.
// Repassa tudo para o serviço principal (mesmo app, mesmos dados), sem
// redirecionar: a barra do navegador fica no endereço curto.
const http = require("http");
const https = require("https");

const ORIGIN_HOST = "portal-de-jogos-e-apps.onrender.com";
const PUBLIC_HOST = "mundo-app.onrender.com";
const TIMEOUT_MS = 60000; // o serviço principal grátis pode demorar a acordar
// Conexões reaproveitadas com o serviço principal: sem handshake TLS novo
// a cada arquivo (página, app.js, catálogo e capas abrem mais rápido).
const agent = new https.Agent({ keepAlive: true, maxSockets: 32, keepAliveMsecs: 30000 });

const HOP_HEADERS = new Set([
  "connection", "keep-alive", "proxy-authenticate", "proxy-authorization",
  "te", "trailer", "transfer-encoding", "upgrade",
]);

function errorPage(res) {
  if (res.headersSent) return res.destroy();
  const html = `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>MUNDO APP — Descubra. Jogue. Explore.</title>
<style>
  body{margin:0;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;
    background:linear-gradient(180deg,#0b5ed7,#083b8a);color:#fff;min-height:100vh;
    display:flex;align-items:center;justify-content:center;padding:24px;box-sizing:border-box}
  .card{background:#fff;color:#123;text-align:center;border-radius:20px;
    padding:32px 24px;max-width:380px;width:100%;box-shadow:0 12px 40px rgba(0,0,0,.35)}
  .logo{font-size:34px;font-weight:900;letter-spacing:.5px}
  .logo span{color:#f5b301}
  p{color:#456;line-height:1.5}
  a{display:inline-block;margin-top:10px;background:#f5b301;color:#123;font-weight:800;
    text-decoration:none;padding:13px 28px;border-radius:999px}
</style></head><body>
<div class="card">
  <div class="logo">MUNDO <span>APP</span></div>
  <p>O MUNDO APP está acordando. Isso pode levar um minutinho na primeira abertura.</p>
  <a href="/">Tentar de novo</a>
</div></body></html>`;
  res.writeHead(502, { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" });
  res.end(html);
}

const server = http.createServer((req, res) => {
  if (req.url === "/__proxy_health") {
    res.writeHead(200, { "Content-Type": "text/plain" });
    return res.end("ok");
  }

  const headers = {};
  for (const [name, value] of Object.entries(req.headers)) {
    if (!HOP_HEADERS.has(name) && name !== "host") headers[name] = value;
  }
  headers.host = ORIGIN_HOST;
  headers["x-forwarded-host"] = PUBLIC_HOST;
  headers["x-forwarded-proto"] = "https";
  const clientIp = req.socket.remoteAddress || "";
  headers["x-forwarded-for"] = req.headers["x-forwarded-for"]
    ? `${req.headers["x-forwarded-for"]}, ${clientIp}` : clientIp;

  const upstream = https.request(
    { host: ORIGIN_HOST, port: 443, method: req.method, path: req.url, headers, timeout: TIMEOUT_MS, agent },
    (up) => {
      const outHeaders = {};
      for (const [name, value] of Object.entries(up.headers)) {
        if (!HOP_HEADERS.has(name)) outHeaders[name] = value;
      }
      // Se o serviço principal redirecionar para o endereço antigo, mantém
      // o visitante no endereço curto.
      if (outHeaders.location) {
        outHeaders.location = String(outHeaders.location)
          .replace(`https://${ORIGIN_HOST}`, `https://${PUBLIC_HOST}`);
      }
      res.writeHead(up.statusCode || 502, outHeaders);
      up.pipe(res);
    }
  );

  upstream.on("timeout", () => { upstream.destroy(); errorPage(res); });
  upstream.on("error", () => errorPage(res));
  req.on("aborted", () => upstream.destroy());
  req.pipe(upstream);
});

const port = process.env.PORT || 3000;
server.listen(port, () => console.log(`MUNDO APP (endereço curto) ouvindo na porta ${port}`));
