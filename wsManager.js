const WebSocket = require('ws');
const low = require('lowdb');
const FileSync = require('lowdb/adapters/FileSync');

const adapter = new FileSync('db.json');
const db = low(adapter);

db.defaults({ mensagens: [] }).write();

const colors = ['green', 'yellow', 'blue', 'purple', 'pink', 'lime', 'amber', 'orange'];

function initWebSocket(httpServer) {
  const wsServer = new WebSocket.Server({ server: httpServer });
  const users = [];

  wsServer.on('connection', (ws) => {
    users.push(ws);

    const user = {
      nome: '',
      cor: colors[Math.floor(Math.random() * colors.length)]
    };

    // Envia histórico salvo no JSON ao conectar
    const historico = db.get('mensagens').value();
    historico.forEach((msg) => {
      ws.send(JSON.stringify({
        type: 'show-message',
        message: msg.message,
        sender: msg.sender,
        color: msg.color,
        side: 'right'
      }));
    });

    ws.send(JSON.stringify({
      type: 'show-message',
      message: 'Envie seu nome!',
      sender: 'Servidor',
      color: 'red',
      side: 'right'
    }));

    ws.on('message', (rawMessage) => {
      let data;
      try {
        data = JSON.parse(rawMessage.toString());
      } catch (e) {
        return;
      }

      if (data.type === 'set-name') {
        const nomeLimpo = String(data.message || '').trim();
        if (!nomeLimpo) return;

        user.nome = nomeLimpo;

        ws.send(JSON.stringify({
          type: 'show-message',
          message: `Seja bem vindo ${user.nome}!`,
          sender: 'Servidor',
          color: user.cor,
          side: 'right'
        }));

        users.forEach((client) => {
          if (client !== ws && client.readyState === WebSocket.OPEN) {
            client.send(JSON.stringify({
              type: 'show-message',
              message: `${user.nome} entrou no chat!`,
              sender: 'Servidor',
              color: user.cor,
              side: 'right'
            }));
          }
        });
      } else if (data.type === 'set-message') {
        const textoLimpo = String(data.message || '').trim();
        if (!textoLimpo) return;

        const registro = {
          sender: user.nome || 'Anônimo',
          message: textoLimpo,
          color: user.cor,
          dataHora: new Date().toISOString()
        };

        db.get('mensagens').push(registro).write();

        users.forEach((client) => {
          if (client.readyState === WebSocket.OPEN) {
            const side = client !== ws ? 'right' : 'left';
            client.send(JSON.stringify({
              type: 'show-message',
              message: textoLimpo,
              sender: registro.sender,
              color: registro.color,
              side
            }));
          }
        });
      }
    });

    ws.on('close', () => {
      const idx = users.indexOf(ws);
      if (idx !== -1) users.splice(idx, 1);
    });
  });
}

module.exports = { initWebSocket };
