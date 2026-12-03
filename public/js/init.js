$(document).ready(() => {
  let nome = '';
  let conectado = false;

  const protocoloWs = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  const connection = new WebSocket(`${protocoloWs}//${window.location.host}`);

  const adicionarMensagem = (remetente, texto, corMsg, lado) => {
    const margem = lado === 'right' ? 'margin-left: 40px;' : 'margin-right: 40px;';

    const linha = $('<div>')
      .addClass('row')
      .attr('style', `${margem} margin-bottom: 8px;`);

    const balao = $('<div>')
      .addClass(`col s12 ${corMsg} lighten-4 z-depth-1`)
      .css({ padding: '8px 12px', 'border-radius': '6px' });

    const autor = $('<strong>').text(`${remetente} diz:`);
    const conteudo = $('<span>').text(texto);

    balao.append(autor).append('<br>').append(conteudo);
    linha.append(balao);

    $('#chat').append(linha);
    $('#chat').scrollTop($('#chat')[0].scrollHeight);
  };

  connection.onopen = () => {
    conectado = true;
  };

  connection.onerror = (error) => {
    console.error('Erro WebSocket:', error);
  };

  connection.onmessage = (event) => {
    try {
      const dados = JSON.parse(event.data);
      if (dados.type === 'show-message') {
        adicionarMensagem(dados.sender, dados.message, dados.color, dados.side);
      }
    } catch (e) {
      console.error('Mensagem inválida:', e);
    }
  };

  const enviarMensagem = () => {
    const texto = $('#mensagem').val().trim();
    if (texto !== '' && conectado) {
      if (nome === '') {
        nome = texto;
        $('#mensagem').attr('placeholder', 'Digite sua mensagem...');
        connection.send(JSON.stringify({ type: 'set-name', message: texto }));
      } else {
        connection.send(JSON.stringify({ type: 'set-message', message: texto }));
      }
      $('#mensagem').val('').focus();
    }
  };

  $('#enviar').click(enviarMensagem);

  $('#mensagem').keypress((e) => {
    if (e.which === 13) {
      enviarMensagem();
    }
  });
});
