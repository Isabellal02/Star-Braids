const linkScript = 'https://script.google.com/macros/s/AKfycbzW7c4WIv3az9bp4GIEVrzV8ynvR0gpPs_h_ZNN_AA0JBafd47gWAxvzvu_H3hbXbX5/exec';

async function buscarAgendamentos() {
  const filtroData = document.getElementById('filtroData').value;
  const filtroServico = document.getElementById('filtroServico').value.trim().toLowerCase();
  const tabela = document.getElementById('tabelaAgendamentos');

  tabela.innerHTML = '<tr><td colspan="6">Carregando...</td></tr>';

  try {
    const res = await fetch(linkScript);
    const dados = await res.json();

    let agendamentos = dados.agendamentos || [];

    if (filtroData) {
      agendamentos = agendamentos.filter(a => a.data === filtroData);
    }

    if (filtroServico) {
      agendamentos = agendamentos.filter(a =>
        a.servico && a.servico.toLowerCase().includes(filtroServico)
      );
    }

    if (agendamentos.length === 0) {
      tabela.innerHTML = '<tr><td colspan="6">Nenhum agendamento encontrado.</td></tr>';
      return;
    }

    tabela.innerHTML = '';

    agendamentos.forEach(ag => {
      const linha = `
        <tr>
          <td>${formatarData(ag.data)}</td>
          <td>${ag.nome || '-'}</td>
          <td>${ag.servico || '-'}</td>
          <td>${ag.telefone || '-'}</td>
          <td>${ag.email || '-'}</td>
          <td>${ag.observacao || '-'}</td>
        </tr>`;
      tabela.innerHTML += linha;
    });

  } catch (erro) {
    alert('Erro ao buscar agendamentos: ' + erro.message);
    console.error(erro);
  }
}

function formatarData(dataIso) {
  if (!dataIso) return '';
  const [ano, mes, dia] = dataIso.split("-");
  return `${dia}/${mes}/${ano}`;
}
