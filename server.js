const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');
const mime = require('mime-types');
const { initWebSocket } = require('./wsManager');

const PORT = 3000;
const publicDir = path.join(__dirname, 'public');

const server = http.createServer((request, response) => {
  const parsedUrl = url.parse(request.url, true);
  let pathname = parsedUrl.pathname === '/' ? '/chat.html' : parsedUrl.pathname;

  // Garante que o arquivo solicitado fique dentro da pasta public
  const caminhoCompleto = path.join(publicDir, path.normalize(pathname));
  if (!caminhoCompleto.startsWith(publicDir)) {
    response.writeHead(403, { 'Content-Type': 'text/html; charset=utf-8' });
    response.end('<h1>403 - Acesso negado</h1>');
    return;
  }

  const nomeArquivo = path.basename(caminhoCompleto) || 'chat.html';
  const tipoArquivo = mime.lookup(nomeArquivo) || 'application/octet-stream';

  fs.readFile(caminhoCompleto, (erro, conteudo) => {
    if (erro) {
      response.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
      response.write('<h1>404 - Página não encontrada</h1>');
      response.end();
    } else {
      response.writeHead(200, { 'Content-Type': tipoArquivo });
      response.write(conteudo);
      response.end();
    }
  });
});

initWebSocket(server);

server.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
