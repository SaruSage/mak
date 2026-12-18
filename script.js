/* ============================================================================
   BINGO MAK — LÓGICA PRINCIPAL E ANIMAÇÕES (script.js)
   ----------------------------------------------------------------------------
   GUIA DE ESTUDOS (SEÇÕES DO ARQUIVO):
   1. Configurações gerais (duração de 4s, tempo do relógio 18s, cores)
   2. Referências do DOM (elementos HTML das 4 telas e menu lateral)
   3. Estado global do aplicativo
   4. Navegação entre telas + Menu Lateral (sem ação em Tema e Configurações)
   5. Tela 1: Globo de hastes girando na entrada
   6. Tela 2: Cadastro via Enter, Fade-in, Ordenação A–Z, Onda Sonora e QR Code
   7. Tela 3: Sorteio sem repetição (Fisher-Yates), Globo 3D + Manivela +
      Bolinhas fidedignas, Fluxo "Sorteado da Vez" -> "Sorteados" e Relógio 18s
   8. Tela 4: Conferência de inscritos aberta via QR Code (#lista=...)
   ============================================================================ */

// ============================================================================
// 1. CONFIGURAÇÕES GERAIS
// ============================================================================
const CONFIG = {
  DURACAO_GIRO_MS: 4000,       // Duração exata do giro do globo: 4 segundos
  TEMPO_RELOGIO_SEG: 18,       // Temporizador do cronômetro: 18 segundos
  CORES_BOLINHAS: [
    '#ef4444', // Vermelho
    '#f59e0b', // Dourado
    '#10b981', // Verde
    '#3b82f6', // Azul
    '#8b5cf6', // Roxo
    '#ec4899', // Rosa
    '#06b6d4', // Ciano
    '#f97316', // Laranja
  ],
};

// ============================================================================
// 2. REFERÊNCIAS AOS ELEMENTOS DO HTML (DOM)
// ============================================================================
// Telas
const elTelaEntrada = document.getElementById('tela-entrada');
const elTelaOrganizacao = document.getElementById('tela-organizacao');
const elTelaSorteio = document.getElementById('tela-sorteio');
const elTelaInscritos = document.getElementById('tela-inscritos');

// Menu Lateral (Drawer)
const elMenuOverlay = document.getElementById('menu-overlay');
const elMenuLateral = document.getElementById('menu-lateral');
const elBtnFecharMenu = document.getElementById('btn-fechar-menu');
const elBotoesAbrirMenu = document.querySelectorAll('.js-abrir-menu');
const elMenuIrInicio = document.getElementById('menu-ir-inicio');
const elMenuIrOrganizacao = document.getElementById('menu-ir-organizacao');
const elMenuReiniciarSorteio = document.getElementById('menu-reiniciar-sorteio');
const elMenuSairZerar = document.getElementById('menu-sair-zerar');

// Tela 1 (Entrada)
const elBtnEntradaIniciar = document.getElementById('btn-entrada-iniciar');
const canvasEntrada = document.getElementById('canvas-globo-entrada');
const ctxEntrada = canvasEntrada.getContext('2d');

// Tela 2 (Organização)
const elInputNome = document.getElementById('input-nome');
const elAvisoCadastro = document.getElementById('aviso-cadastro');
const elListaSorteaveis = document.getElementById('lista-sorteaveis');
const elBadgeQtdSorteaveis = document.getElementById('badge-qtd-sorteaveis');
const elBtnOpcoesLista = document.getElementById('btn-opcoes-lista');
const elDropdownLista = document.getElementById('dropdown-lista');
const elBtnOrdenarAlfabetica = document.getElementById('btn-ordenar-alfabetica');
const elBtnIrSorteio = document.getElementById('btn-ir-sorteio');
const elQrcodeBox = document.getElementById('qrcode-box');
const elQrcodeAlvo = document.getElementById('qrcode-alvo');

// Tela 3 (Sorteio)
const elBtnCronometro = document.getElementById('btn-cronometro');
const elControlesCronometro = document.getElementById('controles-cronometro');
const elBtnPausarCronometro = document.getElementById('btn-pausar-cronometro');
const elBtnCancelarCronometro = document.getElementById('btn-cancelar-cronometro');
const elIconePausa = document.getElementById('icone-pausa');
const elIconePlay = document.getElementById('icone-play');

const elIndicadorRestantes = document.getElementById('indicador-restantes');
const elCardSorteadoVez = document.getElementById('card-sorteado-vez');
const elValorSorteadoVez = document.getElementById('valor-sorteado-vez');
const elOrdemSorteadoVez = document.getElementById('ordem-sorteado-vez');
const elContadorHistorico = document.getElementById('contador-historico');
const elListaHistorico = document.getElementById('lista-historico');
const elBarraGiro = document.getElementById('barra-giro-preenchimento');
const elBtnSortear = document.getElementById('btn-sortear');

const canvasSorteio = document.getElementById('canvas-globo-sorteio');
const ctxSorteio = canvasSorteio.getContext('2d');

// Relógio de 18 segundos
const elCamadaRelogio = document.getElementById('camada-relogio');
const elRelogioAnel = document.getElementById('relogio-anel');
const elRelogioProgresso = document.getElementById('relogio-progresso');
const elRelogioEtiqueta = document.getElementById('relogio-etiqueta');
const elRelogioNumero = document.getElementById('relogio-numero');

// Tela 4 (Lista Pública via QR Code)
const elBtnVoltarInscritos = document.getElementById('btn-voltar-inscritos');
const elSubtituloInscritos = document.getElementById('subtitulo-inscritos');
const elUlInscritos = document.getElementById('ul-inscritos');

// ============================================================================
// 3. ESTADO GLOBAL DA APLICAÇÃO
// ============================================================================
const estado = {
  telaAtual: 'entrada',    // 'entrada' | 'organizacao' | 'sorteio' | 'inscritos'
  telaAnterior: 'organizacao',
  participantes: [],       // Lista cadastrada na Tela 2 (ordem de cadastro ou alfabética)
  disponiveis: [],         // Cópia embaralhada sem repetição usada na Tela 3
  sorteadoDaVez: null,     // { ordem: number, nome: string } atualmente em destaque
  historicoSorteados: [],  // Participantes que já saíram de "Sorteado da Vez" e foram para "Sorteados"
  contadorOrdem: 0,        // Contador sequencial: 1º, 2º, 3º ... 12º sorteado
  girando: false,          // Trava durante os 4 segundos de giro
  inicioGiro: 0,           // Timestamp de início do giro
  relogioAtivo: false,     // Trava enquanto o cronômetro de 18s está rodando
  relogioPausado: false,   // Indica se o cronômetro está pausado manualmente
  ordenando: false,        // Trava breve durante a animação de ordenação A-Z
};

// ============================================================================
// 4. NAVEGAÇÃO ENTRE TELAS E MENU LATERAL ESQUERDO
// ============================================================================
function mostrarTela(nomeTela) {
  if (estado.telaAtual !== 'inscritos') {
    estado.telaAnterior = estado.telaAtual;
  }
  estado.telaAtual = nomeTela;

  [elTelaEntrada, elTelaOrganizacao, elTelaSorteio, elTelaInscritos].forEach((sec) => {
    sec.classList.remove('ativa');
  });

  if (nomeTela === 'entrada') elTelaEntrada.classList.add('ativa');
  if (nomeTela === 'organizacao') elTelaOrganizacao.classList.add('ativa');
  if (nomeTela === 'sorteio') elTelaSorteio.classList.add('ativa');
  if (nomeTela === 'inscritos') elTelaInscritos.classList.add('ativa');

  fecharMenuLateral();
}

function abrirMenuLateral() {
  elMenuOverlay.classList.add('aberto');
  elMenuLateral.classList.add('aberto');
  elMenuOverlay.setAttribute('aria-hidden', 'false');
  elMenuLateral.setAttribute('aria-hidden', 'false');
}

function fecharMenuLateral() {
  elMenuOverlay.classList.remove('aberto');
  elMenuLateral.classList.remove('aberto');
  elMenuOverlay.setAttribute('aria-hidden', 'true');
  elMenuLateral.setAttribute('aria-hidden', 'true');
}

elBotoesAbrirMenu.forEach((btn) => btn.addEventListener('click', abrirMenuLateral));
elBtnFecharMenu.addEventListener('click', fecharMenuLateral);
elMenuOverlay.addEventListener('click', fecharMenuLateral);

elMenuIrInicio.addEventListener('click', () => {
  cancelarRelogioSeAtivo();
  mostrarTela('entrada');
});

elMenuIrOrganizacao.addEventListener('click', () => {
  cancelarRelogioSeAtivo();
  mostrarTela('organizacao');
  elInputNome.focus();
});

elMenuReiniciarSorteio.addEventListener('click', () => {
  if (estado.participantes.length === 0) {
    mostrarTela('organizacao');
    return;
  }
  cancelarRelogioSeAtivo();
  prepararNovoSorteio();
  mostrarTela('sorteio');
});

/** Volta à tela inicial, apaga todos os nomes cadastrados e reseta o sorteio */
function sairEZerarTudo() {
  cancelarRelogioSeAtivo();

  estado.participantes = [];
  estado.disponiveis = [];
  estado.sorteadoDaVez = null;
  estado.historicoSorteados = [];
  estado.contadorOrdem = 0;
  estado.girando = false;

  // Limpa Tela 2 (Organização)
  elInputNome.value = '';
  elAvisoCadastro.textContent = '';
  renderizarListaSorteaveis(false, -1);

  // Limpa Tela 3 (Sorteio)
  elBarraGiro.style.width = '0%';
  elCardSorteadoVez.classList.remove('destaque-dourado');
  elValorSorteadoVez.textContent = 'AGUARDANDO SORTEIO';
  elValorSorteadoVez.classList.add('vazio');
  elValorSorteadoVez.classList.remove('sumindo');
  elOrdemSorteadoVez.textContent = '';
  elOrdemSorteadoVez.classList.remove('sumindo');

  globoSorteio.bolinhas = [];
  globoSorteio.velocidade = 0;
  renderizarHistoricoSorteados();
  atualizarControlesSorteio();

  // Remove eventual hash #lista=... da URL e retorna à tela inicial
  if (window.location.hash) {
    history.replaceState(null, '', window.location.pathname + window.location.search);
  }
  mostrarTela('entrada');
}

elMenuSairZerar.addEventListener('click', sairEZerarTudo);

// Nota: #menu-trocar-tema e #menu-configuracoes intencionalmente sem reação ainda.

// ============================================================================
// 5. TELA 1 — TOPO DO GLOBO DE HASTES GIRANDO NA ENTRADA
// ============================================================================
let anguloGloboEntrada = 0;

function configurarCanvasHiDPI(canvasEl, ctxEl, larguraLogica, alturaLogica) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvasEl.width = larguraLogica * dpr;
  canvasEl.height = alturaLogica * dpr;
  ctxEl.setTransform(dpr, 0, 0, dpr, 0, 0);
}

/**
 * Desenha a parte superior de uma esfera de hastes amarelas girando suavemente
 * (fiel ao mockup da Tela 1).
 */
function desenharGloboEntrada() {
  const w = 620;
  const h = 290;
  ctxEntrada.clearRect(0, 0, w, h);

  const cx = w / 2;
  const cy = h + 85; // Centro abaixo da borda inferior para exibir apenas o topo do globo
  const R = 280;

  anguloGloboEntrada += 0.0085; // Rotação contínua suave

  // Função auxiliar de projeção 3D (rotação no eixo Y + leve inclinação no eixo X)
  function proj(x, y, z) {
    const cosY = Math.cos(anguloGloboEntrada);
    const sinY = Math.sin(anguloGloboEntrada);
    const x1 = x * cosY + z * sinY;
    const z1 = -x * sinY + z * cosY;

    const tiltX = 0.24;
    const cosX = Math.cos(tiltX);
    const sinX = Math.sin(tiltX);
    const y2 = y * cosX - z1 * sinX;
    const z2 = y * sinX + z1 * cosX;

    const cam = 950;
    const esc = cam / (cam - z2);
    return { x: cx + x1 * esc, y: cy + y2 * esc, z: z2 };
  }

  ctxEntrada.lineCap = 'round';

  // 1. Meridianos giratórios
  const meridianos = 10;
  for (let m = 0; m < meridianos; m++) {
    const phi = (m / meridianos) * Math.PI * 2;
    let prev = null;
    for (let s = 0; s <= 40; s++) {
      const theta = (s / 40) * Math.PI;
      const x = R * Math.sin(theta) * Math.cos(phi);
      const y = -R * Math.cos(theta);
      const z = R * Math.sin(theta) * Math.sin(phi);
      const p = proj(x, y, z);

      if (prev && (prev.y < h + 20 || p.y < h + 20)) {
        const zMed = (prev.z + p.z) / 2;
        ctxEntrada.beginPath();
        ctxEntrada.moveTo(prev.x, prev.y);
        ctxEntrada.lineTo(p.x, p.y);
        ctxEntrada.strokeStyle = zMed >= 0 ? 'rgba(253, 224, 104, 0.92)' : 'rgba(253, 224, 104, 0.32)';
        ctxEntrada.lineWidth = zMed >= 0 ? 4.2 : 2.6;
        ctxEntrada.stroke();
      }
      prev = p;
    }
  }

  // 2. Paralelos horizontais
  const latitudes = [0.22, 0.42, 0.62, 0.8];
  latitudes.forEach((fator) => {
    const theta = fator * Math.PI;
    const y = -R * Math.cos(theta);
    const rAnel = R * Math.sin(theta);
    let prev = null;

    for (let s = 0; s <= 48; s++) {
      const phi = (s / 48) * Math.PI * 2;
      const x = rAnel * Math.cos(phi);
      const z = rAnel * Math.sin(phi);
      const p = proj(x, y, z);

      if (prev && (prev.y < h + 20 || p.y < h + 20)) {
        const zMed = (prev.z + p.z) / 2;
        ctxEntrada.beginPath();
        ctxEntrada.moveTo(prev.x, prev.y);
        ctxEntrada.lineTo(p.x, p.y);
        ctxEntrada.strokeStyle = zMed >= 0 ? 'rgba(253, 224, 104, 0.92)' : 'rgba(253, 224, 104, 0.3)';
        ctxEntrada.lineWidth = zMed >= 0 ? 4.2 : 2.5;
        ctxEntrada.stroke();
      }
      prev = p;
    }
  });

  // 3. Contorno externo nítido da cúpula
  ctxEntrada.beginPath();
  ctxEntrada.arc(cx, cy, R, Math.PI, Math.PI * 2);
  ctxEntrada.strokeStyle = '#fde068';
  ctxEntrada.lineWidth = 4.6;
  ctxEntrada.stroke();
}

elBtnEntradaIniciar.addEventListener('click', () => {
  mostrarTela('organizacao');
  elInputNome.focus();
});

// ============================================================================
// 6. TELA 2 — ORGANIZAÇÃO DO SORTEIO (ENTER, FADE, A–Z, ONDA SONORA, QR CODE)
// ============================================================================

/** Codifica a lista de participantes em Base64 UTF-8 seguro para URL (#lista=...) */
function codificarListaParaURL(lista) {
  const json = JSON.stringify(lista);
  const bytes = new TextEncoder().encode(json);
  let binario = '';
  bytes.forEach((b) => {
    binario += String.fromCharCode(b);
  });
  return btoa(binario).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/** Decodifica o parâmetro #lista=... vindo de um QR Code escaneado */
function decodificarListaDaURL(codigo) {
  try {
    let base64 = codigo.replace(/-/g, '+').replace(/_/g, '/');
    while (base64.length % 4) base64 += '=';
    const binario = atob(base64);
    const bytes = Uint8Array.from(binario, (c) => c.charCodeAt(0));
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/** Gera (ou atualiza) o QR Code no quadrado branco da Tela 2 */
function atualizarQRCode() {
  elQrcodeAlvo.innerHTML = '';

  const urlBase = window.location.href.split('#')[0];
  const payload = codificarListaParaURL(estado.participantes);
  const urlFinal = `${urlBase}#lista=${payload}`;

  if (typeof window.QRCode === 'function') {
    new window.QRCode(elQrcodeAlvo, {
      text: urlFinal,
      width: 160,
      height: 160,
      colorDark: '#0d121a',
      colorLight: '#ffffff',
      correctLevel: window.QRCode.CorrectLevel.L,
    });
  } else {
    elQrcodeAlvo.innerHTML =
      '<span style="color:#0d121a;font-size:12px;text-align:center;font-weight:600;">QR Code indisponível offline</span>';
  }
}

/** Atualiza o botão INICIAR (ativa a onda sonora somente com 1+ participantes) */
function atualizarBotaoIniciarOnda() {
  const temParticipantes = estado.participantes.length > 0;
  elBadgeQtdSorteaveis.textContent = estado.participantes.length;
  elBtnIrSorteio.disabled = !temParticipantes;

  if (temParticipantes) {
    elBtnIrSorteio.classList.add('ativo');
  } else {
    elBtnIrSorteio.classList.remove('ativo');
  }
}

/**
 * Renderiza a grade de nomes na Tela 2.
 * @param {boolean} animarTodos - Se true, todos surgem suavemente (ex: após ordenar A–Z).
 * @param {number} indiceNovo - Índice de um item recém-adicionado que deve surgir devagar.
 */
function renderizarListaSorteaveis(animarTodos = false, indiceNovo = -1) {
  elListaSorteaveis.innerHTML = '';

  if (estado.participantes.length === 0) {
    elListaSorteaveis.innerHTML =
      '<p class="estado-vazio-lista">Adicione nomes ou números no campo ao lado e aperte <strong>Enter</strong>.</p>';
    atualizarBotaoIniciarOnda();
    atualizarQRCode();
    return;
  }

  estado.participantes.forEach((nome, idx) => {
    const card = document.createElement('div');
    card.className = 'item-sorteavel';

    if (animarTodos || idx === indiceNovo) {
      card.classList.add('entrando');
      if (animarTodos) {
        // Pequeno atraso em cascata ao reaparecer ordenado
        card.style.animationDelay = `${Math.min(idx * 35, 350)}ms`;
      }
    }

    const spanTexto = document.createElement('span');
    spanTexto.className = 'item-sorteavel-texto';
    spanTexto.textContent = nome;
    spanTexto.title = nome;

    const btnRemover = document.createElement('button');
    btnRemover.type = 'button';
    btnRemover.className = 'btn-remover-item';
    btnRemover.textContent = 'X';
    btnRemover.setAttribute('aria-label', `Remover ${nome}`);
    btnRemover.addEventListener('click', () => {
      estado.participantes.splice(idx, 1);
      renderizarListaSorteaveis(false, -1);
    });

    card.append(spanTexto, btnRemover);
    elListaSorteaveis.appendChild(card);
  });

  atualizarBotaoIniciarOnda();
  atualizarQRCode();
}

/** Adiciona um nome/número ao pressionar Enter no campo "NOME" */
function adicionarParticipanteDoInput() {
  const valor = elInputNome.value.trim();
  elAvisoCadastro.textContent = '';

  if (!valor) return;

  // Evita duplicidade exata para garantir sorteio sem repetição
  const jaExiste = estado.participantes.some(
    (item) => item.toLowerCase() === valor.toLowerCase()
  );
  if (jaExiste) {
    elAvisoCadastro.textContent = `"${valor}" já está na lista.`;
    return;
  }

  estado.participantes.push(valor);
  elInputNome.value = '';

  const novoIndice = estado.participantes.length - 1;
  renderizarListaSorteaveis(false, novoIndice);

  // Mantém a rolagem no final para o usuário ver o novo nome surgindo
  elListaSorteaveis.scrollTop = elListaSorteaveis.scrollHeight;
}

elInputNome.addEventListener('keydown', (evento) => {
  if (evento.key === 'Enter') {
    evento.preventDefault();
    adicionarParticipanteDoInput();
  }
});

// Dropdown dos 3 pontos verticais ao lado esquerdo do botão INICIAR
elBtnOpcoesLista.addEventListener('click', (evento) => {
  evento.stopPropagation();
  const aberto = elDropdownLista.classList.toggle('aberto');
  elBtnOpcoesLista.setAttribute('aria-expanded', String(aberto));
});

document.addEventListener('click', () => {
  elDropdownLista.classList.remove('aberto');
  elBtnOpcoesLista.setAttribute('aria-expanded', 'false');
});

/**
 * Ordenação alfanumérica (A–Z / 0–9):
 * Todos os nomes somem suavemente e reaparecem em ordem alfanumérica.
 */
elBtnOrdenarAlfabetica.addEventListener('click', () => {
  elDropdownLista.classList.remove('aberto');
  if (estado.participantes.length < 2 || estado.ordenando) return;

  estado.ordenando = true;
  elListaSorteaveis.classList.add('ocultando');

  setTimeout(() => {
    estado.participantes.sort((a, b) =>
      a.localeCompare(b, 'pt-BR', { numeric: true, sensitivity: 'base' })
    );
    elListaSorteaveis.classList.remove('ocultando');
    renderizarListaSorteaveis(true, -1);
    estado.ordenando = false;
  }, 360);
});

// Clicar no QR Code abre a prévia local da página de inscritos (Tela 4)
function abrirPaginaInscritos(lista) {
  elUlInscritos.innerHTML = '';
  elSubtituloInscritos.textContent = `${lista.length} participante(s) confirmado(s)`;

  if (lista.length === 0) {
    elUlInscritos.innerHTML = '<li>Nenhum participante cadastrado ainda.</li>';
  } else {
    lista.forEach((nome) => {
      const li = document.createElement('li');
      li.textContent = nome;
      elUlInscritos.appendChild(li);
    });
  }

  mostrarTela('inscritos');
}

elQrcodeBox.addEventListener('click', () => abrirPaginaInscritos(estado.participantes));
elQrcodeBox.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    abrirPaginaInscritos(estado.participantes);
  }
});

elBtnVoltarInscritos.addEventListener('click', () => {
  // Limpa o hash #lista=... se tiver vindo por URL compartilhada
  if (window.location.hash.startsWith('#lista=')) {
    history.replaceState(null, '', window.location.pathname + window.location.search);
  }
  mostrarTela(estado.telaAnterior || 'organizacao');
});

// Botão INICIAR da Tela 2: prepara o sorteio sem repetição e vai para a Tela 3
elBtnIrSorteio.addEventListener('click', () => {
  if (estado.participantes.length === 0) return;
  prepararNovoSorteio();
  mostrarTela('sorteio');
});

// ============================================================================
// 7. TELA 3 — SORTEIO SEM REPETIÇÃO, GLOBO 3D, MANIVELA E RELÓGIO DE 18s
// ============================================================================

/** Algoritmo Fisher-Yates: embaralha de forma justa para sorteio SEM repetição */
function embaralharFisherYates(lista) {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

// --- Física e desenho do Globo da Tela 3 (ampliado e centralizado sem a manivela) ---
const globoSorteio = {
  cx: 360,         // Exatamente a metade de 720px: centraliza o globo com a barra e o botão SORTEAR
  cy: 258,         // Centro Y
  raio: 222,       // Raio grande para ótima visibilidade em projeção
  angulo: 0,       // Ângulo atual de rotação (globo + manivela)
  velocidade: 0,   // Velocidade angular atual
  bolinhas: [],    // Quantidade 100% FIDEDIGNA ao número de sorteáveis restantes!
};

/**
 * Calcula o raio das bolinhas de acordo com a quantidade total para que
 * TODAS caibam com conforto dentro do globo (seja 3 ou 100 participantes).
 */
function calcularRaioBolinhaFidedigna(total) {
  if (total <= 18) return 18;
  if (total <= 40) return 14.5;
  if (total <= 75) return 11.2;
  if (total <= 120) return 9.2;
  return 7.5;
}

/** Cria exatamente 1 bolinha visual para cada participante restante e acomoda no fundo */
function criarBolinhasFidedignas(itens) {
  const raioBola = calcularRaioBolinhaFidedigna(itens.length);
  globoSorteio.bolinhas = itens.map((nome, idx) => {
    const spreadX = (Math.random() - 0.5) * (globoSorteio.raio * 1.15);
    const spreadY = globoSorteio.raio * 0.25 + Math.random() * (globoSorteio.raio * 0.65);
    return {
      x: globoSorteio.cx + spreadX,
      y: globoSorteio.cy + spreadY,
      vx: 0,
      vy: 0,
      r: raioBola,
      cor: CONFIG.CORES_BOLINHAS[idx % CONFIG.CORES_BOLINHAS.length],
      rotulo: String(nome).slice(0, 2).toUpperCase(),
    };
  });

  // Roda alguns passos silenciosos para que as bolinhas já nasçam acomodadas e paradas
  const velAnterior = globoSorteio.velocidade;
  globoSorteio.velocidade = 0;
  for (let passo = 0; passo < 55; passo++) {
    atualizarFisicaBolinhasSorteio();
  }
  globoSorteio.bolinhas.forEach((b) => {
    b.vx = 0;
    b.vy = 0;
  });
  globoSorteio.velocidade = velAnterior;
}

function projetarPontoGloboSorteio(x, y, z, angulo) {
  // Rotação ao redor do eixo horizontal X (giro real do globo com a manivela)
  const cosX = Math.cos(angulo);
  const sinX = Math.sin(angulo);
  const y1 = y * cosX - z * sinX;
  const z1 = y * sinX + z * cosX;

  // Leve perspectiva no eixo Y para dar profundidade às hastes
  const tiltY = 0.24;
  const cosY = Math.cos(tiltY);
  const sinY = Math.sin(tiltY);
  const x2 = x * cosY + z1 * sinY;
  const z2 = -x * sinY + z1 * cosY;

  const cam = 760;
  const esc = cam / (cam - z2);
  return {
    x: globoSorteio.cx + x2 * esc,
    y: globoSorteio.cy + y1 * esc,
    z: z2,
  };
}

/** Desenha o suporte curvo bronze e a base retangular âmbar (ampliado para projeção) */
function desenharSuporteGloboSorteio() {
  const { cx, cy, raio } = globoSorteio;
  const baseY = cy + raio + 54;

  ctxSorteio.save();

  // Arco curvo bronze conectando os dois eixos laterais à base
  ctxSorteio.beginPath();
  ctxSorteio.moveTo(cx - raio - 22, cy);
  ctxSorteio.quadraticCurveTo(cx - raio + 14, baseY + 12, cx - 76, baseY);
  ctxSorteio.moveTo(cx + raio + 22, cy);
  ctxSorteio.quadraticCurveTo(cx + raio - 14, baseY + 12, cx + 76, baseY);
  ctxSorteio.strokeStyle = '#b46506';
  ctxSorteio.lineWidth = 9.5;
  ctxSorteio.lineCap = 'round';
  ctxSorteio.stroke();

  // Base retangular arredondada âmbar (centralizada em cx = 360)
  ctxSorteio.beginPath();
  ctxSorteio.roundRect(cx - 132, baseY - 13, 264, 34, 10);
  ctxSorteio.fillStyle = '#c4770a';
  ctxSorteio.fill();
  ctxSorteio.strokeStyle = 'rgba(255, 255, 255, 0.45)';
  ctxSorteio.lineWidth = 1.6;
  ctxSorteio.stroke();

  ctxSorteio.restore();
}

/** Desenha as hastes metálicas amarelas do globo (metade traseira ou frontal) */
function desenharHastesGloboSorteio(somenteFrente) {
  const R = globoSorteio.raio;
  const numMeridianos = 10;
  const passos = 36;

  ctxSorteio.lineCap = 'round';

  // Meridianos
  for (let m = 0; m < numMeridianos; m++) {
    const phi = (m / numMeridianos) * Math.PI * 2;
    let prev = null;

    for (let s = 0; s <= passos; s++) {
      const theta = (s / passos) * Math.PI;
      const x = R * Math.cos(theta);
      const rAnel = R * Math.sin(theta);
      const y = rAnel * Math.cos(phi);
      const z = rAnel * Math.sin(phi);
      const p = projetarPontoGloboSorteio(x, y, z, globoSorteio.angulo);

      if (prev) {
        const ehFrente = (prev.z + p.z) / 2 >= 0;
        if (ehFrente === somenteFrente) {
          ctxSorteio.beginPath();
          ctxSorteio.moveTo(prev.x, prev.y);
          ctxSorteio.lineTo(p.x, p.y);
          ctxSorteio.strokeStyle = somenteFrente
            ? 'rgba(253, 224, 104, 0.96)'
            : 'rgba(217, 170, 56, 0.36)';
          ctxSorteio.lineWidth = somenteFrente ? 3.2 : 1.9;
          ctxSorteio.stroke();
        }
      }
      prev = p;
    }
  }

  // Anéis transversais
  [-0.58, 0, 0.58].forEach((fatorX) => {
    const x = R * fatorX;
    const rAnel = Math.sqrt(R * R - x * x);
    let prev = null;

    for (let s = 0; s <= 40; s++) {
      const phi = (s / 40) * Math.PI * 2;
      const y = rAnel * Math.cos(phi);
      const z = rAnel * Math.sin(phi);
      const p = projetarPontoGloboSorteio(x, y, z, globoSorteio.angulo);

      if (prev) {
        const ehFrente = (prev.z + p.z) / 2 >= 0;
        if (ehFrente === somenteFrente) {
          ctxSorteio.beginPath();
          ctxSorteio.moveTo(prev.x, prev.y);
          ctxSorteio.lineTo(p.x, p.y);
          ctxSorteio.strokeStyle = somenteFrente
            ? '#fde068'
            : 'rgba(196, 152, 46, 0.34)';
          ctxSorteio.lineWidth = somenteFrente ? (fatorX === 0 ? 3.8 : 2.6) : 1.7;
          ctxSorteio.stroke();
        }
      }
      prev = p;
    }
  });

  // Aro externo da gaiola na camada frontal
  if (somenteFrente) {
    ctxSorteio.beginPath();
    ctxSorteio.arc(globoSorteio.cx, globoSorteio.cy, R, 0, Math.PI * 2);
    ctxSorteio.strokeStyle = '#fde068';
    ctxSorteio.lineWidth = 3.8;
    ctxSorteio.stroke();
  }
}

/** Desenha os pinos laterais e a manivela com pegador vermelho girando em 3D */
function desenharEixosEManivela() {
  const { cx, cy, raio, angulo } = globoSorteio;
  const eixoEsqX = cx - raio - 22;
  const eixoDirX = cx + raio + 22;

  ctxSorteio.save();

  // Eixo esquerdo (pino dourado)
  ctxSorteio.beginPath();
  ctxSorteio.arc(eixoEsqX, cy, 13, 0, Math.PI * 2);
  ctxSorteio.fillStyle = '#f5c842';
  ctxSorteio.fill();
  ctxSorteio.strokeStyle = '#b46506';
  ctxSorteio.lineWidth = 2.4;
  ctxSorteio.stroke();

  // Manivela direita articulada com a rotação do globo
  const bracoAltura = 64;
  const deslocY = -Math.cos(angulo) * bracoAltura;
  const profundidade = Math.sin(angulo);
  const cotoveloX = eixoDirX + 24;
  const pontaY = cy + deslocY;

  // Haste metálica em "L" da manivela
  ctxSorteio.beginPath();
  ctxSorteio.moveTo(eixoDirX, cy);
  ctxSorteio.lineTo(cotoveloX, cy);
  ctxSorteio.lineTo(cotoveloX, pontaY);
  ctxSorteio.lineTo(cotoveloX + 14, pontaY);
  ctxSorteio.strokeStyle = '#d98a12';
  ctxSorteio.lineWidth = 8;
  ctxSorteio.lineJoin = 'round';
  ctxSorteio.lineCap = 'round';
  ctxSorteio.stroke();

  // Pegador vermelho da manivela
  const alturaPegador = 22 + profundidade * 2.5;
  ctxSorteio.beginPath();
  ctxSorteio.roundRect(cotoveloX + 10, pontaY - alturaPegador / 2, 56, alturaPegador, 7);
  ctxSorteio.fillStyle = profundidade >= 0 ? '#cc0f0f' : '#991111';
  ctxSorteio.fill();
  ctxSorteio.strokeStyle = 'rgba(255, 255, 255, 0.25)';
  ctxSorteio.lineWidth = 1;
  ctxSorteio.stroke();

  // Pino direito (sobre o início da manivela)
  ctxSorteio.beginPath();
  ctxSorteio.arc(eixoDirX, cy, 13, 0, Math.PI * 2);
  ctxSorteio.fillStyle = '#f5c842';
  ctxSorteio.fill();
  ctxSorteio.strokeStyle = '#b46506';
  ctxSorteio.lineWidth = 2.4;
  ctxSorteio.stroke();

  ctxSorteio.restore();
}

/**
 * Física das bolinhas dentro do globo:
 * - Quando o globo GIRA: agitação intensa, quiques e turbulência.
 * - Quando o globo PARA: gravidade dobrada para queda rápida e realista,
 *   seguida de parada firme e sem efeito "pipoca" ao encostar no fundo.
 */
function atualizarFisicaBolinhasSorteio() {
  const bolinhas = globoSorteio.bolinhas;
  const intensidade = Math.abs(globoSorteio.velocidade);
  const emMovimento = intensidade > 0.008;

  // 1. Integração de gravidade (dobrada para queda realista) e forças de giro
  for (const b of bolinhas) {
    // Gravidade forte para queda ágil e natural
    b.vy += emMovimento ? 0.62 : 0.68;

    if (emMovimento) {
      const dx = b.x - globoSorteio.cx;
      const dy = b.y - globoSorteio.cy;
      b.vx += (-dy * 0.0032 + (Math.random() - 0.5) * 2.8) * (intensidade * 8.2);
      b.vy += (dx * 0.0032 - 0.68 + (Math.random() - 0.5) * 2.9) * (intensidade * 8.2);
      b.vx *= 0.985;
      b.vy *= 0.985;
    } else {
      // Queda livre rápida na vertical (0.95) e atrito forte na horizontal (0.82)
      b.vx *= 0.82;
      b.vy *= 0.95;

      // Zera micro-velocidades quando já assentadas no fundo
      if (Math.hypot(b.vx, b.vy) < 0.16) {
        b.vx = 0;
        b.vy = 0;
      }
    }

    b.x += b.vx;
    b.y += b.vy;
  }

  // 2. Relaxamento de colisões (3 sub-iterações em repouso para empilhar firme sem tremer)
  const iteracoes = emMovimento ? 1 : 3;
  for (let it = 0; it < iteracoes; it++) {
    // Separação entre pares de bolinhas
    for (let i = 0; i < bolinhas.length; i++) {
      for (let j = i + 1; j < bolinhas.length; j++) {
        const a = bolinhas[i];
        const b = bolinhas[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy);
        const minDist = a.r + b.r;

        if (dist > 0.0001 && dist < minDist) {
          const overlap = (minDist - dist) * 0.5;
          const nx = dx / dist;
          const ny = dy / dist;

          a.x -= nx * overlap;
          a.y -= ny * overlap;
          b.x += nx * overlap;
          b.y += ny * overlap;

          // Só aplica impulso elástico quando o globo está realmente girando
          if (emMovimento) {
            const relVx = b.vx - a.vx;
            const relVy = b.vy - a.vy;
            const velNormal = relVx * nx + relVy * ny;
            if (velNormal < 0) {
              const imp = -0.45 * velNormal;
              a.vx -= nx * imp;
              a.vy -= ny * imp;
              b.vx += nx * imp;
              b.vy += ny * imp;
            }
          } else {
            // Em repouso, absorve a velocidade na direção da colisão para assentar
            const relVx = b.vx - a.vx;
            const relVy = b.vy - a.vy;
            const velNormal = relVx * nx + relVy * ny;
            if (velNormal < 0) {
              const imp = -0.5 * velNormal;
              a.vx -= nx * imp;
              a.vy -= ny * imp;
              b.vx += nx * imp;
              b.vy += ny * imp;
            }
          }
        }
      }
    }

    // Contenção na parede circular interna do globo
    for (const b of bolinhas) {
      const limite = globoSorteio.raio - b.r - 6;
      const dx = b.x - globoSorteio.cx;
      const dy = b.y - globoSorteio.cy;
      const dist = Math.hypot(dx, dy);

      if (dist > limite && dist > 0.0001) {
        const nx = dx / dist;
        const ny = dy / dist;
        b.x = globoSorteio.cx + nx * limite;
        b.y = globoSorteio.cy + ny * limite;

        const dot = b.vx * nx + b.vy * ny;
        if (dot > 0) {
          const elast = emMovimento ? 0.78 : 0.0; // Zero quique quando parado!
          b.vx -= (1 + elast) * dot * nx;
          b.vy -= (1 + elast) * dot * ny;

          if (emMovimento) {
            b.vx += -ny * intensidade * 21;
            b.vy += nx * intensidade * 21;
          } else {
            // Atrito tangencial na parede inferior para parar suavemente
            b.vx *= 0.82;
            b.vy *= 0.82;
          }
        }
      }
    }
  }
}

/** Desenha todas as bolinhas internas com brilho 3D */
function desenharBolinhasSorteio() {
  for (const b of globoSorteio.bolinhas) {
    ctxSorteio.save();
    const grad = ctxSorteio.createRadialGradient(
      b.x - b.r * 0.35,
      b.y - b.r * 0.35,
      b.r * 0.12,
      b.x,
      b.y,
      b.r
    );
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.35, b.cor);
    grad.addColorStop(1, '#0f172a');

    ctxSorteio.beginPath();
    ctxSorteio.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctxSorteio.fillStyle = grad;
    ctxSorteio.fill();

    if (b.r >= 8) {
      ctxSorteio.beginPath();
      ctxSorteio.arc(b.x, b.y, b.r * 0.45, 0, Math.PI * 2);
      ctxSorteio.fillStyle = 'rgba(255, 255, 255, 0.88)';
      ctxSorteio.fill();

      ctxSorteio.fillStyle = '#0f172a';
      ctxSorteio.font = `700 ${Math.max(6, Math.floor(b.r * 0.62))}px Montserrat, sans-serif`;
      ctxSorteio.textAlign = 'center';
      ctxSorteio.textBaseline = 'middle';
      ctxSorteio.fillText(b.rotulo, b.x, b.y + 0.5);
    }
    ctxSorteio.restore();
  }
}

function desenharGloboSorteio(agora) {
  ctxSorteio.clearRect(0, 0, 720, 600);

  if (estado.girando) {
    const decorrido = agora - estado.inicioGiro;
    const progresso = Math.min(decorrido / CONFIG.DURACAO_GIRO_MS, 1);

    elBarraGiro.style.width = `${(progresso * 100).toFixed(1)}%`;

    if (progresso < 0.15) {
      globoSorteio.velocidade = 0.25 * (progresso / 0.15);
    } else if (progresso < 0.78) {
      globoSorteio.velocidade = 0.25;
    } else {
      const freio = 1 - (progresso - 0.78) / 0.22;
      globoSorteio.velocidade = Math.max(0.02, 0.25 * freio);
    }

    if (progresso >= 1) {
      finalizarGiroERevelar();
    }
  } else {
    globoSorteio.velocidade *= 0.9;
    if (globoSorteio.velocidade < 0.001) globoSorteio.velocidade = 0;
  }

  globoSorteio.angulo += globoSorteio.velocidade;
  atualizarFisicaBolinhasSorteio();

  // Camadas de trás para frente:
  desenharSuporteGloboSorteio();
  ctxSorteio.beginPath();
  ctxSorteio.arc(globoSorteio.cx, globoSorteio.cy, globoSorteio.raio - 2, 0, Math.PI * 2);
  ctxSorteio.fillStyle = 'rgba(13, 18, 26, 0.45)';
  ctxSorteio.fill();
  desenharHastesGloboSorteio(false);
  desenharBolinhasSorteio();
  desenharHastesGloboSorteio(true);
  desenharEixosEManivela();
}

// --- Controle da Tela 3 (Sorteado da Vez -> Sorteados) ---

function prepararNovoSorteio() {
  estado.disponiveis = embaralharFisherYates(estado.participantes);
  estado.sorteadoDaVez = null;
  estado.historicoSorteados = [];
  estado.contadorOrdem = 0;
  estado.girando = false;

  elBarraGiro.style.width = '0%';

  elCardSorteadoVez.classList.remove('destaque-dourado');
  elValorSorteadoVez.textContent = 'AGUARDANDO SORTEIO';
  elValorSorteadoVez.classList.add('vazio');
  elValorSorteadoVez.classList.remove('sumindo');
  elOrdemSorteadoVez.textContent = '';
  elOrdemSorteadoVez.classList.remove('sumindo');

  criarBolinhasFidedignas(estado.disponiveis);
  renderizarHistoricoSorteados();
  atualizarControlesSorteio();
}

function atualizarControlesSorteio() {
  const restantes = estado.disponiveis.length;
  elIndicadorRestantes.textContent =
    restantes === 1 ? '1 bolinha no globo' : `${restantes} bolinhas no globo`;

  elBtnCronometro.disabled = estado.girando || estado.relogioAtivo;

  if (estado.girando || estado.relogioAtivo) {
    elBtnSortear.disabled = true;
    return;
  }

  if (restantes === 0 && estado.sorteadoDaVez) {
    // Permite arquivar o último sorteado na lista "SORTEADOS"
    elBtnSortear.disabled = false;
    elBtnSortear.textContent = 'FINALIZAR';
  } else if (restantes === 0 && !estado.sorteadoDaVez) {
    elBtnSortear.disabled = true;
    elBtnSortear.textContent = 'CONCLUÍDO';
  } else {
    elBtnSortear.disabled = false;
    elBtnSortear.textContent = 'SORTEAR';
  }
}

function renderizarHistoricoSorteados() {
  elContadorHistorico.textContent = estado.historicoSorteados.length;
  elListaHistorico.innerHTML = '';

  if (estado.historicoSorteados.length === 0) {
    elListaHistorico.innerHTML = '<p class="historico-vazio">NENHUM SORTEADO AINDA</p>';
    return;
  }

  // Mais recente no topo, cada um com seu número de ordem (ex: 12 se foi o 12º sorteado)
  const invertido = [...estado.historicoSorteados].reverse();
  invertido.forEach((item) => {
    const linha = document.createElement('div');
    linha.className = 'item-historico';

    const num = document.createElement('span');
    num.className = 'historico-numero';
    num.textContent = String(item.ordem);

    const nome = document.createElement('span');
    nome.className = 'historico-nome';
    nome.textContent = item.nome;

    linha.append(num, nome);
    elListaHistorico.appendChild(linha);
  });
}

/**
 * Move gradualmente o participante atual de "SORTEADO DA VEZ" para a lista
 * "SORTEADOS" somente quando o usuário clica para sortear o próximo (ou finalizar).
 */
function transferirSorteadoDaVezParaHistorico() {
  if (!estado.sorteadoDaVez) return;

  const anterior = estado.sorteadoDaVez;
  estado.sorteadoDaVez = null;

  // 1. Some gradualmente de "SORTEADO DA VEZ" e remove o destaque dourado
  elCardSorteadoVez.classList.remove('destaque-dourado');
  elValorSorteadoVez.classList.add('sumindo');
  elOrdemSorteadoVez.classList.add('sumindo');

  // 2. Após desaparecer, entra na lista de "SORTEADOS" com seu número de ordem
  setTimeout(() => {
    estado.historicoSorteados.push(anterior);
    renderizarHistoricoSorteados();

    if (!estado.sorteadoDaVez && estado.disponiveis.length === 0 && !estado.girando) {
      elValorSorteadoVez.textContent = 'SORTEIO CONCLUÍDO';
      elValorSorteadoVez.classList.add('vazio');
      elValorSorteadoVez.classList.remove('sumindo');
      elOrdemSorteadoVez.textContent = '';
      elOrdemSorteadoVez.classList.remove('sumindo');
      atualizarControlesSorteio();
    }
  }, 520);
}

function iniciarGiroSorteio() {
  if (estado.girando || estado.relogioAtivo) return;

  // Se havia alguém em "SORTEADO DA VEZ", move-o gradualmente para "SORTEADOS"
  if (estado.sorteadoDaVez) {
    transferirSorteadoDaVezParaHistorico();
  }

  // Se não restam mais participantes no globo, apenas finaliza o arquivamento
  if (estado.disponiveis.length === 0) {
    atualizarControlesSorteio();
    return;
  }

  estado.girando = true;
  estado.inicioGiro = performance.now();
  elBarraGiro.style.width = '0%';
  atualizarControlesSorteio();
}

function finalizarGiroERevelar() {
  estado.girando = false;

  // Retira 1 participante sem repetição + remove exatamente 1 bolinha do globo
  const nomeSorteado = estado.disponiveis.pop();
  globoSorteio.bolinhas.pop();

  estado.contadorOrdem += 1;
  estado.sorteadoDaVez = {
    ordem: estado.contadorOrdem,
    nome: nomeSorteado,
  };

  // Exibe exclusivamente no card "SORTEADO DA VEZ" com destaque dourado forte!
  elValorSorteadoVez.textContent = nomeSorteado;
  elValorSorteadoVez.classList.remove('vazio', 'sumindo');
  elOrdemSorteadoVez.textContent = `${estado.contadorOrdem}º SORTEADO`;
  elOrdemSorteadoVez.classList.remove('sumindo');

  // Reaplica a classe dourada para disparar a animação de destaque
  elCardSorteadoVez.classList.remove('destaque-dourado');
  void elCardSorteadoVez.offsetWidth;
  elCardSorteadoVez.classList.add('destaque-dourado');

  atualizarControlesSorteio();
}

elBtnSortear.addEventListener('click', iniciarGiroSorteio);

// ============================================================================
// 8. CRONÔMETRO TEMPORIZADOR DE 18 SEGUNDOS (COM PAUSA E CANCELAR TEMPORÁRIOS)
// ----------------------------------------------------------------------------
// Fluxo ao clicar no ícone do cronômetro:
// 1. O globo se transforma no relógio circular mostrando "18" e surgem os
//    botões temporários de Pausar/Retomar e Cancelar ao lado do cronômetro.
// 2. O número "18" dá 3 piscadas rápidas.
// 3. Inicia a contagem regressiva de 18 até 0 (1 segundo por passo).
// 4. Se clicar em Pausar, congela a contagem até clicar novamente para Retomar.
// 5. Se clicar em Cancelar, encerra imediatamente e volta ao globo.
// 6. Ao chegar em 0, os números e o anel ficam VERMELHOS e depois volta ao globo.
// ============================================================================
let timersRelogio = [];
let restanteRelogio = CONFIG.TEMPO_RELOGIO_SEG;
const CIRCUNFERENCIA_RELOGIO = 2 * Math.PI * 96; // 603.19px

function atualizarVisualBotaoPausa() {
  if (estado.relogioPausado) {
    elIconePausa.style.display = 'none';
    elIconePlay.style.display = 'block';
    elBtnPausarCronometro.classList.add('pausado');
    elBtnPausarCronometro.setAttribute('aria-label', 'Retomar temporizador');
    elRelogioAnel.classList.add('pausado');
    elRelogioEtiqueta.textContent = 'PAUSADO';
  } else {
    elIconePausa.style.display = 'block';
    elIconePlay.style.display = 'none';
    elBtnPausarCronometro.classList.remove('pausado');
    elBtnPausarCronometro.setAttribute('aria-label', 'Pausar temporizador');
    elRelogioAnel.classList.remove('pausado');
    elRelogioEtiqueta.textContent = 'TEMPO';
  }
}

function cancelarRelogioSeAtivo() {
  timersRelogio.forEach((id) => clearTimeout(id));
  timersRelogio = [];
  estado.relogioAtivo = false;
  estado.relogioPausado = false;

  canvasSorteio.classList.remove('modo-relogio');
  elCamadaRelogio.classList.remove('ativo');
  elCamadaRelogio.setAttribute('aria-hidden', 'true');
  elRelogioAnel.classList.remove('finalizado', 'pausado');
  elRelogioNumero.classList.remove('piscando');
  elBtnCronometro.classList.remove('ativo');

  // Oculta os botões temporários de Pausa e Cancelar
  elControlesCronometro.classList.remove('visivel');
  elControlesCronometro.setAttribute('aria-hidden', 'true');
  atualizarVisualBotaoPausa();
  atualizarControlesSorteio();
}

function alternarPausaCronometro() {
  if (!estado.relogioAtivo || restanteRelogio <= 0) return;
  estado.relogioPausado = !estado.relogioPausado;
  atualizarVisualBotaoPausa();
}

function iniciarTemporizador18s() {
  if (estado.girando || estado.relogioAtivo) return;

  estado.relogioAtivo = true;
  estado.relogioPausado = false;
  restanteRelogio = CONFIG.TEMPO_RELOGIO_SEG;
  atualizarVisualBotaoPausa();
  atualizarControlesSorteio();

  // Mostra os botões temporários de Pausa e Cancelar ao lado do cronômetro
  elControlesCronometro.classList.add('visivel');
  elControlesCronometro.setAttribute('aria-hidden', 'false');

  // Prepara o visual inicial do relógio em 18s
  elBtnCronometro.classList.add('ativo');
  elRelogioAnel.classList.remove('finalizado', 'pausado');
  elRelogioNumero.textContent = String(CONFIG.TEMPO_RELOGIO_SEG);
  elRelogioProgresso.style.transition = 'none';
  elRelogioProgresso.style.strokeDashoffset = '0';

  // Transforma o globo no relógio
  canvasSorteio.classList.add('modo-relogio');
  elCamadaRelogio.classList.add('ativo');
  elCamadaRelogio.setAttribute('aria-hidden', 'false');

  // Etapa 1: 3 piscadas rápidas (~0.28s * 3 = 840ms)
  const tInicioPiscar = setTimeout(() => {
    elRelogioNumero.classList.remove('piscando');
    void elRelogioNumero.offsetWidth;
    elRelogioNumero.classList.add('piscando');
  }, 220);
  timersRelogio.push(tInicioPiscar);

  // Etapa 2: Após as 3 piscadas (~1100ms), começa a contagem regressiva 18 -> 0
  const tIniciarContagem = setTimeout(() => {
    elRelogioNumero.classList.remove('piscando');
    elRelogioProgresso.style.transition = 'stroke-dashoffset 0.95s linear, stroke 0.25s ease';

    const intervalo = setInterval(() => {
      // Se estiver pausado, aguarda sem descontar segundos
      if (estado.relogioPausado) return;

      restanteRelogio -= 1;
      elRelogioNumero.textContent = String(Math.max(0, restanteRelogio));

      const fracaoPassada = (CONFIG.TEMPO_RELOGIO_SEG - Math.max(0, restanteRelogio)) / CONFIG.TEMPO_RELOGIO_SEG;
      elRelogioProgresso.style.strokeDashoffset = String(CIRCUNFERENCIA_RELOGIO * fracaoPassada);

      if (restanteRelogio <= 0) {
        clearInterval(intervalo);
        // Etapa 3: Ao fim, números e anel ficam vermelhos
        elRelogioAnel.classList.add('finalizado');

        // Etapa 4: Após 1,5s em vermelho, volta a ser o globo de bingo
        const tVoltarGlobo = setTimeout(() => {
          cancelarRelogioSeAtivo();
        }, 1500);
        timersRelogio.push(tVoltarGlobo);
      }
    }, 1000);

    timersRelogio.push(intervalo);
  }, 1100);
  timersRelogio.push(tIniciarContagem);
}

elBtnCronometro.addEventListener('click', iniciarTemporizador18s);
elBtnPausarCronometro.addEventListener('click', alternarPausaCronometro);
elBtnCancelarCronometro.addEventListener('click', cancelarRelogioSeAtivo);

// ============================================================================
// 9. LOOP PRINCIPAL DE ANIMAÇÃO (60FPS) E INICIALIZAÇÃO DO APP
// ============================================================================
function loopPrincipal(agora) {
  if (estado.telaAtual === 'entrada') {
    desenharGloboEntrada();
  } else if (estado.telaAtual === 'sorteio') {
    desenharGloboSorteio(agora);
  }
  requestAnimationFrame(loopPrincipal);
}

function inicializarApp() {
  configurarCanvasHiDPI(canvasEntrada, ctxEntrada, 620, 290);
  configurarCanvasHiDPI(canvasSorteio, ctxSorteio, 720, 600);

  window.addEventListener('resize', () => {
    configurarCanvasHiDPI(canvasEntrada, ctxEntrada, 620, 290);
    configurarCanvasHiDPI(canvasSorteio, ctxSorteio, 720, 600);
  });

  // Renderiza estado inicial da Tela 2 (vazia, botão INICIAR parado até o 1º nome)
  renderizarListaSorteaveis(false, -1);

  // Verifica se a pessoa chegou escaneando o QR Code (#lista=...)
  if (window.location.hash.startsWith('#lista=')) {
    const codigo = window.location.hash.slice('#lista='.length);
    const inscritos = decodificarListaDaURL(codigo);
    abrirPaginaInscritos(inscritos);
  } else {
    mostrarTela('entrada');
  }

  requestAnimationFrame(loopPrincipal);
}

// Aguarda o carregamento da biblioteca QRCode (defer) antes de inicializar
window.addEventListener('DOMContentLoaded', inicializarApp);
