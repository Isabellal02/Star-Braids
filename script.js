const form = document.getElementById("form-agendamento") || document.getElementById("agendamentoForm");
const horariosSelect = document.getElementById("horario");
const dataInput = document.getElementById("data");

let horariosDisponiveis = [];

// URL do Google Apps Script (nova)
const API_URL = "https://script.google.com/macros/s/AKfycbx0gLwJcXPnNUYKzfSlA9_C_0kFQxPl5-oH8TKrYZKfHWRZRohCAPTptU7Ig2ZuxWkk/exec";

// ===============================
// Inicialização
// ===============================
document.addEventListener("DOMContentLoaded", () => {
  if (dataInput) {
    const hoje = new Date().toISOString().split("T")[0];
    dataInput.min = hoje;
    dataInput.addEventListener("change", atualizarHorarios);
  }

  if (form) form.addEventListener("submit", enviarAgendamento);

  const telefoneInput = document.getElementById("telefone");
  if (telefoneInput) telefoneInput.addEventListener("input", (e) => formatarTelefone(e.target));

  carregarHorarios();
  criarFundoEstrelas();
});

// ===============================
// Buscar horários da planilha (Apps Script)
// ===============================
async function carregarHorarios() {
  try {
    const resposta = await fetch("https://script.google.com/macros/s/AKfycbx0gLwJcXPnNUYKzfSlA9_C_0kFQxPl5-oH8TKrYZKfHWRZRohCAPTptU7Ig2ZuxWkk/exec");
    const dados = await resposta.json();
    horariosDisponiveis = dados.horarios || [];
    console.log("Horários recebidos:", horariosDisponiveis);
    atualizarHorarios();
  } catch (erro) {
    console.error("Erro ao carregar horários:", erro);
    alert("Erro ao carregar horários. Tente novamente mais tarde.");
  }
}

// ===============================
// Atualizar <select> com base na data
// ===============================
function atualizarHorarios() {
  if (!horariosSelect || !dataInput.value) return;
  horariosSelect.innerHTML = "";

  const dataSelecionada = dataInput.value;
  const disponiveis = horariosDisponiveis.filter(h => h.data === dataSelecionada);

  if (disponiveis.length > 0) {
    const optionDefault = document.createElement("option");
    optionDefault.value = "";
    optionDefault.textContent = "Selecione um horário";
    horariosSelect.appendChild(optionDefault);

    disponiveis.forEach(h => {
      const opt = document.createElement("option");
      opt.value = h.horario;
      opt.textContent = h.horario;
      horariosSelect.appendChild(opt);
    });
  } else {
    const opt = document.createElement("option");
    opt.value = "";
    opt.textContent = "Nenhum horário disponível";
    opt.disabled = true;
    horariosSelect.appendChild(opt);
  }
}

// ===============================
// Enviar agendamento via GET (CORS fix)
// ===============================
async function enviarAgendamento(e) {
  e.preventDefault();

  const nome = document.getElementById("nome")?.value.trim();
  const telefone = document.getElementById("telefone")?.value.trim();
  const data = dataInput?.value;
  const horario = horariosSelect?.value;

  if (!nome || !telefone || !data || !horario) {
    alert("Por favor, preencha todos os campos!");
    return;
  }

  try {
    // Envia via GET para contornar CORS
    const params = new URLSearchParams({ nome, telefone, data, horario });
    const url = `${API_URL}?${params.toString()}`;
    const resposta = await fetch(url);
    const resultado = await resposta.json();

    if (resultado.sucesso) {
      alert("Agendamento realizado com sucesso!");

      const mensagem = `Olá ${nome}, seu agendamento na Stat Braids foi confirmado para ${data} às ${horario}. 🌟`;
      const numeroFormatado = telefone.replace(/\D/g, "");
      const link = `https://wa.me/55${numeroFormatado}?text=${encodeURIComponent(mensagem)}`;
      window.open(link, "_blank");

      form.reset();
      carregarHorarios();
    } else {
      alert("Erro: " + resultado.mensagem);
    }
  } catch (erro) {
    console.error("Erro ao enviar agendamento:", erro);
    alert("Ocorreu um erro ao enviar o agendamento.");
  }
}

// ===============================
// Formatar telefone (XX) XXXXX-XXXX
// ===============================
function formatarTelefone(input) {
  let valor = input.value.replace(/\D/g, "");
  if (valor.length > 11) valor = valor.slice(0, 11);

  if (valor.length <= 10) {
    input.value = valor.replace(/(\d{2})(\d{4})(\d{0,4})/, "($1) $2-$3").trim();
  } else {
    input.value = valor.replace(/(\d{2})(\d{5})(\d{0,4})/, "($1) $2-$3").trim();
  }
}

// ===============================
// Fundo de estrelinhas prateadas
// ===============================
function criarFundoEstrelas() {
  const canvas = document.createElement("canvas");
  canvas.style.position = "fixed";
  canvas.style.top = 0;
  canvas.style.left = 0;
  canvas.style.width = "100%";
  canvas.style.height = "100%";
  canvas.style.pointerEvents = "none";
  canvas.style.zIndex = "-1";
  document.body.appendChild(canvas);

  const ctx = canvas.getContext("2d");
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const estrelas = [];
  const quantidade = 100;

  for (let i = 0; i < quantidade; i++) {
    estrelas.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 1.5,
      alpha: Math.random()
    });
  }

  function desenhar() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    estrelas.forEach(s => {
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(192,192,192,${s.alpha})`; // prata
      ctx.fill();
    });
    requestAnimationFrame(desenhar);
  }

  desenhar();

  window.addEventListener("resize", () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  });
}
