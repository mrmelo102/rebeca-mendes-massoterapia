// ==================== CONFIGURAÇÃO & STORAGE ====================
const STORAGE_KEYS = {
  AGENDAMENTOS: 'rm_massoterapia_agendamentos_v1',
  HORARIOS: 'rm_massoterapia_horarios_v1',
  BLOQUEIOS: 'rm_massoterapia_bloqueios_v1',
  SERVICOS: 'rm_massoterapia_servicos_v1',
  AUTH: 'rm_massoterapia_gestor_auth',
  SESSION_MODE: 'rm_massoterapia_session_mode'
};

const CREDENCIAIS_GESTAO = {
  usuarios: ['admin', 'rebeca', 'rebecamendes'],
  senha: '1234'
};

const WHATSAPP_CLINICA = '5592999999999'; // Altere para o número oficial da clínica

const HORARIOS_INICIAIS = [
  '08:00', '09:00', '10:00', '11:00',
  '14:00', '15:00', '16:00', '17:00', '18:00'
];

const SERVICOS_INICIAIS = [
  { id: 'SRV-1', nome: 'Massagem Relaxante', valorSessao: 180, minPacote: 4, descontoPct: 10 },
  { id: 'SRV-2', nome: 'Liberação Miofascial', valorSessao: 200, minPacote: 4, descontoPct: 10 },
  { id: 'SRV-3', nome: 'Drenagem Linfática', valorSessao: 170, minPacote: 5, descontoPct: 12 },
  { id: 'SRV-4', nome: 'Massagem Desportiva', valorSessao: 210, minPacote: 4, descontoPct: 10 },
  { id: 'SRV-5', nome: 'Alívio Dor Lombar / Cervical', valorSessao: 190, minPacote: 3, descontoPct: 8 }
];

// Utilitários
function getHojeISO() {
  const d = new Date();
  const offset = d.getTimezoneOffset();
  const local = new Date(d.getTime() - offset * 60 * 1000);
  return local.toISOString().split('T')[0];
}

function somarDiasISO(baseISO, dias) {
  const d = new Date(baseISO + 'T00:00:00');
  d.setDate(d.getDate() + dias);
  const offset = d.getTimezoneOffset();
  const local = new Date(d.getTime() - offset * 60 * 1000);
  return local.toISOString().split('T')[0];
}

function getDiaSemanaCurto(isoDate) {
  const dias = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  const idx = new Date(isoDate + 'T00:00:00').getDay();
  return dias[idx];
}

function formatarDataBR(isoDate) {
  if (!isoDate) return '';
  const [ano, mes, dia] = isoDate.split('-');
  return `${dia}/${mes}/${ano}`;
}

function formatarMoeda(valor) {
  return Number(valor || 0).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  });
}

function calcularIdade(nascimentoISO) {
  if (!nascimentoISO) return null;
  const hoje = new Date();
  const nasc = new Date(nascimentoISO + 'T00:00:00');
  let idade = hoje.getFullYear() - nasc.getFullYear();
  const m = hoje.getMonth() - nasc.getMonth();
  if (m < 0 || (m === 0 && hoje.getDate() < nasc.getDate())) {
    idade--;
  }
  return idade >= 0 ? idade : null;
}

function aplicarMascaraTelefone(valor) {
  const nums = valor.replace(/\D/g, '').slice(0, 11);
  if (nums.length <= 2) return nums;
  if (nums.length <= 7) return `(${nums.slice(0, 2)}) ${nums.slice(2)}`;
  return `(${nums.slice(0, 2)}) ${nums.slice(2, 7)}-${nums.slice(7)}`;
}

let toastTimer = null;
function mostrarToast(mensagem) {
  const toast = document.getElementById('toastBanner');
  toast.textContent = mensagem;
  toast.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.add('hidden');
  }, 4200);
}

// Serviços & Tabela de Valores
function getServicos() {
  const raw = localStorage.getItem(STORAGE_KEYS.SERVICOS);
  if (raw) return JSON.parse(raw);
  localStorage.setItem(STORAGE_KEYS.SERVICOS, JSON.stringify(SERVICOS_INICIAIS));
  return [...SERVICOS_INICIAIS];
}

function saveServicos(lista) {
  localStorage.setItem(STORAGE_KEYS.SERVICOS, JSON.stringify(lista));
}

function calcularOrcamento(servicoId, qtdSessoes) {
  const servico = getServicos().find((s) => s.id === servicoId);
  if (!servico) {
    return { servico: null, valorUnitario: 0, descontoAplicado: 0, valorTotal: 0 };
  }
  const qtd = Math.max(1, parseInt(qtdSessoes, 10) || 1);
  const bruto = servico.valorSessao * qtd;
  const temDesconto =
    servico.minPacote &&
    servico.descontoPct > 0 &&
    qtd >= Number(servico.minPacote);

  const descontoPct = temDesconto ? Number(servico.descontoPct) : 0;
  const valorTotal = bruto * (1 - descontoPct / 100);

  return {
    servico,
    valorUnitario: Number(servico.valorSessao),
    descontoAplicado: descontoPct,
    valorTotal
  };
}

// Leitura e gravação de Agendamentos
function getAgendamentos() {
  const raw = localStorage.getItem(STORAGE_KEYS.AGENDAMENTOS);
  if (raw) return JSON.parse(raw);

  const hoje = getHojeISO();
  const seed = [
    {
      id: 'RM-' + Date.now(),
      nome: 'Camila Andrade Silva',
      nascimento: '1994-05-18',
      telefone: '(92) 99123-4567',
      endereco: 'Rua Teresina, 410 - Adrianópolis, Manaus - AM',
      dataAtendimento: hoje,
      horario: '18:00',
      servicoId: 'SRV-1',
      servicoNome: 'Massagem Relaxante',
      qtdSessoes: 1,
      valorUnitario: 180,
      valorTotal: 180,
      motivo: 'Tensão nos ombros e cervical',
      descricaoAtendimento: '',
      procedimentosSeguir: '',
      status: 'Agendado',
      criadoEm: new Date().toISOString()
    }
  ];
  localStorage.setItem(STORAGE_KEYS.AGENDAMENTOS, JSON.stringify(seed));
  return seed;
}

function saveAgendamentos(lista) {
  localStorage.setItem(STORAGE_KEYS.AGENDAMENTOS, JSON.stringify(lista));
}

function getHorariosAtivos() {
  const raw = localStorage.getItem(STORAGE_KEYS.HORARIOS);
  return raw ? JSON.parse(raw) : [...HORARIOS_INICIAIS];
}

function saveHorariosAtivos(horarios) {
  localStorage.setItem(STORAGE_KEYS.HORARIOS, JSON.stringify(horarios.sort()));
}

function getDatasBloqueadas() {
  const raw = localStorage.getItem(STORAGE_KEYS.BLOQUEIOS);
  return raw ? JSON.parse(raw) : [];
}

function saveDatasBloqueadas(datas) {
  localStorage.setItem(STORAGE_KEYS.BLOQUEIOS, JSON.stringify(datas.sort()));
}

// ==================== CONTROLE DA TELA INICIAL (LOGIN) ====================
const authGate = document.getElementById('authGate');
const appShell = document.getElementById('appShell');
const formSystemLogin = document.getElementById('formSystemLogin');
const loginUsuarioInput = document.getElementById('loginUsuario');
const loginSenhaInput = document.getElementById('loginSenha');
const authErro = document.getElementById('authErro');
const btnToggleSenha = document.getElementById('btnToggleSenha');

btnToggleSenha.addEventListener('click', () => {
  const isPass = loginSenhaInput.type === 'password';
  loginSenhaInput.type = isPass ? 'text' : 'password';
  btnToggleSenha.textContent = isPass ? 'Ocultar' : 'Mostrar';
});

function entrarNoSistema(modo) {
  sessionStorage.setItem(STORAGE_KEYS.SESSION_MODE, modo);
  if (modo === 'gestor') {
    sessionStorage.setItem(STORAGE_KEYS.AUTH, 'true');
  } else {
    sessionStorage.removeItem(STORAGE_KEYS.AUTH);
  }
  authGate.classList.add('hidden');
  appShell.classList.remove('hidden');
  alternarAmbiente(modo);
}

function sairDoSistema() {
  sessionStorage.removeItem(STORAGE_KEYS.SESSION_MODE);
  sessionStorage.removeItem(STORAGE_KEYS.AUTH);
  formSystemLogin.reset();
  authErro.classList.add('hidden');
  appShell.classList.add('hidden');
  authGate.classList.remove('hidden');
}

formSystemLogin.addEventListener('submit', (e) => {
  e.preventDefault();
  const usuario = loginUsuarioInput.value.trim().toLowerCase();
  const senha = loginSenhaInput.value.trim();

  if (CREDENCIAIS_GESTAO.usuarios.includes(usuario) && senha === CREDENCIAIS_GESTAO.senha) {
    authErro.classList.add('hidden');
    entrarNoSistema('gestor');
  } else {
    authErro.classList.remove('hidden');
  }
});

document.getElementById('btnAcessoPacienteDireto').addEventListener('click', () => {
  entrarNoSistema('paciente');
});

document.getElementById('btnSairSistema').addEventListener('click', () => {
  fecharDropdown();
  sairDoSistema();
});

// ==================== VERIFICAÇÃO DE DISPONIBILIDADE ====================
function verificarDisponibilidadeDia(dataISO, ignorarId = null) {
  const bloqueadas = getDatasBloqueadas();
  const diaSemana = new Date(dataISO + 'T00:00:00').getDay();

  if (diaSemana === 0) {
    return { disponivel: false, motivo: 'A clínica não realiza atendimentos aos domingos.', slots: [] };
  }
  if (bloqueadas.includes(dataISO)) {
    return { disponivel: false, motivo: 'Esta data está bloqueada pela gestão da clínica.', slots: [] };
  }

  const horariosAtivos = getHorariosAtivos();
  const agendamentos = getAgendamentos().filter(
    (ag) => ag.dataAtendimento === dataISO && ag.status !== 'Cancelado' && ag.id !== ignorarId
  );

  const agora = new Date();
  const hojeISO = getHojeISO();
  const horaAtualMinutos = agora.getHours() * 60 + agora.getMinutes();

  const slots = horariosAtivos.map((hora) => {
    const ocupadoPorAgenda = agendamentos.some((ag) => ag.horario === hora);
    const [h, m] = hora.split(':').map(Number);
    const horarioPassado = dataISO === hojeISO && (h * 60 + m) <= horaAtualMinutos;

    return {
      hora,
      livre: !ocupadoPorAgenda && !horarioPassado,
      motivoIndisponivel: ocupadoPorAgenda ? 'Ocupado' : horarioPassado ? 'Encerrado' : 'Livre'
    };
  });

  return { disponivel: true, motivo: '', slots };
}

// ==================== NAVEGAÇÃO ENTRE AMBIENTES (MENU SUSPENSO) ====================
const btnMenuToggle = document.getElementById('btnMenuToggle');
const dropdownMenu = document.getElementById('dropdownMenu');
const menuWrapper = document.getElementById('menuWrapper');
const btnEnvPaciente = document.getElementById('btnEnvPaciente');
const btnEnvGestor = document.getElementById('btnEnvGestor');
const viewPaciente = document.getElementById('viewPaciente');
const viewGestor = document.getElementById('viewGestor');

function fecharDropdown() {
  dropdownMenu.classList.add('hidden');
  btnMenuToggle.setAttribute('aria-expanded', 'false');
}

btnMenuToggle.addEventListener('click', (e) => {
  e.stopPropagation();
  const aberto = !dropdownMenu.classList.contains('hidden');
  if (aberto) {
    fecharDropdown();
  } else {
    dropdownMenu.classList.remove('hidden');
    btnMenuToggle.setAttribute('aria-expanded', 'true');
  }
});

document.addEventListener('click', (e) => {
  if (!menuWrapper.contains(e.target)) {
    fecharDropdown();
  }
});

function alternarAmbiente(ambiente) {
  fecharDropdown();
  if (ambiente === 'paciente') {
    btnEnvPaciente.classList.add('active');
    btnEnvGestor.classList.remove('active');
    viewPaciente.classList.add('active');
    viewGestor.classList.remove('active');
    popularSelectServicosPaciente();
    atualizarSlotsPaciente();
  } else {
    btnEnvGestor.classList.add('active');
    btnEnvPaciente.classList.remove('active');
    viewGestor.classList.add('active');
    viewPaciente.classList.remove('active');
    verificarSessaoGestor();
  }
}

btnEnvPaciente.addEventListener('click', () => alternarAmbiente('paciente'));
btnEnvGestor.addEventListener('click', () => alternarAmbiente('gestor'));

// ==================== LÓGICA DA ÁREA DO PACIENTE ====================
const formAgendamento = document.getElementById('formAgendamento');
const inputNascimento = document.getElementById('nascimento');
const idadeCalculada = document.getElementById('idadeCalculada');
const inputTelefone = document.getElementById('telefone');
const inputDataAtendimento = document.getElementById('dataAtendimento');
const slotsContainer = document.getElementById('slotsContainer');
const inputHorarioSelecionado = document.getElementById('horarioSelecionado');
const statusDataInfo = document.getElementById('statusDataInfo');
const resumoDiaTitulo = document.getElementById('resumoDiaTitulo');
const resumoSlotsLista = document.getElementById('resumoSlotsLista');
const inputMotivo = document.getElementById('motivo');
const formAlert = document.getElementById('formAlert');

const selectServicoPaciente = document.getElementById('selectServicoPaciente');
const boxSessoesPaciente = document.getElementById('boxSessoesPaciente');
const qtdSessoesPaciente = document.getElementById('qtdSessoesPaciente');
const valorTotalPaciente = document.getElementById('valorTotalPaciente');
const detalheCalculoPaciente = document.getElementById('detalheCalculoPaciente');
const infoDescontoPaciente = document.getElementById('infoDescontoPaciente');

function popularSelectServicosPaciente() {
  const servicos = getServicos();
  const atual = selectServicoPaciente.value;
  selectServicoPaciente.innerHTML =
    '<option value="">Selecione o tipo de atendimento...</option>' +
    servicos
      .map(
        (s) =>
          `<option value="${s.id}">${s.nome} — ${formatarMoeda(s.valorSessao)} / sessão</option>`
      )
      .join('');
  if (atual && servicos.some((s) => s.id === atual)) {
    selectServicoPaciente.value = atual;
  }
  atualizarCalculoPaciente();
}

function atualizarCalculoPaciente() {
  const servicoId = selectServicoPaciente.value;
  if (!servicoId) {
    boxSessoesPaciente.classList.add('hidden');
    return;
  }

  boxSessoesPaciente.classList.remove('hidden');
  const qtd = Math.max(1, parseInt(qtdSessoesPaciente.value, 10) || 1);
  qtdSessoesPaciente.value = qtd;

  const calc = calcularOrcamento(servicoId, qtd);
  valorTotalPaciente.textContent = formatarMoeda(calc.valorTotal);

  if (calc.descontoAplicado > 0) {
    detalheCalculoPaciente.textContent = `${qtd}x ${formatarMoeda(calc.valorUnitario)} (-${calc.descontoAplicado}% pacote)`;
    infoDescontoPaciente.textContent = `Desconto de pacote (${calc.descontoAplicado}%) aplicado!`;
    infoDescontoPaciente.style.color = 'var(--success)';
  } else {
    detalheCalculoPaciente.textContent = `${qtd} sessão(ões) x ${formatarMoeda(calc.valorUnitario)}`;
    if (calc.servico && calc.servico.minPacote && calc.servico.descontoPct > 0) {
      infoDescontoPaciente.textContent = `A partir de ${calc.servico.minPacote} sessões: ${calc.servico.descontoPct}% de desconto.`;
      infoDescontoPaciente.style.color = 'var(--text-muted)';
    } else {
      infoDescontoPaciente.textContent = '';
    }
  }
}

selectServicoPaciente.addEventListener('change', () => {
  qtdSessoesPaciente.value = 1;
  atualizarCalculoPaciente();
});

qtdSessoesPaciente.addEventListener('input', atualizarCalculoPaciente);

document.getElementById('btnMenosSessaoPac').addEventListener('click', () => {
  const v = Math.max(1, (parseInt(qtdSessoesPaciente.value, 10) || 1) - 1);
  qtdSessoesPaciente.value = v;
  atualizarCalculoPaciente();
});

document.getElementById('btnMaisSessaoPac').addEventListener('click', () => {
  const v = Math.min(30, (parseInt(qtdSessoesPaciente.value, 10) || 1) + 1);
  qtdSessoesPaciente.value = v;
  atualizarCalculoPaciente();
});

popularSelectServicosPaciente();

inputDataAtendimento.min = getHojeISO();
inputNascimento.max = getHojeISO();

inputNascimento.addEventListener('change', () => {
  const idade = calcularIdade(inputNascimento.value);
  idadeCalculada.textContent = idade !== null ? `Idade calculada: ${idade} anos` : '';
});

inputTelefone.addEventListener('input', (e) => {
  e.target.value = aplicarMascaraTelefone(e.target.value);
});

function atualizarSlotsPaciente() {
  const dataISO = inputDataAtendimento.value;
  inputHorarioSelecionado.value = '';

  if (!dataISO) {
    slotsContainer.innerHTML = '<p class="empty-slots">Escolha primeiro a data de atendimento acima.</p>';
    resumoDiaTitulo.textContent = 'Selecione uma data no formulário';
    resumoSlotsLista.innerHTML = '<p class="muted-text">Os horários livres e ocupados da data escolhida aparecerão aqui automaticamente.</p>';
    return;
  }

  const resultado = verificarDisponibilidadeDia(dataISO);
  resumoDiaTitulo.textContent = `Agenda de ${formatarDataBR(dataISO)}`;

  if (!resultado.disponivel) {
    statusDataInfo.textContent = resultado.motivo;
    slotsContainer.innerHTML = `<p class="empty-slots">${resultado.motivo}</p>`;
    resumoSlotsLista.innerHTML = `<p class="empty-slots">${resultado.motivo}</p>`;
    return;
  }

  const livresCount = resultado.slots.filter((s) => s.livre).length;
  statusDataInfo.textContent = `${livresCount} horário(s) disponível(is) neste dia.`;

  slotsContainer.innerHTML = '';
  resumoSlotsLista.innerHTML = '';

  resultado.slots.forEach((slot) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'slot-btn';
    btn.textContent = slot.hora;
    btn.disabled = !slot.livre;
    btn.title = slot.livre ? `Selecionar ${slot.hora}` : `Horário ${slot.motivoIndisponivel}`;

    if (slot.livre) {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.slot-btn').forEach((b) => b.classList.remove('selected'));
        btn.classList.add('selected');
        inputHorarioSelecionado.value = slot.hora;
      });
    }
    slotsContainer.appendChild(btn);

    const row = document.createElement('div');
    row.className = `resumo-item ${slot.livre ? 'livre' : 'ocupado'}`;
    row.innerHTML = `<span>${slot.hora}</span><span>${slot.motivoIndisponivel}</span>`;
    resumoSlotsLista.appendChild(row);
  });
}

inputDataAtendimento.addEventListener('change', atualizarSlotsPaciente);

formAgendamento.addEventListener('submit', (e) => {
  e.preventDefault();
  formAlert.classList.add('hidden');

  const nome = document.getElementById('nome').value.trim();
  const nascimento = inputNascimento.value;
  const telefone = inputTelefone.value.trim();
  const endereco = document.getElementById('endereco').value.trim();
  const dataAtendimento = inputDataAtendimento.value;
  const horario = inputHorarioSelecionado.value;
  const servicoId = selectServicoPaciente.value;
  const qtdSessoes = Math.max(1, parseInt(qtdSessoesPaciente.value, 10) || 1);
  const motivo = inputMotivo.value.trim();

  if (!nome || !nascimento || telefone.length < 14 || !endereco || !dataAtendimento || !horario || !servicoId || !motivo) {
    formAlert.textContent = 'Por favor, preencha todos os campos obrigatórios, selecione o tipo de atendimento e um horário disponível.';
    formAlert.classList.remove('hidden');
    return;
  }

  const check = verificarDisponibilidadeDia(dataAtendimento);
  const slotLivre = check.disponivel && check.slots.some((s) => s.hora === horario && s.livre);
  if (!slotLivre) {
    formAlert.textContent = 'Este horário acabou de ficar indisponível. Escolha outro horário livre.';
    formAlert.classList.remove('hidden');
    atualizarSlotsPaciente();
    return;
  }

  const calc = calcularOrcamento(servicoId, qtdSessoes);

  const novoRegistro = {
    id: 'RM-' + Math.floor(100000 + Math.random() * 900000),
    nome,
    nascimento,
    telefone,
    endereco,
    dataAtendimento,
    horario,
    servicoId: calc.servico.id,
    servicoNome: calc.servico.nome,
    qtdSessoes,
    valorUnitario: calc.valorUnitario,
    valorTotal: calc.valorTotal,
    motivo,
    descricaoAtendimento: '',
    procedimentosSeguir: '',
    status: 'Agendado',
    criadoEm: new Date().toISOString()
  };

  const lista = getAgendamentos();
  lista.push(novoRegistro);
  saveAgendamentos(lista);

  // Abre automaticamente a Ficha PDF do Paciente com botão de impressão
  exibirFichaPDFPaciente(novoRegistro);

  formAgendamento.reset();
  idadeCalculada.textContent = '';
  boxSessoesPaciente.classList.add('hidden');
  atualizarSlotsPaciente();
});

// ==================== VISUALIZADOR DE FICHA PDF & IMPRESSÃO ====================
const modalConfirmacao = document.getElementById('modalConfirmacao');
const btnImprimirFicha = document.getElementById('btnImprimirFicha');
const btnCopiarComprovante = document.getElementById('btnCopiarComprovante');
const btnWhatsAppClinica = document.getElementById('btnWhatsAppClinica');
const btnFecharModal = document.getElementById('btnFecharModal');

function exibirFichaPDFPaciente(reg) {
  const idade = calcularIdade(reg.nascimento);
  const dataEmissao = formatarDataBR(getHojeISO());

  document.getElementById('pdfProtocolo').textContent = reg.id;
  document.getElementById('pdfDataEmissao').textContent = `Emitido em: ${dataEmissao}`;
  document.getElementById('pdfNome').textContent = reg.nome;
  document.getElementById('pdfNascimentoIdade').textContent = `${formatarDataBR(reg.nascimento)}${idade !== null ? ` (${idade} anos)` : ''}`;
  document.getElementById('pdfTelefone').textContent = reg.telefone;
  document.getElementById('pdfEndereco').textContent = reg.endereco;
  document.getElementById('pdfDataAtendimento').textContent = formatarDataBR(reg.dataAtendimento);
  document.getElementById('pdfHorario').textContent = reg.horario;
  document.getElementById('pdfServico').textContent = reg.servicoNome || 'Atendimento Massoterapêutico';
  document.getElementById('pdfQtdSessoes').textContent = `${reg.qtdSessoes || 1} sessão(ões)`;
  document.getElementById('pdfValorUnitario').textContent = formatarMoeda(reg.valorUnitario || 0);
  document.getElementById('pdfValorTotal').textContent = formatarMoeda(reg.valorTotal || 0);
  document.getElementById('pdfMotivo').textContent = reg.motivo;

  const textoComprovante =
    `*Ficha de Cadastro e Agendamento - Rebeca Mendes Massoterapia*\n` +
    `Protocolo: ${reg.id}\n` +
    `Paciente: ${reg.nome}\n` +
    `Nascimento: ${formatarDataBR(reg.nascimento)}\n` +
    `Telefone: ${reg.telefone}\n` +
    `Endereço: ${reg.endereco}\n` +
    `Data: ${formatarDataBR(reg.dataAtendimento)} às ${reg.horario}\n` +
    `Atendimento: ${reg.servicoNome} (${reg.qtdSessoes} sessão(ões))\n` +
    `Valor Total: ${formatarMoeda(reg.valorTotal)}\n` +
    `Observações: ${reg.motivo}`;

  btnImprimirFicha.onclick = () => {
    window.print();
  };

  btnCopiarComprovante.onclick = () => {
    navigator.clipboard.writeText(textoComprovante);
    btnCopiarComprovante.textContent = 'Dados Copiados!';
    setTimeout(() => (btnCopiarComprovante.textContent = 'Copiar Dados'), 2200);
  };

  btnWhatsAppClinica.href = `https://wa.me/${WHATSAPP_CLINICA}?text=${encodeURIComponent(textoComprovante)}`;
  modalConfirmacao.classList.remove('hidden');
}

btnFecharModal.addEventListener('click', () => {
  modalConfirmacao.classList.add('hidden');
});

// ==================== LÓGICA DA ÁREA DO GESTOR ====================
const gestorLoginBox = document.getElementById('gestorLoginBox');
const gestorDashboard = document.getElementById('gestorDashboard');
const formLoginGestor = document.getElementById('formLoginGestor');
const loginErro = document.getElementById('loginErro');

function verificarSessaoGestor() {
  const autenticado = sessionStorage.getItem(STORAGE_KEYS.AUTH) === 'true';
  if (autenticado) {
    gestorLoginBox.classList.add('hidden');
    gestorDashboard.classList.remove('hidden');
    renderizarDashboardGestor();
  } else {
    gestorLoginBox.classList.remove('hidden');
    gestorDashboard.classList.add('hidden');
  }
}

formLoginGestor.addEventListener('submit', (e) => {
  e.preventDefault();
  const pin = document.getElementById('pinGestor').value;
  if (pin === CREDENCIAIS_GESTAO.senha) {
    sessionStorage.setItem(STORAGE_KEYS.AUTH, 'true');
    loginErro.classList.add('hidden');
    formLoginGestor.reset();
    verificarSessaoGestor();
  } else {
    loginErro.classList.remove('hidden');
  }
});

// Filtros e Renderização da Tabela (Pacientes Aguardando Atendimento)
const filtroBusca = document.getElementById('filtroBusca');
const filtroData = document.getElementById('filtroData');

[filtroBusca, filtroData].forEach((el) => {
  el.addEventListener('input', renderizarDashboardGestor);
});

document.getElementById('btnLimparFiltros').addEventListener('click', () => {
  filtroBusca.value = '';
  filtroData.value = '';
  renderizarDashboardGestor();
});

function renderizarDashboardGestor() {
  const todos = getAgendamentos().sort((a, b) =>
    `${a.dataAtendimento} ${a.horario}`.localeCompare(`${b.dataAtendimento} ${b.horario}`)
  );

  const hoje = getHojeISO();
  const aguardando = todos.filter((a) => a.status === 'Agendado');
  const finalizados = todos.filter((a) => a.status === 'Concluído');

  document.getElementById('kpiHoje').textContent = aguardando.filter(
    (a) => a.dataAtendimento === hoje
  ).length;
  document.getElementById('kpiFuturos').textContent = aguardando.length;
  document.getElementById('kpiTotal').textContent = todos.reduce(
    (acc, item) => acc + (Number(item.qtdSessoes) || 1),
    0
  );
  const pacientesUnicos = new Set(todos.map((a) => a.telefone));
  document.getElementById('kpiPacientes').textContent = pacientesUnicos.size;
  document.getElementById('badgeFinalizadosCount').textContent = finalizados.length;

  const termo = filtroBusca.value.toLowerCase();
  const dataFiltro = filtroData.value;

  const filtrados = aguardando.filter((item) => {
    const matchBusca =
      item.nome.toLowerCase().includes(termo) ||
      item.telefone.toLowerCase().includes(termo);
    const matchData = !dataFiltro || item.dataAtendimento === dataFiltro;
    return matchBusca && matchData;
  });

  const tbody = document.getElementById('tabelaAgendamentosBody');
  if (filtrados.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:#5b6d66;">Nenhum paciente aguardando atendimento no momento.</td></tr>';
  } else {
    tbody.innerHTML = filtrados
      .map((item) => {
        const idade = calcularIdade(item.nascimento);
        const servicoLabel = item.servicoNome || 'Atendimento';
        const qtd = item.qtdSessoes || 1;
        const total = item.valorTotal != null ? formatarMoeda(item.valorTotal) : '—';
        const temProntuario = Boolean(item.descricaoAtendimento || item.procedimentosSeguir);
        return `
          <tr>
            <td><strong>${formatarDataBR(item.dataAtendimento)}</strong><br>${item.horario}</td>
            <td><strong>${item.nome}</strong><br><small>${idade !== null ? idade + ' anos' : ''}</small></td>
            <td>${item.telefone}<br><small>${item.endereco}</small></td>
            <td>
              <strong>${servicoLabel}</strong> (${qtd}x) — <strong style="color:var(--emerald-800);">${total}</strong><br>
              <small>${item.motivo}</small>
              ${temProntuario ? '<br><small style="color:var(--success);font-weight:700;">• Prontuário iniciado</small>' : ''}
            </td>
            <td><span class="status-pill status-Agendado">Aguardando</span></td>
            <td>
              <div class="row-actions-3">
                <button type="button" class="action-btn atendimento" onclick="abrirAmbienteAtendimento('${item.id}')">Atendimento</button>
                <button type="button" class="action-btn concluido" onclick="concluirAtendimentoRapido('${item.id}')">Concluído</button>
                <button type="button" class="action-btn reagendar" onclick="abrirModalReagendamento('${item.id}')">Reagendamento</button>
              </div>
            </td>
          </tr>
        `;
      })
      .join('');
  }

  renderizarConfiguracoesAgenda();
}

// ==================== AÇÃO 1: BOTÃO CONCLUÍDO ====================
window.concluirAtendimentoRapido = function (id) {
  const reg = getAgendamentos().find((item) => item.id === id);
  if (!reg) return;

  const lista = getAgendamentos().map((item) =>
    item.id === id
      ? {
          ...item,
          status: 'Concluído',
          finalizadoEm: new Date().toISOString()
        }
      : item
  );
  saveAgendamentos(lista);
  renderizarDashboardGestor();
  mostrarToast(`Atendimento de ${reg.nome} finalizado! As informações foram enviadas para Atendimentos Finalizados.`);
};

// ==================== AÇÃO 2: BOTÃO ATENDIMENTO (PRONTUÁRIO CLÍNICO) ====================
const modalAtendimentoClinico = document.getElementById('modalAtendimentoClinico');
const formAtendimentoClinico = document.getElementById('formAtendimentoClinico');

window.abrirAmbienteAtendimento = function (id) {
  const reg = getAgendamentos().find((item) => item.id === id);
  if (!reg) return;

  const idade = calcularIdade(reg.nascimento);
  document.getElementById('clinicoAgendamentoId').value = reg.id;
  document.getElementById('clinicoDescricao').value = reg.descricaoAtendimento || '';
  document.getElementById('clinicoProcedimentos').value = reg.procedimentosSeguir || '';

  document.getElementById('clinicoPacienteResumo').innerHTML = `
    <strong>Paciente:</strong> ${reg.nome} ${idade !== null ? `(${idade} anos)` : ''} • <strong>Tel:</strong> ${reg.telefone}<br>
    <strong>Protocolo:</strong> ${reg.servicoNome || 'Atendimento'} (${reg.qtdSessoes || 1} sessão(ões)) • <strong>Data:</strong> ${formatarDataBR(reg.dataAtendimento)} às ${reg.horario}<br>
    <strong>Queixa / Observação inicial:</strong> ${reg.motivo}
  `;

  modalAtendimentoClinico.classList.remove('hidden');
};

document.getElementById('btnFecharAtendimentoClinico').addEventListener('click', () => {
  modalAtendimentoClinico.classList.add('hidden');
});

function salvarDadosClinicos(concluirAoSalvar) {
  const id = document.getElementById('clinicoAgendamentoId').value;
  const descricao = document.getElementById('clinicoDescricao').value.trim();
  const procedimentos = document.getElementById('clinicoProcedimentos').value.trim();

  if (concluirAoSalvar && (!descricao || !procedimentos)) {
    alert('Preencha a descrição do atendimento e os procedimentos a seguir antes de concluir.');
    return;
  }

  let nomePaciente = '';
  const lista = getAgendamentos().map((item) => {
    if (item.id !== id) return item;
    nomePaciente = item.nome;
    return {
      ...item,
      descricaoAtendimento: descricao,
      procedimentosSeguir: procedimentos,
      status: concluirAoSalvar ? 'Concluído' : item.status,
      finalizadoEm: concluirAoSalvar ? new Date().toISOString() : item.finalizadoEm
    };
  });

  saveAgendamentos(lista);
  modalAtendimentoClinico.classList.add('hidden');
  renderizarDashboardGestor();

  if (concluirAoSalvar) {
    mostrarToast(`Atendimento de ${nomePaciente} finalizado! Prontuário enviado para Atendimentos Finalizados.`);
  } else {
    mostrarToast(`Prontuário de ${nomePaciente} salvo com sucesso.`);
  }
}

document.getElementById('btnSalvarFichaApenas').addEventListener('click', () => {
  salvarDadosClinicos(false);
});

formAtendimentoClinico.addEventListener('submit', (e) => {
  e.preventDefault();
  salvarDadosClinicos(true);
});

// ==================== AÇÃO 3: BOTÃO REAGENDAMENTO ====================
const modalReagendamento = document.getElementById('modalReagendamento');
const reagendamentoDatasGrid = document.getElementById('reagendamentoDatasGrid');
const reagendamentoHorariosGrid = document.getElementById('reagendamentoHorariosGrid');
const reagendamentoErro = document.getElementById('reagendamentoErro');

window.abrirModalReagendamento = function (id) {
  const reg = getAgendamentos().find((item) => item.id === id);
  if (!reg) return;

  document.getElementById('reagendamentoId').value = reg.id;
  document.getElementById('reagendamentoDataSelecionada').value = '';
  document.getElementById('reagendamentoHoraSelecionada').value = '';
  reagendamentoErro.classList.add('hidden');

  document.getElementById('reagendamentoResumoAtual').innerHTML = `
    <strong>Paciente:</strong> ${reg.nome} • <strong>Atendimento:</strong> ${reg.servicoNome || 'Sessão'}<br>
    <strong>Agendamento atual:</strong> ${formatarDataBR(reg.dataAtendimento)} às <strong>${reg.horario}</strong>
  `;

  const hoje = getHojeISO();
  const datasDisponiveis = [];

  for (let i = 0; i < 21; i++) {
    const dataISO = somarDiasISO(hoje, i);
    const disp = verificarDisponibilidadeDia(dataISO, reg.id);
    if (disp.disponivel) {
      const livres = disp.slots.filter((s) => s.livre).length;
      if (livres > 0) {
        datasDisponiveis.push({ dataISO, livres, slots: disp.slots });
      }
    }
  }

  reagendamentoHorariosGrid.innerHTML = '<p class="empty-slots">Selecione uma data disponível acima.</p>';

  if (datasDisponiveis.length === 0) {
    reagendamentoDatasGrid.innerHTML = '<p class="empty-slots">Nenhuma data livre encontrada nos próximos 21 dias.</p>';
  } else {
    reagendamentoDatasGrid.innerHTML = '';
    datasDisponiveis.forEach((dObj) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'reag-date-card';
      card.innerHTML = `
        <span>${getDiaSemanaCurto(dObj.dataISO)}</span>
        <strong>${formatarDataBR(dObj.dataISO).slice(0, 5)}</strong>
        <small>${dObj.livres} livre(s)</small>
      `;

      card.addEventListener('click', () => {
        document.querySelectorAll('.reag-date-card').forEach((c) => c.classList.remove('selected'));
        card.classList.add('selected');
        document.getElementById('reagendamentoDataSelecionada').value = dObj.dataISO;
        document.getElementById('reagendamentoHoraSelecionada').value = '';
        renderizarHorariosReagendamento(dObj.slots);
      });

      reagendamentoDatasGrid.appendChild(card);
    });
  }

  modalReagendamento.classList.remove('hidden');
};

function renderizarHorariosReagendamento(slots) {
  reagendamentoHorariosGrid.innerHTML = '';
  slots.forEach((slot) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'slot-btn';
    btn.textContent = slot.hora;
    btn.disabled = !slot.livre;

    if (slot.livre) {
      btn.addEventListener('click', () => {
        reagendamentoHorariosGrid.querySelectorAll('.slot-btn').forEach((b) => b.classList.remove('selected'));
        btn.classList.add('selected');
        document.getElementById('reagendamentoHoraSelecionada').value = slot.hora;
        reagendamentoErro.classList.add('hidden');
      });
    }
    reagendamentoHorariosGrid.appendChild(btn);
  });
}

document.getElementById('btnFecharReagendamento').addEventListener('click', () => {
  modalReagendamento.classList.add('hidden');
});

document.getElementById('btnCancelarReagendamento').addEventListener('click', () => {
  modalReagendamento.classList.add('hidden');
});

document.getElementById('btnConfirmarReagendamento').addEventListener('click', () => {
  const id = document.getElementById('reagendamentoId').value;
  const novaData = document.getElementById('reagendamentoDataSelecionada').value;
  const novoHorario = document.getElementById('reagendamentoHoraSelecionada').value;

  if (!novaData || !novoHorario) {
    reagendamentoErro.classList.remove('hidden');
    return;
  }

  let nomePaciente = '';
  const lista = getAgendamentos().map((item) => {
    if (item.id !== id) return item;
    nomePaciente = item.nome;
    return {
      ...item,
      dataAtendimento: novaData,
      horario: novoHorario
    };
  });

  saveAgendamentos(lista);
  modalReagendamento.classList.add('hidden');
  renderizarDashboardGestor();
  mostrarToast(`Reagendamento de ${nomePaciente} confirmado para ${formatarDataBR(novaData)} às ${novoHorario}.`);
});

// ==================== MODAL: ATENDIMENTOS FINALIZADOS ====================
const modalFinalizados = document.getElementById('modalFinalizados');
const filtroFinBusca = document.getElementById('filtroFinBusca');
const filtroFinData = document.getElementById('filtroFinData');

document.getElementById('btnAbrirFinalizados').addEventListener('click', () => {
  renderizarAtendimentosFinalizados();
  modalFinalizados.classList.remove('hidden');
});

document.getElementById('btnFecharFinalizados').addEventListener('click', () => {
  modalFinalizados.classList.add('hidden');
});

[filtroFinBusca, filtroFinData].forEach((el) => {
  el.addEventListener('input', renderizarAtendimentosFinalizados);
});

document.getElementById('btnLimparFinBusca').addEventListener('click', () => {
  filtroFinBusca.value = '';
  filtroFinData.value = '';
  renderizarAtendimentosFinalizados();
});

function renderizarAtendimentosFinalizados() {
  const termo = filtroFinBusca.value.toLowerCase();
  const dataFiltro = filtroFinData.value;

  const finalizados = getAgendamentos()
    .filter((a) => a.status === 'Concluído')
    .sort((a, b) => `${b.dataAtendimento} ${b.horario}`.localeCompare(`${a.dataAtendimento} ${a.horario}`))
    .filter((item) => {
      const matchNome =
        item.nome.toLowerCase().includes(termo) ||
        item.telefone.toLowerCase().includes(termo);
      const matchData = !dataFiltro || item.dataAtendimento === dataFiltro;
      return matchNome && matchData;
    });

  const container = document.getElementById('listaFinalizadosContainer');

  if (finalizados.length === 0) {
    container.innerHTML = '<p class="empty-slots" style="text-align:center;">Nenhum atendimento finalizado encontrado.</p>';
    return;
  }

  container.innerHTML = finalizados
    .map((item) => {
      const desc = item.descricaoAtendimento || 'Finalizado sem descrição detalhada registrada.';
      const proc = item.procedimentosSeguir || 'Nenhuma orientação pós-atendimento registrada.';
      const telLimpo = item.telefone.replace(/\D/g, '');
      const msgWhats =
        `*Rebeca Mendes Massoterapia — Orientações Pós-Atendimento*\n` +
        `Olá, ${item.nome}!\n` +
        `*Atendimento:* ${item.servicoNome || 'Sessão'} (${formatarDataBR(item.dataAtendimento)})\n` +
        `*Procedimentos a seguir:* ${proc}`;

      return `
        <article class="finalizado-card">
          <div class="finalizado-header">
            <div>
              <strong style="font-size:1rem;color:var(--emerald-900);">${item.nome}</strong>
              <span style="font-size:0.82rem;color:var(--text-muted);"> • ${item.telefone}</span><br>
              <small style="color:var(--emerald-800);font-weight:600;">
                ${item.servicoNome || 'Atendimento'} (${item.qtdSessoes || 1}x) — ${formatarMoeda(item.valorTotal || 0)}
              </small>
            </div>
            <div style="text-align:right;">
              <span class="status-pill status-Concluído">Finalizado</span><br>
              <small style="color:var(--text-muted);">${formatarDataBR(item.dataAtendimento)} às ${item.horario}</small>
            </div>
          </div>

          <div class="finalizado-body">
            <div class="prontuario-box">
              <strong>Descrição do Atendimento</strong>
              <p>${desc}</p>
            </div>
            <div class="prontuario-box">
              <strong>Procedimentos que o Paciente Deverá Seguir</strong>
              <p>${proc}</p>
            </div>
          </div>

          <div class="finalizado-actions">
            <button type="button" class="mini-btn" onclick="abrirFichaPorId('${item.id}')">Ficha PDF / Imprimir</button>
            <button type="button" class="mini-btn" onclick="editarProntuarioFinalizado('${item.id}')">Editar Prontuário</button>
            <a href="https://wa.me/55${telLimpo}?text=${encodeURIComponent(msgWhats)}" target="_blank" rel="noopener" class="mini-btn" style="text-decoration:none;color:var(--emerald-900);">
              Enviar Orientações no WhatsApp
            </a>
          </div>
        </article>
      `;
    })
    .join('');
}

window.abrirFichaPorId = function (id) {
  const reg = getAgendamentos().find((a) => a.id === id);
  if (reg) exibirFichaPDFPaciente(reg);
};

window.editarProntuarioFinalizado = function (id) {
  modalFinalizados.classList.add('hidden');
  abrirAmbienteAtendimento(id);
};

// ==================== CONFIGURAÇÃO DA AGENDA (HORÁRIOS & BLOQUEIOS) ====================
function renderizarConfiguracoesAgenda() {
  const ativos = getHorariosAtivos();
  const container = document.getElementById('configHorariosList');

  container.innerHTML = HORARIOS_INICIAIS.map(
    (hora) => `
      <label class="config-slot-toggle">
        <input type="checkbox" ${ativos.includes(hora) ? 'checked' : ''} onchange="toggleHorarioPadrao('${hora}', this.checked)" />
        <span>${hora}</span>
      </label>
    `
  ).join('');

  const bloqueadas = getDatasBloqueadas();
  const ul = document.getElementById('listaDatasBloqueadas');
  ul.innerHTML = bloqueadas.length
    ? bloqueadas
        .map(
          (d) => `
          <li>
            <span>${formatarDataBR(d)}</span>
            <button type="button" class="mini-btn danger" onclick="removerBloqueioData('${d}')">Liberar</button>
          </li>
        `
        )
        .join('')
    : '<li style="color:#5b6d66;">Nenhuma data bloqueada.</li>';
}

window.toggleHorarioPadrao = function (hora, checked) {
  let ativos = getHorariosAtivos();
  if (checked && !ativos.includes(hora)) {
    ativos.push(hora);
  } else if (!checked) {
    ativos = ativos.filter((h) => h !== hora);
  }
  saveHorariosAtivos(ativos);
};

document.getElementById('btnBloquearData').addEventListener('click', () => {
  const input = document.getElementById('inputBloquearData');
  if (!input.value) return;
  const bloqueadas = getDatasBloqueadas();
  if (!bloqueadas.includes(input.value)) {
    bloqueadas.push(input.value);
    saveDatasBloqueadas(bloqueadas);
  }
  input.value = '';
  renderizarConfiguracoesAgenda();
});

window.removerBloqueioData = function (dataISO) {
  const bloqueadas = getDatasBloqueadas().filter((d) => d !== dataISO);
  saveDatasBloqueadas(bloqueadas);
  renderizarConfiguracoesAgenda();
};

// ==================== MODAL: NOVO AGENDAMENTO MANUAL (GESTOR) ====================
const modalEdicao = document.getElementById('modalEdicao');
const formEdicaoGestor = document.getElementById('formEdicaoGestor');
const editHorarioSelect = document.getElementById('editHorario');
const editServicoSelect = document.getElementById('editServico');
const editQtdSessoes = document.getElementById('editQtdSessoes');
const valorTotalGestor = document.getElementById('valorTotalGestor');
const detalheCalculoGestor = document.getElementById('detalheCalculoGestor');
const infoDescontoGestor = document.getElementById('infoDescontoGestor');

document.getElementById('editTelefone').addEventListener('input', (e) => {
  e.target.value = aplicarMascaraTelefone(e.target.value);
});

function preencherSelectServicosGestor(servicoIdSelecionado = '') {
  const servicos = getServicos();
  editServicoSelect.innerHTML = servicos
    .map(
      (s) =>
        `<option value="${s.id}">${s.nome} — ${formatarMoeda(s.valorSessao)} / sessão</option>`
    )
    .join('');

  if (servicoIdSelecionado && servicos.some((s) => s.id === servicoIdSelecionado)) {
    editServicoSelect.value = servicoIdSelecionado;
  }
  atualizarCalculoGestor();
}

function atualizarCalculoGestor() {
  const servicoId = editServicoSelect.value;
  const qtd = Math.max(1, parseInt(editQtdSessoes.value, 10) || 1);
  editQtdSessoes.value = qtd;

  const calc = calcularOrcamento(servicoId, qtd);
  valorTotalGestor.textContent = formatarMoeda(calc.valorTotal);

  if (calc.descontoAplicado > 0) {
    detalheCalculoGestor.textContent = `${qtd}x ${formatarMoeda(calc.valorUnitario)} (-${calc.descontoAplicado}% pacote)`;
    infoDescontoGestor.textContent = `Desconto de pacote (${calc.descontoAplicado}%) aplicado.`;
    infoDescontoGestor.style.color = 'var(--success)';
  } else {
    detalheCalculoGestor.textContent = `${qtd} sessão(ões) x ${formatarMoeda(calc.valorUnitario)}`;
    infoDescontoGestor.textContent =
      calc.servico && calc.servico.minPacote
        ? `Desconto de ${calc.servico.descontoPct}% a partir de ${calc.servico.minPacote} sessões.`
        : '';
    infoDescontoGestor.style.color = 'var(--text-muted)';
  }
}

editServicoSelect.addEventListener('change', atualizarCalculoGestor);
editQtdSessoes.addEventListener('input', atualizarCalculoGestor);

document.getElementById('btnMenosSessaoGestor').addEventListener('click', () => {
  editQtdSessoes.value = Math.max(1, (parseInt(editQtdSessoes.value, 10) || 1) - 1);
  atualizarCalculoGestor();
});

document.getElementById('btnMaisSessaoGestor').addEventListener('click', () => {
  editQtdSessoes.value = Math.min(30, (parseInt(editQtdSessoes.value, 10) || 1) + 1);
  atualizarCalculoGestor();
});

function preencherSelectHorariosEdicao(horarioAtual = '') {
  const ativos = getHorariosAtivos();
  const opcoes = new Set([...ativos, ...(horarioAtual ? [horarioAtual] : [])]);
  editHorarioSelect.innerHTML = Array.from(opcoes)
    .sort()
    .map((h) => `<option value="${h}" ${h === horarioAtual ? 'selected' : ''}>${h}</option>`)
    .join('');
}

document.getElementById('btnNovoManual').addEventListener('click', () => {
  formEdicaoGestor.reset();
  document.getElementById('editId').value = '';
  document.getElementById('editData').value = getHojeISO();
  editQtdSessoes.value = 1;
  preencherSelectHorariosEdicao();
  preencherSelectServicosGestor();
  modalEdicao.classList.remove('hidden');
});

document.getElementById('btnCancelarEdicao').addEventListener('click', () => {
  modalEdicao.classList.add('hidden');
});

formEdicaoGestor.addEventListener('submit', (e) => {
  e.preventDefault();
  const servicoId = editServicoSelect.value;
  const qtdSessoes = Math.max(1, parseInt(editQtdSessoes.value, 10) || 1);
  const calc = calcularOrcamento(servicoId, qtdSessoes);

  const novoRegistro = {
    id: 'RM-' + Math.floor(100000 + Math.random() * 900000),
    nome: document.getElementById('editNome').value.trim(),
    nascimento: document.getElementById('editNascimento').value,
    telefone: document.getElementById('editTelefone').value.trim(),
    endereco: document.getElementById('editEndereco').value.trim(),
    dataAtendimento: document.getElementById('editData').value,
    horario: editHorarioSelect.value,
    servicoId: calc.servico ? calc.servico.id : '',
    servicoNome: calc.servico ? calc.servico.nome : 'Atendimento',
    qtdSessoes,
    valorUnitario: calc.valorUnitario,
    valorTotal: calc.valorTotal,
    status: 'Agendado',
    motivo: document.getElementById('editMotivo').value.trim(),
    descricaoAtendimento: '',
    procedimentosSeguir: '',
    criadoEm: new Date().toISOString()
  };

  const lista = getAgendamentos();
  lista.push(novoRegistro);
  saveAgendamentos(lista);

  modalEdicao.classList.add('hidden');
  renderizarDashboardGestor();
  exibirFichaPDFPaciente(novoRegistro);
});

// ==================== MODAL: TABELA DE VALORES ====================
const modalTabelaValores = document.getElementById('modalTabelaValores');
const formNovoServico = document.getElementById('formNovoServico');

document.getElementById('btnAbrirTabelaValores').addEventListener('click', () => {
  formNovoServico.reset();
  document.getElementById('servicoEditId').value = '';
  renderizarTabelaServicos();
  modalTabelaValores.classList.remove('hidden');
});

document.getElementById('btnFecharTabelaValores').addEventListener('click', () => {
  modalTabelaValores.classList.add('hidden');
  popularSelectServicosPaciente();
});

function renderizarTabelaServicos() {
  const servicos = getServicos();
  const tbody = document.getElementById('tabelaServicosBody');

  if (servicos.length === 0) {
    tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;color:#5b6d66;">Nenhum serviço cadastrado.</td></tr>';
    return;
  }

  tbody.innerHTML = servicos
    .map((s) => {
      const regra =
        s.minPacote && s.descontoPct > 0
          ? `${s.descontoPct}% de desconto a partir de ${s.minPacote} sessões`
          : 'Sem desconto progressivo';
      return `
        <tr>
          <td><strong>${s.nome}</strong></td>
          <td><strong>${formatarMoeda(s.valorSessao)}</strong></td>
          <td>${regra}</td>
          <td>
            <div class="row-actions">
              <button type="button" class="mini-btn" onclick="editarServico('${s.id}')">Editar</button>
              <button type="button" class="mini-btn danger" onclick="excluirServico('${s.id}')">Excluir</button>
            </div>
          </td>
        </tr>
      `;
    })
    .join('');
}

formNovoServico.addEventListener('submit', (e) => {
  e.preventDefault();
  const editId = document.getElementById('servicoEditId').value;
  const nome = document.getElementById('servicoNome').value.trim();
  const valorSessao = parseFloat(document.getElementById('servicoValor').value) || 0;
  const minPacote = parseInt(document.getElementById('servicoMinPacote').value, 10) || null;
  const descontoPct = parseFloat(document.getElementById('servicoDescontoPct').value) || 0;

  if (!nome || valorSessao <= 0) return;

  let servicos = getServicos();
  if (editId) {
    servicos = servicos.map((s) =>
      s.id === editId ? { ...s, nome, valorSessao, minPacote, descontoPct } : s
    );
  } else {
    servicos.push({
      id: 'SRV-' + Date.now(),
      nome,
      valorSessao,
      minPacote,
      descontoPct
    });
  }

  saveServicos(servicos);
  formNovoServico.reset();
  document.getElementById('servicoEditId').value = '';
  renderizarTabelaServicos();
});

window.editarServico = function (id) {
  const s = getServicos().find((item) => item.id === id);
  if (!s) return;
  document.getElementById('servicoEditId').value = s.id;
  document.getElementById('servicoNome').value = s.nome;
  document.getElementById('servicoValor').value = s.valorSessao;
  document.getElementById('servicoMinPacote').value = s.minPacote || '';
  document.getElementById('servicoDescontoPct').value = s.descontoPct || '';
};

window.excluirServico = function (id) {
  if (!confirm('Remover este atendimento da tabela de valores?')) return;
  const servicos = getServicos().filter((s) => s.id !== id);
  saveServicos(servicos);
  renderizarTabelaServicos();
};

// ==================== MODAL: DASHBOARD FINANCEIRO ====================
const modalFinanceiro = document.getElementById('modalFinanceiro');
const finFiltroMes = document.getElementById('finFiltroMes');
const finFiltroStatus = document.getElementById('finFiltroStatus');

document.getElementById('btnAbrirFinanceiro').addEventListener('click', () => {
  renderizarFinanceiro();
  modalFinanceiro.classList.remove('hidden');
});

document.getElementById('btnFecharFinanceiro').addEventListener('click', () => {
  modalFinanceiro.classList.add('hidden');
});

[finFiltroMes, finFiltroStatus].forEach((el) => {
  el.addEventListener('input', renderizarFinanceiro);
});

document.getElementById('btnLimparFinFiltros').addEventListener('click', () => {
  finFiltroMes.value = '';
  finFiltroStatus.value = 'ativos';
  renderizarFinanceiro();
});

function renderizarFinanceiro() {
  const todos = getAgendamentos().sort((a, b) =>
    `${b.dataAtendimento} ${b.horario}`.localeCompare(`${a.dataAtendimento} ${a.horario}`)
  );

  const mesSelecionado = finFiltroMes.value;
  const statusSelecionado = finFiltroStatus.value;

  const porMes = todos.filter((item) =>
    !mesSelecionado ? true : item.dataAtendimento.startsWith(mesSelecionado)
  );

  const realizado = porMes
    .filter((a) => a.status === 'Concluído')
    .reduce((acc, a) => acc + (Number(a.valorTotal) || 0), 0);

  const previsto = porMes
    .filter((a) => a.status === 'Agendado')
    .reduce((acc, a) => acc + (Number(a.valorTotal) || 0), 0);

  const ativos = porMes.filter((a) => a.status !== 'Cancelado');
  const totalAtivo = realizado + previsto;
  const ticketMedio = ativos.length > 0 ? totalAtivo / ativos.length : 0;

  document.getElementById('finRealizado').textContent = formatarMoeda(realizado);
  document.getElementById('finPrevisto').textContent = formatarMoeda(previsto);
  document.getElementById('finTotalGeral').textContent = formatarMoeda(totalAtivo);
  document.getElementById('finTicketMedio').textContent = formatarMoeda(ticketMedio);

  const listaTabela = porMes.filter((item) => {
    if (statusSelecionado === 'ativos') return item.status !== 'Cancelado';
    if (statusSelecionado === 'todos') return true;
    return item.status === statusSelecionado;
  });

  const tbody = document.getElementById('tabelaFinanceiroBody');
  if (listaTabela.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;color:#5b6d66;">Nenhum lançamento financeiro neste filtro.</td></tr>';
    return;
  }

  tbody.innerHTML = listaTabela
    .map(
      (item) => `
      <tr>
        <td>${formatarDataBR(item.dataAtendimento)}</td>
        <td><strong>${item.nome}</strong></td>
        <td>${item.servicoNome || 'Atendimento'}</td>
        <td>${item.qtdSessoes || 1}x</td>
        <td>${formatarMoeda(item.valorUnitario || 0)}</td>
        <td><strong>${formatarMoeda(item.valorTotal || 0)}</strong></td>
        <td><span class="status-pill status-${item.status}">${item.status === 'Concluído' ? 'Finalizado' : item.status}</span></td>
      </tr>
    `
    )
    .join('');
}

// ==================== INICIALIZAÇÃO DE SESSÃO ====================
(function iniciarApp() {
  const modoSalvo = sessionStorage.getItem(STORAGE_KEYS.SESSION_MODE);
  if (modoSalvo === 'gestor' || modoSalvo === 'paciente') {
    entrarNoSistema(modoSalvo);
  }
})();