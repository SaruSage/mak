/* ============================================================================
   JOGOS MAK — LÓGICA PRINCIPAL, ANIMAÇÕES E FIREBASE (script.js)
   ----------------------------------------------------------------------------
   GUIA DE ESTUDOS — MAPA DAS SEÇÕES DO ARQUIVO:
   1.   Configurações gerais, chaves de localStorage e constantes padrão
   2.   Referências ao DOM (todas as 5 telas, menu lateral, vídeos e controles)
   3.   Estado global do aplicativo (tela, tema, participantes, sorteio e timers)
   4.   Navegação entre telas, Menu Lateral (Drawer) e Seletor de Tema
        ("Bingo Repaginado" × "Amigo da Onça") + <meta theme-color> dinâmico
   5.   Tela 1 (Entrada): Globo 3D de hastes girando em Canvas HiDPI
   6.   Tela 2 (Organização): Cadastro via Enter, Animação do centro (0,5s),
        Ordenação A–Z (fade), Onda Sonora, QR Code e Firebase Realtime Database
   6.5  Tela 4 (Conferência de Inscritos): Lista ao vivo (#sala=...) ou offline
        (#lista=...), busca sem acentos, ordenação A–Z e sincronização de tema
   7.   Tela 3 (Bingo Repaginado): Fisher-Yates, Globo 3D + Base/Manivela 3D +
        Física de bolinhas fidedignas 1:1 e histórico "Sorteado da Vez"
   7.5  Tela 3 (Amigo da Onça): Travessia exponencial (5× curto + 1× longo),
        Cenário de plantas (entrada + cross-fade + reverso), Limpeza alternada
        (Pata em meia-lua / Mordida), Salto final (1,5s) e Histórico deslizante
   8.   Cronômetro circular (Bingo), Tela 5 (Configurações), Tela Cheia (Mobile),
        Atalhos de teclado (Espaço / Enter / Delete / Escape) e bloqueio de
        menu de contexto sobre vídeos
   9.   Loop principal de animação (60 FPS com economia quando a aba está oculta)
        e inicialização do aplicativo
   ============================================================================ */

// ============================================================================
// 1. CONFIGURAÇÕES GERAIS E PADRÕES
// ============================================================================
const CONFIG_PADRAO = {
  DURACAO_GIRO_SEG: 4,         // Padrão (Globo): 4 segundos de giro
  TEMPO_RELOGIO_SEG: 18,       // Padrão (Globo): 18 segundos no cronômetro
  DURACAO_ANDAR_ONCA_SEG: 30,  // Padrão (Amigo da Onça): 30 segundos para cruzar a tela
  VELOCIDADE_VIDEO_ONCA: 1.2,  // Reprodução padrão do vídeo da onça acelerada em 1,2x
};

const CHAVE_STORAGE_CONFIG = 'bingo_mak_config_v2';
const CHAVE_STORAGE_TEMA = 'bingo_mak_tema_v1';

const CONFIG = {
  DURACAO_GIRO_MS: CONFIG_PADRAO.DURACAO_GIRO_SEG * 1000,
  TEMPO_RELOGIO_SEG: CONFIG_PADRAO.TEMPO_RELOGIO_SEG,
  DURACAO_ANDAR_ONCA_SEG: CONFIG_PADRAO.DURACAO_ANDAR_ONCA_SEG,
  VELOCIDADE_VIDEO_ONCA: CONFIG_PADRAO.VELOCIDADE_VIDEO_ONCA,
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
const elTelaConfiguracoes = document.getElementById('tela-configuracoes');

// Menu Lateral (Drawer)
const elMenuOverlay = document.getElementById('menu-overlay');
const elMenuLateral = document.getElementById('menu-lateral');
const elBtnFecharMenu = document.getElementById('btn-fechar-menu');
const elBotoesAbrirMenu = document.querySelectorAll('.js-abrir-menu');
const elBotoesTelaCheia = document.querySelectorAll('.js-btn-tela-cheia');
const elMenuIrInicio = document.getElementById('menu-ir-inicio');
const elMenuIrOrganizacao = document.getElementById('menu-ir-organizacao');
const elMenuReiniciarSorteio = document.getElementById('menu-reiniciar-sorteio');
const elMenuTrocarTema = document.getElementById('menu-trocar-tema');
const elBadgeTemaAtual = document.getElementById('badge-tema-atual');
const elSubmenuTemas = document.getElementById('submenu-temas');
const elOpcoesTema = document.querySelectorAll('.submenu-tema-opcao');
const elMenuConfiguracoes = document.getElementById('menu-configuracoes');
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
const elQrcodeDica = document.getElementById('qrcode-dica');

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

// Palco do Tema "Amigo da Onça" (Tela 3 alternativa)
const elPalcoAmigoOnca = document.getElementById('palco-amigo-onca');
const elOncaViajante = document.getElementById('onca-viajante');
const elVideoOncaCurto = document.getElementById('video-onca-curto');
const elVideoOncaLongo = document.getElementById('video-onca-longo');
const elOncaAcoesCentro = document.getElementById('onca-acoes-centro');
const elBtnSortearOnca = document.getElementById('btn-sortear-onca');
const elOncaStatusFim = document.getElementById('onca-status-fim');
const elOncaNomeBar = document.getElementById('onca-nome-bar');
const elOncaOrdemSorteado = document.getElementById('onca-ordem-sorteado');
const elOncaNomeSorteado = document.getElementById('onca-nome-sorteado');
const elOncaTimerGrupo = document.getElementById('onca-timer-grupo');
const elBtnAcelerarOnca = document.getElementById('btn-acelerar-onca');
const elOncaTimerPill = document.getElementById('onca-timer-pill');
const elOncaContadorGalho = document.getElementById('onca-contador-galho');
const elOncaCenarioPlantas = document.getElementById('onca-cenario-plantas');
const elVideoPlantas = document.getElementById('video-plantas');
const elImgPlantas = document.getElementById('img-plantas');
const elPataOncaMovimento = document.getElementById('pata-onca-movimento');
const elMordidaOncaMovimento = document.getElementById('mordida-onca-movimento');
const elOncaSaltoWrap = document.getElementById('onca-salto-wrap');
const elVideoOncaSalto = document.getElementById('video-onca-salto');
const elOncaHistoricoLista = document.getElementById('onca-historico-lista');

// Relógio de 18 segundos (ou tempo configurado)
const elCamadaRelogio = document.getElementById('camada-relogio');
const elRelogioAnel = document.getElementById('relogio-anel');
const elRelogioProgresso = document.getElementById('relogio-progresso');
const elRelogioEtiqueta = document.getElementById('relogio-etiqueta');
const elRelogioNumero = document.getElementById('relogio-numero');
const elRelogioUnidade = document.getElementById('relogio-unidade');

// Tela 4 (Lista Pública via QR Code)
const elBtnVoltarInscritos = document.getElementById('btn-voltar-inscritos');
const elSubtituloInscritos = document.getElementById('subtitulo-inscritos');
const elUlInscritos = document.getElementById('ul-inscritos');
const elInputBuscaInscritos = document.getElementById('input-busca-inscritos');
const elBtnOrdenarInscritos = document.getElementById('btn-ordenar-inscritos');

// Tela 5 (Configurações)
const elBtnVoltarConfig = document.getElementById('btn-voltar-config');
const elSliderDuracaoSorteio = document.getElementById('slider-duracao-sorteio');
const elValorSliderSorteio = document.getElementById('valor-slider-sorteio');
const elSliderAndarOnca = document.getElementById('slider-andar-onca');
const elValorSliderAndarOnca = document.getElementById('valor-slider-andar-onca');
const elSliderCronometroMin = document.getElementById('slider-cronometro-min');
const elSliderCronometroSeg = document.getElementById('slider-cronometro-seg');
const elLabelCronometroMin = document.getElementById('label-cronometro-min');
const elLabelCronometroSeg = document.getElementById('label-cronometro-seg');
const elValorSliderCronometro = document.getElementById('valor-slider-cronometro');
const elStatusConfig = document.getElementById('status-config');
const elBtnRestaurarPadrao = document.getElementById('btn-restaurar-padrao');
const elBtnSalvarConfig = document.getElementById('btn-salvar-config');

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
  temaAtual: 'padrao',     // 'padrao' | 'onca' (Amigo da Onça)
  oncaAnimando: false,     // Trava enquanto a onça está cruzando a tela
};

// ============================================================================
// 4. NAVEGAÇÃO ENTRE TELAS E MENU LATERAL ESQUERDO
// ============================================================================
function mostrarTela(nomeTela) {
  if (estado.telaAtual !== 'inscritos' && estado.telaAtual !== 'configuracoes') {
    estado.telaAnterior = estado.telaAtual;
  }
  estado.telaAtual = nomeTela;

  [
    elTelaEntrada,
    elTelaOrganizacao,
    elTelaSorteio,
    elTelaInscritos,
    elTelaConfiguracoes,
  ].forEach((sec) => {
    sec.classList.remove('ativa');
  });

  if (nomeTela === 'entrada') elTelaEntrada.classList.add('ativa');
  if (nomeTela === 'organizacao') elTelaOrganizacao.classList.add('ativa');
  if (nomeTela === 'sorteio') elTelaSorteio.classList.add('ativa');
  if (nomeTela === 'inscritos') elTelaInscritos.classList.add('ativa');
  if (nomeTela === 'configuracoes') elTelaConfiguracoes.classList.add('ativa');

  // A Tela 1 agora também acompanha o tema Amigo da Onça quando selecionado
  document.body.classList.toggle('na-tela-entrada', nomeTela === 'entrada');
  document.documentElement.classList.toggle('tema-onca-ativo', estado.temaAtual === 'onca');

  if (nomeTela === 'sorteio' && estado.temaAtual === 'onca') {
    atualizarControlesOnca();
  } else {
    interromperAnimacaoOnca();
  }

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
  const deveRecolherPlantas =
    estado.temaAtual === 'onca' &&
    estado.telaAtual === 'sorteio' &&
    cenarioPlantas.estado !== 'oculto';

  prepararNovoSorteio(deveRecolherPlantas);
  mostrarTela('sorteio');
});

/** Volta à tela inicial, apaga todos os nomes cadastrados e reseta o sorteio */
function sairEZerarTudo() {
  cancelarRelogioSeAtivo();
  encerrarEscutaSalaAoVivo();

  // Remove a sala antiga do Firebase e cria uma nova ANTES de re-renderizar a lista vazia
  if (firebaseDB && salaAtualId) {
    firebaseDB.ref(`salas/${salaAtualId}`).remove().catch(() => {});
    gerarNovaSalaFirebase();
    ultimoTextoQRCode = '';
  }

  estado.participantes = [];
  estado.disponiveis = [];
  estado.sorteadoDaVez = null;
  estado.historicoSorteados = [];
  estado.contadorOrdem = 0;
  estado.girando = false;

  // Limpa Tela 2 (Organização) e gera o QR Code já apontando para a nova sala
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
  resetarPalcoOnca();
  renderizarHistoricoSorteados();
  atualizarControlesSorteio();

  // Remove eventual hash #lista=... ou #sala=... da URL
  if (window.location.hash) {
    history.replaceState(null, '', window.location.pathname + window.location.search);
  }
  mostrarTela('entrada');
}

elMenuSairZerar.addEventListener('click', sairEZerarTudo);

elMenuConfiguracoes.addEventListener('click', () => {
  cancelarRelogioSeAtivo();
  carregarSlidersDeConfiguracoes();
  mostrarTela('configuracoes');
});

// ============================================================================
// 4.5. SELETOR DE TEMA ("PADRÃO" vs "AMIGO DA ONÇA")
// ============================================================================
function aplicarTema(novoTema, salvar = true) {
  const temaValido = novoTema === 'onca' ? 'onca' : 'padrao';
  estado.temaAtual = temaValido;

  const ehOnca = temaValido === 'onca';
  document.body.classList.toggle('tema-onca', ehOnca);
  document.documentElement.classList.toggle('tema-onca-ativo', ehOnca);
  elPalcoAmigoOnca.setAttribute('aria-hidden', String(!ehOnca));
  elBadgeTemaAtual.textContent = ehOnca ? 'Onça' : 'Bingo';

  // Atualiza a cor da barra superior do navegador no celular (Android/iOS)
  const metaThemeColor = document.querySelector('meta[name="theme-color"]');
  if (metaThemeColor) {
    metaThemeColor.setAttribute('content', ehOnca ? '#f4f2e6' : '#0d121a');
  }

  elOpcoesTema.forEach((btn) => {
    btn.classList.toggle('ativo', btn.dataset.tema === temaValido);
  });

  if (ehOnca) {
    cancelarRelogioSeAtivo();
    renderizarHistoricoOnca(false);
  } else {
    interromperAnimacaoOnca();
  }

  atualizarControlesSorteio();
  atualizarControlesOnca();

  if (salvar) {
    try {
      localStorage.setItem(CHAVE_STORAGE_TEMA, temaValido);
    } catch {
      // Ignora em modo privado
    }
    // Sincroniza o tema atual com a sala no Firebase para que os celulares acompanhem o visual
    sincronizarListaFirebase();
  }
}

function carregarTemaSalvo() {
  try {
    const salvo = localStorage.getItem(CHAVE_STORAGE_TEMA);
    if (salvo === 'onca' || salvo === 'padrao') {
      aplicarTema(salvo, false);
      return;
    }
  } catch {
    // Mantém tema padrão
  }
  aplicarTema('padrao', false);
}

elMenuTrocarTema.addEventListener('click', () => {
  const aberto = elSubmenuTemas.classList.toggle('aberto');
  elMenuTrocarTema.setAttribute('aria-expanded', String(aberto));
  elSubmenuTemas.setAttribute('aria-hidden', String(!aberto));
});

elOpcoesTema.forEach((btn) => {
  btn.addEventListener('click', () => {
    aplicarTema(btn.dataset.tema, true);
    fecharMenuLateral();
  });
});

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
// 6. TELA 2 — ORGANIZAÇÃO DO SORTEIO + FIREBASE REALTIME DATABASE (AO VIVO)
// ============================================================================
const CHAVE_SESSION_SALA = 'jogos_mak_sala_v1';
let firebaseDB = null;
let salaAtualId = null;
let refEscutaSala = null;
let ultimoTextoQRCode = '';
// Evita criar salas vazias "fantasma" no Firebase quando alguém apenas escaneia o QR Code
let modoVisualizacaoPublica = false;

function gerarCodigoSala() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let cod = 'MAK-';
  for (let i = 0; i < 4; i++) {
    cod += chars[Math.floor(Math.random() * chars.length)];
  }
  return cod;
}

function gerarNovaSalaFirebase() {
  salaAtualId = gerarCodigoSala();
  try {
    sessionStorage.setItem(CHAVE_SESSION_SALA, salaAtualId);
  } catch {
    // Ignora em modo privado
  }
  return salaAtualId;
}

/** Inicializa o Firebase Realtime Database se firebase-config.js estiver preenchido */
function inicializarFirebase() {
  const cfg = window.FIREBASE_CONFIG_MAK;
  const configurado =
    cfg &&
    typeof window.firebase !== 'undefined' &&
    cfg.databaseURL &&
    cfg.databaseURL !== 'COLE_AQUI' &&
    cfg.apiKey &&
    cfg.apiKey !== 'COLE_AQUI';

  if (!configurado) {
    firebaseDB = null;
    return;
  }

  try {
    if (!window.firebase.apps || window.firebase.apps.length === 0) {
      window.firebase.initializeApp(cfg);
    }
    firebaseDB = window.firebase.database();

    // Recupera ou cria o código fixo da sala desta sessão
    try {
      const salva = sessionStorage.getItem(CHAVE_SESSION_SALA);
      salaAtualId = salva || gerarNovaSalaFirebase();
    } catch {
      salaAtualId = gerarCodigoSala();
    }
  } catch {
    firebaseDB = null;
  }
}

/** Envia a lista atual de participantes e o tema ativo para o Firebase Realtime Database */
function sincronizarListaFirebase() {
  if (!firebaseDB || !salaAtualId || modoVisualizacaoPublica) return;

  firebaseDB
    .ref(`salas/${salaAtualId}`)
    .set({
      participantes: estado.participantes,
      tema: estado.temaAtual,
      atualizadoEm: Date.now(),
    })
    .catch(() => {
      // Silencioso caso fique temporariamente offline
    });
}

function encerrarEscutaSalaAoVivo() {
  if (refEscutaSala) {
    refEscutaSala.off();
    refEscutaSala = null;
  }
}

/** Codifica a lista de participantes em Base64 UTF-8 seguro para URL (modo offline #lista=...) */
function codificarListaParaURL(lista) {
  const json = JSON.stringify(lista);
  const bytes = new TextEncoder().encode(json);
  let binario = '';
  bytes.forEach((b) => {
    binario += String.fromCharCode(b);
  });
  return btoa(binario).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/** Decodifica o parâmetro #lista=... vindo de um QR Code offline */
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
  const urlBase = window.location.href.split('#')[0];
  let urlFinal = '';

  if (firebaseDB && salaAtualId) {
    // Modo AO VIVO: URL curta e fixa da sala (não muda ao adicionar nomes!)
    urlFinal = `${urlBase}#sala=${salaAtualId}`;
    elQrcodeDica.textContent = `Ao vivo • Sala ${salaAtualId} (atualiza sozinho no celular)`;
  } else {
    // Modo offline (sem Firebase configurado): snapshot dos nomes na própria URL
    const payload = codificarListaParaURL(estado.participantes);
    urlFinal = `${urlBase}#lista=${payload}`;
    elQrcodeDica.textContent = 'Escaneie ou clique no QR Code para ver a lista';
  }

  // Evita redesenhar o QR Code sem necessidade quando a URL da sala não mudou
  if (urlFinal === ultimoTextoQRCode && elQrcodeAlvo.childNodes.length > 0) {
    return;
  }
  ultimoTextoQRCode = urlFinal;
  elQrcodeAlvo.innerHTML = '';

  if (typeof window.QRCode === 'function') {
    new window.QRCode(elQrcodeAlvo, {
      text: urlFinal,
      width: 230,
      height: 230,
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
    sincronizarListaFirebase();
    atualizarQRCode();
    return;
  }

  // Usa DocumentFragment para inserir todos os cards de uma só vez (evita múltiplos reflows)
  const fragmento = document.createDocumentFragment();
  estado.participantes.forEach((nome, idx) => {
    const card = document.createElement('div');
    card.className = 'item-sorteavel';

    if (animarTodos) {
      // Reordenação alfabética: todos ressurgem apenas por transparência (imóveis)
      card.classList.add('reaparecendo-fade');
    } else if (idx === indiceNovo) {
      // Novo nome adicionado: cresce a partir do centro de seu espaço em 0,5s
      card.classList.add('entrando-novo');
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
    fragmento.appendChild(card);
  });
  elListaSorteaveis.appendChild(fragmento);

  atualizarBotaoIniciarOnda();
  sincronizarListaFirebase();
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

// ============================================================================
// TELA 4 (CONFERÊNCIA DE INSCRITOS): BUSCA EM TEMPO REAL + ORDENAÇÃO A–Z
// ============================================================================
let inscritosBase = [];
let inscritosOrdenadoAZ = false;

function normalizarTextoBusca(str) {
  return String(str)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function renderizarListaInscritosPublica() {
  elUlInscritos.innerHTML = '';

  const termo = normalizarTextoBusca(elInputBuscaInscritos.value.trim());
  let exibidos = [...inscritosBase];

  if (inscritosOrdenadoAZ) {
    exibidos.sort((a, b) =>
      a.localeCompare(b, 'pt-BR', { numeric: true, sensitivity: 'base' })
    );
  }

  if (termo) {
    exibidos = exibidos.filter((nome) => normalizarTextoBusca(nome).includes(termo));
  }

  if (termo) {
    elSubtituloInscritos.textContent = `${exibidos.length} de ${inscritosBase.length} participante(s) encontrado(s)`;
  } else {
    elSubtituloInscritos.textContent = `${inscritosBase.length} participante(s) confirmado(s)`;
  }

  if (inscritosBase.length === 0) {
    elUlInscritos.innerHTML = '<li>Nenhum participante cadastrado ainda.</li>';
    return;
  }

  if (exibidos.length === 0) {
    elUlInscritos.innerHTML = '<li>Nenhum nome encontrado para essa pesquisa.</li>';
    return;
  }

  const fragmento = document.createDocumentFragment();
  exibidos.forEach((nome) => {
    const li = document.createElement('li');
    li.textContent = nome;
    fragmento.appendChild(li);
  });
  elUlInscritos.appendChild(fragmento);
}

function abrirPaginaInscritos(lista) {
  encerrarEscutaSalaAoVivo();
  inscritosBase = [...lista];
  inscritosOrdenadoAZ = false;
  elInputBuscaInscritos.value = '';
  elBtnOrdenarInscritos.classList.remove('ativo');
  elBtnOrdenarInscritos.textContent = 'Organizar A–Z';

  renderizarListaInscritosPublica();
  mostrarTela('inscritos');
}

/** Abre a página de conferência conectada AO VIVO a uma sala do Firebase */
function abrirSalaAoVivo(salaId) {
  encerrarEscutaSalaAoVivo();
  inscritosBase = [];
  inscritosOrdenadoAZ = false;
  elInputBuscaInscritos.value = '';
  elBtnOrdenarInscritos.classList.remove('ativo');
  elBtnOrdenarInscritos.textContent = 'Organizar A–Z';

  mostrarTela('inscritos');

  if (!firebaseDB) {
    elSubtituloInscritos.textContent = 'Firebase não configurado neste projeto.';
    elUlInscritos.innerHTML =
      '<li>Configure suas credenciais em firebase-config.js para ativar a lista ao vivo.</li>';
    return;
  }

  elSubtituloInscritos.textContent = `Carregando sala ${salaId}...`;
  elUlInscritos.innerHTML = '<li>Carregando lista...</li>';

  refEscutaSala = firebaseDB.ref(`salas/${salaId}`);
  refEscutaSala.on(
    'value',
    (snapshot) => {
      const dados = snapshot.val();
      const lista = Array.isArray(dados?.participantes) ? dados.participantes : [];
      // Acompanha automaticamente o tema atual da plataforma ("padrao" Bingo vs "onca")
      if (dados?.tema === 'onca' || dados?.tema === 'padrao') {
        aplicarTema(dados.tema, false);
      }
      inscritosBase = lista;
      renderizarListaInscritosPublica();
    },
    () => {
      elSubtituloInscritos.textContent = 'Não foi possível conectar à sala.';
      elUlInscritos.innerHTML =
        '<li>Verifique sua conexão com a internet ou as regras do Firebase.</li>';
    }
  );
}

elInputBuscaInscritos.addEventListener('input', renderizarListaInscritosPublica);
elBtnOrdenarInscritos.addEventListener('click', () => {
  inscritosOrdenadoAZ = !inscritosOrdenadoAZ;
  elBtnOrdenarInscritos.classList.toggle('ativo', inscritosOrdenadoAZ);
  elBtnOrdenarInscritos.textContent = inscritosOrdenadoAZ ? 'Ordem original' : 'Organizar A–Z';
  renderizarListaInscritosPublica();
});

function abrirPreviaQRCode() {
  if (firebaseDB && salaAtualId) {
    abrirSalaAoVivo(salaAtualId);
  } else {
    abrirPaginaInscritos(estado.participantes);
  }
}

elQrcodeBox.addEventListener('click', abrirPreviaQRCode);
elQrcodeBox.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    abrirPreviaQRCode();
  }
});

elBtnVoltarInscritos.addEventListener('click', () => {
  encerrarEscutaSalaAoVivo();
  modoVisualizacaoPublica = false;
  // Limpa o hash #lista=... ou #sala=... se tiver vindo por URL compartilhada
  if (window.location.hash.startsWith('#lista=') || window.location.hash.startsWith('#sala=')) {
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
  cx: 348,         // Centralizado visualmente no canvas 720px deixando folga limpa à direita para a manivela
  cy: 256,         // Centro Y
  raio: 212,       // Raio grande para projeção com folga harmônica para eixos e manivela
  angulo: 0,       // Ângulo atual de rotação (em repouso a manivela aponta para cima e para a direita)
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

/**
 * Projeta um ponto 3D ESTÁTICO (suportes, base, eixos) usando uma perspectiva
 * harmônica e consistente:
 * - tiltY = -0.21 + CAM_3D = 920: deixa a face lateral DIREITA da base
 *   fisicamente visível (com sombra suave) e mantém manivela e rolamentos alinhados.
 * - tiltX =  0.09: leve visão de cima para destacar o topo da base 3D e os encaixes.
 */
const CAM_3D = 920;

function projetarPonto3DEstrutura(x, y, z) {
  const tiltY = -0.21;
  const cosY = Math.cos(tiltY);
  const sinY = Math.sin(tiltY);
  const x1 = x * cosY + z * sinY;
  const z1 = -x * sinY + z * cosY;

  const tiltX = 0.09;
  const cosX = Math.cos(tiltX);
  const sinX = Math.sin(tiltX);
  const y2 = y * cosX - z1 * sinX;
  const z2 = y * sinX + z1 * cosX;

  const esc = CAM_3D / (CAM_3D - z2);
  return {
    x: globoSorteio.cx + x1 * esc,
    y: globoSorteio.cy + y2 * esc,
    z: z2,
    escala: esc,
  };
}

function projetarPontoGloboSorteio(x, y, z, angulo) {
  // Rotação ao redor do eixo horizontal X (giro real do globo com a manivela)
  const cosX = Math.cos(angulo);
  const sinX = Math.sin(angulo);
  const y1 = y * cosX - z * sinX;
  const z1 = y * sinX + z * cosX;

  return projetarPonto3DEstrutura(x, y1, z1);
}

/** Desenha um polígono 2D a partir de pontos já projetados */
function desenharFace3D(pontos, fillStyle, strokeStyle = null, lineWidth = 1) {
  ctxSorteio.beginPath();
  ctxSorteio.moveTo(pontos[0].x, pontos[0].y);
  for (let i = 1; i < pontos.length; i++) {
    ctxSorteio.lineTo(pontos[i].x, pontos[i].y);
  }
  ctxSorteio.closePath();
  ctxSorteio.fillStyle = fillStyle;
  ctxSorteio.fill();
  if (strokeStyle) {
    ctxSorteio.strokeStyle = strokeStyle;
    ctxSorteio.lineWidth = lineWidth;
    ctxSorteio.stroke();
  }
}

/**
 * Desenha um tubo metálico 3D curvo (suportes laterais) com contorno bronze
 * escuro, corpo metálico dourado e brilho especular contínuo.
 */
function desenharTuboCurvo3D(pontos3D, larguraBase) {
  const proj = pontos3D.map((p) => projetarPonto3DEstrutura(p.x, p.y, p.z));
  const escalaMedia = (proj[0].escala + proj[proj.length - 1].escala) / 2;
  const espessura = larguraBase * escalaMedia;

  function tracoCurva(offsetX = 0, offsetY = 0) {
    ctxSorteio.beginPath();
    ctxSorteio.moveTo(proj[0].x + offsetX, proj[0].y + offsetY);
    for (let i = 1; i < proj.length; i++) {
      ctxSorteio.lineTo(proj[i].x + offsetX, proj[i].y + offsetY);
    }
    ctxSorteio.stroke();
  }

  ctxSorteio.save();
  ctxSorteio.lineCap = 'round';
  ctxSorteio.lineJoin = 'round';

  // 1. Contorno metálico escuro
  ctxSorteio.strokeStyle = '#5a2b03';
  ctxSorteio.lineWidth = espessura + 3.4;
  tracoCurva(0, 0);

  // 2. Corpo principal em bronze/âmbar com gradiente
  const gradCorpo = ctxSorteio.createLinearGradient(
    proj[0].x,
    proj[0].y,
    proj[proj.length - 1].x,
    proj[proj.length - 1].y
  );
  gradCorpo.addColorStop(0, '#e59d1e');
  gradCorpo.addColorStop(0.5, '#b86506');
  gradCorpo.addColorStop(1, '#8c4704');
  ctxSorteio.strokeStyle = gradCorpo;
  ctxSorteio.lineWidth = espessura;
  tracoCurva(0, 0);

  // 3. Reflexo especular fino no lado iluminado
  ctxSorteio.strokeStyle = 'rgba(255, 244, 200, 0.56)';
  ctxSorteio.lineWidth = Math.max(2, espessura * 0.24);
  tracoCurva(-espessura * 0.18, -espessura * 0.14);

  ctxSorteio.restore();
}

/** Gera pontos 3D de uma curva simétrica entrando por cima no centro exato da espessura da base (z = 0) */
function amostrarCurvaSuporte3D(lado) {
  const R = globoSorteio.raio;
  const xTopo = lado * (R + 28);
  const yTopo = 0;
  // Ponto de controle levemente acima do topo da base (R + 34) para o tubo descer
  // naturalmente para dentro do encaixe central sem cruzar pela frente da base!
  const xCtrl = lado * (R + 14);
  const yCtrl = R + 34;
  const xBase = lado * 86;
  const yBase = R + 44;

  const pontos = [];
  const passos = 24;
  for (let i = 0; i <= passos; i++) {
    const t = i / passos;
    const inv = 1 - t;
    const x = inv * inv * xTopo + 2 * inv * t * xCtrl + t * t * xBase;
    const y = inv * inv * yTopo + 2 * inv * t * yCtrl + t * t * yBase;
    pontos.push({ x, y, z: 0 });
  }
  return pontos;
}

/** Desenha a base em 3D com lateral direita visível (pouco iluminada) e encaixes no centro da espessura */
function desenharBase3D() {
  const R = globoSorteio.raio;
  const yTopo = R + 44;
  const yFundo = R + 78;
  const meiaLarg = 136;
  const meiaProf = 62;

  const centroChao = projetarPonto3DEstrutura(0, yFundo + 8, 0);
  ctxSorteio.save();
  ctxSorteio.beginPath();
  ctxSorteio.ellipse(centroChao.x, centroChao.y, 178, 22, 0, 0, Math.PI * 2);
  ctxSorteio.fillStyle = 'rgba(0, 0, 0, 0.42)';
  ctxSorteio.fill();

  const chanfro = 6;
  const tFL = projetarPonto3DEstrutura(-meiaLarg + chanfro, yTopo, meiaProf - chanfro);
  const tFR = projetarPonto3DEstrutura(meiaLarg - chanfro, yTopo, meiaProf - chanfro);
  const tBR = projetarPonto3DEstrutura(meiaLarg - chanfro, yTopo, -meiaProf + chanfro);
  const tBL = projetarPonto3DEstrutura(-meiaLarg + chanfro, yTopo, -meiaProf + chanfro);

  const bFL = projetarPonto3DEstrutura(-meiaLarg, yFundo, meiaProf);
  const bFR = projetarPonto3DEstrutura(meiaLarg, yFundo, meiaProf);
  const bBR = projetarPonto3DEstrutura(meiaLarg, yFundo, -meiaProf);
  const bBL = projetarPonto3DEstrutura(-meiaLarg, yFundo, -meiaProf);

  // Face lateral esquerda (caso fique visível)
  if (bBL.x < bFL.x || tBL.x < tFL.x) {
    const gradEsq = ctxSorteio.createLinearGradient(tBL.x, tBL.y, bFL.x, bFL.y);
    gradEsq.addColorStop(0, '#8f4905');
    gradEsq.addColorStop(1, '#522602');
    desenharFace3D([tBL, tFL, bFL, bBL], gradEsq, 'rgba(255, 224, 150, 0.16)', 1);
  }

  // Face lateral direita (visível e pouco iluminada em relação ao topo e à frente!)
  const gradDir = ctxSorteio.createLinearGradient(tFR.x, tFR.y, bBR.x, bBR.y);
  gradDir.addColorStop(0, '#6e3603');
  gradDir.addColorStop(0.6, '#4d2402');
  gradDir.addColorStop(1, '#331701');
  desenharFace3D([tFR, tBR, bBR, bFR], gradDir, 'rgba(255, 220, 145, 0.18)', 1.1);

  // Face frontal principal da base
  const gradFrente = ctxSorteio.createLinearGradient(tFL.x, tFL.y, bFR.x, bFR.y);
  gradFrente.addColorStop(0, '#cc7e0c');
  gradFrente.addColorStop(0.55, '#a15805');
  gradFrente.addColorStop(1, '#6d3703');
  desenharFace3D([tFL, tFR, bFR, bFL], gradFrente, 'rgba(255, 236, 179, 0.25)', 1.2);

  // Face superior iluminada
  const gradTopo = ctxSorteio.createLinearGradient(tBL.x, tBL.y, tFR.x, tFR.y);
  gradTopo.addColorStop(0, '#f2b536');
  gradTopo.addColorStop(0.5, '#d68812');
  gradTopo.addColorStop(1, '#ad6007');
  desenharFace3D([tBL, tBR, tFR, tFL], gradTopo, 'rgba(255, 248, 220, 0.45)', 1.3);

  // Furos/encaixes exatamente no MEIO da grossura da base (z = 0, y = yTopo)
  [-86, 86].forEach((xEncaixe) => {
    const p = projetarPonto3DEstrutura(xEncaixe, yTopo, 0);
    ctxSorteio.beginPath();
    ctxSorteio.ellipse(p.x, p.y, 13.5 * p.escala, 5.5 * p.escala, 0, 0, Math.PI * 2);
    ctxSorteio.fillStyle = '#472102';
    ctxSorteio.fill();
    ctxSorteio.strokeStyle = 'rgba(255, 232, 163, 0.52)';
    ctxSorteio.lineWidth = 1.4;
    ctxSorteio.stroke();
  });

  ctxSorteio.restore();
}

/** Desenha a borda frontal do colar de encaixe sobre a ponta da haste para parecer realmente embutida na base */
function desenharColarEncaixeBase(lado) {
  const R = globoSorteio.raio;
  const p = projetarPonto3DEstrutura(lado * 86, R + 44, 0);
  const rx = 13.5 * p.escala;
  const ry = 5.5 * p.escala;

  ctxSorteio.save();
  ctxSorteio.beginPath();
  ctxSorteio.ellipse(p.x, p.y, rx, ry, 0, 0, Math.PI);
  ctxSorteio.strokeStyle = '#d48612';
  ctxSorteio.lineWidth = 3.2;
  ctxSorteio.lineCap = 'round';
  ctxSorteio.stroke();

  ctxSorteio.beginPath();
  ctxSorteio.ellipse(p.x, p.y + 0.8, rx * 0.96, ry * 0.92, 0, 0.15, Math.PI - 0.15);
  ctxSorteio.strokeStyle = 'rgba(255, 240, 195, 0.45)';
  ctxSorteio.lineWidth = 1.2;
  ctxSorteio.stroke();
  ctxSorteio.restore();
}

/**
 * Desenha um cilindro 3D verdadeiro alinhado ao eixo horizontal X (de xInicio a xFim).
 * Projeta os anéis circulares reais em 3D com projetarPonto3DEstrutura, garantindo
 * que os rolamentos fiquem DE LADO (como elipses verticais em perspectiva) e nunca
 * "chapados de frente".
 */
function desenharCilindroEixoX3D(xInicio, xFim, raio, opcoes = {}) {
  const {
    mostrarTampaEsq = false,
    mostrarTampaDir = false,
    comFuroEixo = false,
  } = opcoes;

  const passos = 28;
  const anelEsq = [];
  const anelDir = [];

  for (let i = 0; i < passos; i++) {
    const a = (i / passos) * Math.PI * 2;
    const y = Math.cos(a) * raio;
    const z = Math.sin(a) * raio;
    anelEsq.push(projetarPonto3DEstrutura(xInicio, y, z));
    anelDir.push(projetarPonto3DEstrutura(xFim, y, z));
  }

  // Encontra o topo (menor Y) e o fundo (maior Y) de cada anel para fechar a silhueta do cilindro
  let topoEsq = anelEsq[0];
  let fundoEsq = anelEsq[0];
  let topoDir = anelDir[0];
  let fundoDir = anelDir[0];

  for (let i = 1; i < passos; i++) {
    if (anelEsq[i].y < topoEsq.y) topoEsq = anelEsq[i];
    if (anelEsq[i].y > fundoEsq.y) fundoEsq = anelEsq[i];
    if (anelDir[i].y < topoDir.y) topoDir = anelDir[i];
    if (anelDir[i].y > fundoDir.y) fundoDir = anelDir[i];
  }

  ctxSorteio.save();

  const desenharTampa = (anel, xCentro, escura) => {
    ctxSorteio.beginPath();
    ctxSorteio.moveTo(anel[0].x, anel[0].y);
    for (let i = 1; i < anel.length; i++) {
      ctxSorteio.lineTo(anel[i].x, anel[i].y);
    }
    ctxSorteio.closePath();

    const c = projetarPonto3DEstrutura(xCentro, 0, 0);
    const gradTampa = ctxSorteio.createLinearGradient(c.x, c.y - raio, c.x, c.y + raio);
    if (escura) {
      gradTampa.addColorStop(0, '#a65c06');
      gradTampa.addColorStop(1, '#522602');
    } else {
      gradTampa.addColorStop(0, '#ffe699');
      gradTampa.addColorStop(0.5, '#d98f16');
      gradTampa.addColorStop(1, '#7c3f04');
    }
    ctxSorteio.fillStyle = gradTampa;
    ctxSorteio.fill();
    ctxSorteio.strokeStyle = '#5a2b03';
    ctxSorteio.lineWidth = 1.4;
    ctxSorteio.stroke();

    // Furo/bucha interna do eixo vista em elipse lateral real
    if (comFuroEixo) {
      const rFuro = raio * 0.42;
      ctxSorteio.beginPath();
      for (let i = 0; i <= passos; i++) {
        const a = (i / passos) * Math.PI * 2;
        const pf = projetarPonto3DEstrutura(xCentro, Math.cos(a) * rFuro, Math.sin(a) * rFuro);
        if (i === 0) ctxSorteio.moveTo(pf.x, pf.y);
        else ctxSorteio.lineTo(pf.x, pf.y);
      }
      ctxSorteio.closePath();
      ctxSorteio.fillStyle = '#4a2102';
      ctxSorteio.fill();
      ctxSorteio.strokeStyle = 'rgba(255, 240, 190, 0.45)';
      ctxSorteio.lineWidth = 1;
      ctxSorteio.stroke();
    }
  };

  // 1. Tampa esquerda (traseira/arredondamento externo do lado -X)
  if (mostrarTampaEsq) {
    desenharTampa(anelEsq, xInicio, true);
  }

  // 2. Corpo lateral cilíndrico (gradiente vertical simulando cilindro metálico deitado no eixo X)
  const yMin = Math.min(topoEsq.y, topoDir.y);
  const yMax = Math.max(fundoEsq.y, fundoDir.y);
  const gradCorpo = ctxSorteio.createLinearGradient(0, yMin, 0, yMax);
  gradCorpo.addColorStop(0, '#783c04');
  gradCorpo.addColorStop(0.24, '#fff2bd');
  gradCorpo.addColorStop(0.52, '#e09618');
  gradCorpo.addColorStop(0.84, '#8c4704');
  gradCorpo.addColorStop(1, '#4a2102');

  ctxSorteio.beginPath();
  ctxSorteio.moveTo(topoEsq.x, topoEsq.y);
  ctxSorteio.lineTo(topoDir.x, topoDir.y);
  ctxSorteio.lineTo(fundoDir.x, fundoDir.y);
  ctxSorteio.lineTo(fundoEsq.x, fundoEsq.y);
  ctxSorteio.closePath();
  ctxSorteio.fillStyle = gradCorpo;
  ctxSorteio.fill();

  // Contornos superior e inferior do cilindro
  ctxSorteio.strokeStyle = '#5a2b03';
  ctxSorteio.lineWidth = 1.5;
  ctxSorteio.beginPath();
  ctxSorteio.moveTo(topoEsq.x, topoEsq.y);
  ctxSorteio.lineTo(topoDir.x, topoDir.y);
  ctxSorteio.moveTo(fundoEsq.x, fundoEsq.y);
  ctxSorteio.lineTo(fundoDir.x, fundoDir.y);
  ctxSorteio.stroke();

  // 3. Tampa visível (+X fica voltada para a câmera com tiltY = -0.14)
  if (mostrarTampaDir) {
    desenharTampa(anelDir, xFim, false);
  }

  ctxSorteio.restore();
}

/**
 * Desenha o rolamento/mancal 3D DE LADO (cilindro coaxial ao eixo X):
 * - Pino metálico reto ligando o polo da gaiola (±R) até o mancal
 * - Mancal cilíndrico metálico visto em perspectiva lateral real (elipse vertical),
 *   totalmente congruente com o ângulo tiltY = -0.14 do globo e da base.
 */
function desenharCuboEixo3D(lado) {
  const R = globoSorteio.raio;
  const xCentroMancal = lado * (R + 28);
  const meiaLargMancal = 7.5;

  // 1. Eixo metálico ligando o polo da gaiola ao interior do mancal
  const pPolo = projetarPonto3DEstrutura(lado * R, 0, 0);
  const pEntradaMancal = projetarPonto3DEstrutura(
    xCentroMancal - lado * (meiaLargMancal - 2),
    0,
    0
  );
  desenharSegmentoMetal3D(pPolo, pEntradaMancal, 6.2 * pEntradaMancal.escala);

  // 2. Cilindro compacto do rolamento no eixo X
  desenharCilindroEixoX3D(
    xCentroMancal - meiaLargMancal,
    xCentroMancal + meiaLargMancal,
    13,
    {
      mostrarTampaEsq: true,
      mostrarTampaDir: true,
      comFuroEixo: lado === 1,
    }
  );
}

/** Desenha um segmento metálico 3D cilíndrico entre dois pontos já projetados */
function desenharSegmentoMetal3D(a, b, espessura, capInicio = 'round') {
  ctxSorteio.save();
  ctxSorteio.lineCap = capInicio;

  ctxSorteio.beginPath();
  ctxSorteio.moveTo(a.x, a.y);
  ctxSorteio.lineTo(b.x, b.y);
  ctxSorteio.strokeStyle = '#5a2b03';
  ctxSorteio.lineWidth = espessura + 3;
  ctxSorteio.stroke();

  const grad = ctxSorteio.createLinearGradient(a.x, a.y, b.x, b.y);
  grad.addColorStop(0, '#f4bc38');
  grad.addColorStop(1, '#c2740a');
  ctxSorteio.strokeStyle = grad;
  ctxSorteio.lineWidth = espessura;
  ctxSorteio.stroke();

  ctxSorteio.beginPath();
  ctxSorteio.moveTo(a.x, a.y - 1.3);
  ctxSorteio.lineTo(b.x, b.y - 1.3);
  ctxSorteio.strokeStyle = 'rgba(255, 248, 215, 0.65)';
  ctxSorteio.lineWidth = Math.max(1.6, espessura * 0.25);
  ctxSorteio.stroke();

  ctxSorteio.restore();
}

/**
 * Desenha a manivela inteira em 3D saindo de DENTRO da bucha central na face
 * externa (+X) do mancal direito, sem sobrepor a lateral do rolamento:
 * - Usa lineCap 'butt' no eixo de saída p0->p1 para não vazar para cima do cilindro!
 * - Cotovelo esférico metálico em p1 mantém a junção sólida em qualquer ângulo de giro.
 */
function desenharManivela3D() {
  const R = globoSorteio.raio;
  const xFaceBucha = R + 35.5; // Centro exato da bucha na face externa do rolamento (R + 28 + 7.5)
  const ang = globoSorteio.angulo;

  const xBraco = xFaceBucha + 15;
  const xInicioPegador = xBraco + 5;
  const xFimPegador = xInicioPegador + 44;
  const raioBraco = -52;

  const p0 = projetarPontoGloboSorteio(xFaceBucha, 0, 0, ang);
  const p1 = projetarPontoGloboSorteio(xBraco, 0, 0, ang);
  const p2 = projetarPontoGloboSorteio(xBraco, raioBraco, 0, ang);
  const p3 = projetarPontoGloboSorteio(xInicioPegador, raioBraco, 0, ang);

  const espMetal = 6.2 * p1.escala;

  const desenharCotoveloP1 = () => {
    const r = (espMetal + 2.2) * 0.55;
    const grad = ctxSorteio.createRadialGradient(p1.x - r * 0.3, p1.y - r * 0.3, r * 0.1, p1.x, p1.y, r);
    grad.addColorStop(0, '#fff5c0');
    grad.addColorStop(0.55, '#e09618');
    grad.addColorStop(1, '#5a2b03');
    ctxSorteio.beginPath();
    ctxSorteio.arc(p1.x, p1.y, r, 0, Math.PI * 2);
    ctxSorteio.fillStyle = grad;
    ctxSorteio.fill();
  };

  // Ordem de profundidade real entre o eixo (p0->p1) e o braço radial (p1->p2)
  const bracoNaFrente = p2.z >= p1.z;

  if (!bracoNaFrente) {
    desenharSegmentoMetal3D(p1, p2, espMetal, 'round');
    desenharSegmentoMetal3D(p2, p3, espMetal * 0.9, 'round');
    desenharSegmentoMetal3D(p0, p1, espMetal, 'butt');
    desenharCotoveloP1();
  } else {
    desenharSegmentoMetal3D(p0, p1, espMetal, 'butt');
    desenharCotoveloP1();
    desenharSegmentoMetal3D(p1, p2, espMetal, 'round');
    desenharSegmentoMetal3D(p2, p3, espMetal * 0.9, 'round');
  }

  // Pegador cilíndrico vermelho projetado em 3D real (mesma técnica dos rolamentos!)
  const rPegador = 10.5;
  const passos = 28;
  const anelEsq = [];
  const anelDir = [];

  for (let i = 0; i < passos; i++) {
    const a = (i / passos) * Math.PI * 2;
    const dy = Math.cos(a) * rPegador;
    const dz = Math.sin(a) * rPegador;
    anelEsq.push(projetarPontoGloboSorteio(xInicioPegador, raioBraco + dy, dz, ang));
    anelDir.push(projetarPontoGloboSorteio(xFimPegador, raioBraco + dy, dz, ang));
  }

  let topoEsq = anelEsq[0];
  let fundoEsq = anelEsq[0];
  let topoDir = anelDir[0];
  let fundoDir = anelDir[0];

  for (let i = 1; i < passos; i++) {
    if (anelEsq[i].y < topoEsq.y) topoEsq = anelEsq[i];
    if (anelEsq[i].y > fundoEsq.y) fundoEsq = anelEsq[i];
    if (anelDir[i].y < topoDir.y) topoDir = anelDir[i];
    if (anelDir[i].y > fundoDir.y) fundoDir = anelDir[i];
  }

  const maisPerto = p2.z >= p0.z;
  ctxSorteio.save();

  // 1. Tampa interna traseira (-X) para arredondar o início do pegador
  ctxSorteio.beginPath();
  ctxSorteio.moveTo(anelEsq[0].x, anelEsq[0].y);
  for (let i = 1; i < passos; i++) ctxSorteio.lineTo(anelEsq[i].x, anelEsq[i].y);
  ctxSorteio.closePath();
  ctxSorteio.fillStyle = '#6e0808';
  ctxSorteio.fill();
  ctxSorteio.strokeStyle = '#4a0606';
  ctxSorteio.lineWidth = 1.4;
  ctxSorteio.stroke();

  // 2. Corpo cilíndrico vermelho com gradiente vertical de volume
  const yMin = Math.min(topoEsq.y, topoDir.y);
  const yMax = Math.max(fundoEsq.y, fundoDir.y);
  const gradVerm = ctxSorteio.createLinearGradient(0, yMin, 0, yMax);
  gradVerm.addColorStop(0, '#6e0808');
  gradVerm.addColorStop(0.22, maisPerto ? '#ff7070' : '#e05050');
  gradVerm.addColorStop(0.48, maisPerto ? '#d91616' : '#b51212');
  gradVerm.addColorStop(0.82, '#7d0a0a');
  gradVerm.addColorStop(1, '#470505');

  ctxSorteio.beginPath();
  ctxSorteio.moveTo(topoEsq.x, topoEsq.y);
  ctxSorteio.lineTo(topoDir.x, topoDir.y);
  ctxSorteio.lineTo(fundoDir.x, fundoDir.y);
  ctxSorteio.lineTo(fundoEsq.x, fundoEsq.y);
  ctxSorteio.closePath();
  ctxSorteio.fillStyle = gradVerm;
  ctxSorteio.fill();

  ctxSorteio.strokeStyle = '#4a0606';
  ctxSorteio.lineWidth = 1.4;
  ctxSorteio.beginPath();
  ctxSorteio.moveTo(topoEsq.x, topoEsq.y);
  ctxSorteio.lineTo(topoDir.x, topoDir.y);
  ctxSorteio.moveTo(fundoEsq.x, fundoEsq.y);
  ctxSorteio.lineTo(fundoDir.x, fundoDir.y);
  ctxSorteio.stroke();

  // 3. Tampa externa (+X) em elipse vertical coerente com a perspectiva da máquina
  ctxSorteio.beginPath();
  ctxSorteio.moveTo(anelDir[0].x, anelDir[0].y);
  for (let i = 1; i < passos; i++) ctxSorteio.lineTo(anelDir[i].x, anelDir[i].y);
  ctxSorteio.closePath();

  const gradTampa = ctxSorteio.createLinearGradient(0, topoDir.y, 0, fundoDir.y);
  gradTampa.addColorStop(0, '#ff6b6b');
  gradTampa.addColorStop(0.5, '#b81111');
  gradTampa.addColorStop(1, '#520606');
  ctxSorteio.fillStyle = gradTampa;
  ctxSorteio.fill();
  ctxSorteio.strokeStyle = '#4a0606';
  ctxSorteio.lineWidth = 1.4;
  ctxSorteio.stroke();

  // Porca dourada central também projetada em elipse lateral 3D
  const rPorca = rPegador * 0.34;
  ctxSorteio.beginPath();
  for (let i = 0; i <= passos; i++) {
    const a = (i / passos) * Math.PI * 2;
    const pp = projetarPontoGloboSorteio(
      xFimPegador,
      raioBraco + Math.cos(a) * rPorca,
      Math.sin(a) * rPorca,
      ang
    );
    if (i === 0) ctxSorteio.moveTo(pp.x, pp.y);
    else ctxSorteio.lineTo(pp.x, pp.y);
  }
  ctxSorteio.closePath();
  ctxSorteio.fillStyle = '#f5c538';
  ctxSorteio.fill();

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

  // Aro externo da gaiola na camada frontal (no raio exato da silhueta em perspectiva)
  if (somenteFrente) {
    const raioSilhueta = (R * CAM_3D) / Math.sqrt(CAM_3D * CAM_3D - R * R);
    ctxSorteio.beginPath();
    ctxSorteio.arc(globoSorteio.cx, globoSorteio.cy, raioSilhueta, 0, Math.PI * 2);
    ctxSorteio.strokeStyle = '#fde068';
    ctxSorteio.lineWidth = 3.8;
    ctxSorteio.stroke();
  }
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

  // Camadas em ordem real de profundidade 3D (com tiltY = -0.14, esquerda é mais distante e direita é mais próxima):
  // 1. Base 3D chanfrada com sombra
  desenharBase3D();

  // 2. Braço esquerdo, colar do encaixe na base e mancal esquerdo (mais distantes em Z)
  desenharTuboCurvo3D(amostrarCurvaSuporte3D(-1), 10);
  desenharColarEncaixeBase(-1);
  desenharCuboEixo3D(-1);

  // 3. Fundo sutil interno da esfera + hastes traseiras
  const raioSilhueta = (globoSorteio.raio * CAM_3D) / Math.sqrt(CAM_3D * CAM_3D - globoSorteio.raio * globoSorteio.raio);
  ctxSorteio.beginPath();
  ctxSorteio.arc(globoSorteio.cx, globoSorteio.cy, raioSilhueta - 2, 0, Math.PI * 2);
  ctxSorteio.fillStyle = 'rgba(13, 18, 26, 0.45)';
  ctxSorteio.fill();
  desenharHastesGloboSorteio(false);

  // 4. Bolinhas agitando dentro do globo
  desenharBolinhasSorteio();

  // 5. Hastes frontais do globo (passam por cima das bolinhas)
  desenharHastesGloboSorteio(true);

  // 6. Braço direito, colar do encaixe na base, mancal direito e manivela
  desenharTuboCurvo3D(amostrarCurvaSuporte3D(1), 10.5);
  desenharColarEncaixeBase(1);
  desenharCuboEixo3D(1);
  desenharManivela3D();
}

// --- Controle da Tela 3 (Sorteado da Vez -> Sorteados) ---

function prepararNovoSorteio(recolherPlantasAnimado = false) {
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
  resetarPalcoOnca(recolherPlantasAnimado);
  renderizarHistoricoSorteados();
  atualizarControlesSorteio();
}

function atualizarControlesSorteio() {
  const restantes = estado.disponiveis.length;
  const textoOnca =
    restantes === 1 ? '1 Restante' : `${restantes} Restantes`;
  if (elOncaContadorGalho) {
    elOncaContadorGalho.textContent = textoOnca;
  }

  if (estado.temaAtual === 'onca') {
    elIndicadorRestantes.textContent = textoOnca;
  } else {
    elIndicadorRestantes.textContent =
      restantes === 1 ? '1 bolinha no globo' : `${restantes} bolinhas no globo`;
  }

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

  // Caso o usuário tenha configurado 0 segundos, sorteia imediatamente sem girar
  if (CONFIG.DURACAO_GIRO_MS <= 0) {
    elBarraGiro.style.width = '100%';
    finalizarGiroERevelar();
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
// 7.5. SORTEIO DO TEMA "AMIGO DA ONÇA" (5x onca.mp4 + 1x Untitled SEM PULO)
// ----------------------------------------------------------------------------
// Trata a união de 5 repetições de onca.mp4 + 1 reprodução do Untitled como
// um ÚNICO vídeo contínuo, usando 2 elementos <video> sobrepostos no mesmo
// quadro para troca instantânea sem piscar nem distorcer:
// - Descida vertical com curva exponencial acentuada (Math.pow(p, 3.0)): bem
//   mais lenta no topo (longe) e acelerando ao se aproximar da base.
// - Taxa de reprodução constante sincronizada à duração total combinada.
// ============================================================================
const LOOPS_VIDEO_CURTO = 5;

const oncaAnim = {
  ativo: false,
  acelerando: false,
  progresso: 0,           // 0.0 (topo fora da tela) até 1.0 (sumiu atrás do nome)
  velocidadePorMs: 0,     // Avanço de progresso por milissegundo
  ultimoFrame: 0,
  faseVideo: 'curto',     // 'curto' (5 repetições de onca.mp4) | 'longo' (Untitled)
  loopsConcluidos: 0,     // Quantas vezes o vídeo curto já rodou (0..5)
};

function formatarTimerOnca(segundosRestantes) {
  const s = Math.max(0, Math.ceil(segundosRestantes));
  const mins = Math.floor(s / 60);
  const segs = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(segs).padStart(2, '0')}`;
}

function obterDuracaoCurto() {
  const d = elVideoOncaCurto.duration;
  return Number.isFinite(d) && d > 0 ? d : 1.6;
}

function obterDuracaoLongo() {
  const d = elVideoOncaLongo.duration;
  return Number.isFinite(d) && d > 0 ? d : 37;
}

/** Duração natural total combinada: 5x vídeo curto + 1x vídeo longo */
function obterDuracaoCombinadaVideoOnca() {
  return LOOPS_VIDEO_CURTO * obterDuracaoCurto() + obterDuracaoLongo();
}

/** Calcula quanto tempo natural ainda resta no vídeo combinado (curto + longo) */
function obterTempoRestanteCombinado() {
  const dCurto = obterDuracaoCurto();
  const dLongo = obterDuracaoLongo();

  if (oncaAnim.faseVideo === 'curto') {
    const restanteLoopAtual = Math.max(0, dCurto - elVideoOncaCurto.currentTime);
    const loopsRestantesDepois = Math.max(0, LOOPS_VIDEO_CURTO - 1 - oncaAnim.loopsConcluidos);
    return restanteLoopAtual + loopsRestantesDepois * dCurto + dLongo;
  }
  return Math.max(0.1, dLongo - elVideoOncaLongo.currentTime);
}

/** Define a mesma playbackRate nos dois vídeos para manter continuidade perfeita */
function ajustarVelocidadeVideoOnca(tempoAlvoSeg, tempoRestanteCombinadoSeg = null) {
  const duracaoRef =
    tempoRestanteCombinadoSeg !== null
      ? tempoRestanteCombinadoSeg
      : obterDuracaoCombinadaVideoOnca();
  const taxaIdeal = duracaoRef / Math.max(0.25, tempoAlvoSeg);
  const taxaSegura = Math.min(16, Math.max(0.1, taxaIdeal));

  elVideoOncaCurto.playbackRate = taxaSegura;
  elVideoOncaLongo.playbackRate = taxaSegura;
}

/** Alterna instantaneamente do 5º loop de onca.mp4 para o vídeo Untitled sem piscar */
function trocarParaVideoLongo() {
  if (!oncaAnim.ativo || oncaAnim.faseVideo === 'longo') return;

  oncaAnim.faseVideo = 'longo';
  elVideoOncaLongo.currentTime = 0;
  elVideoOncaLongo.play().catch(() => {});

  // Ativa o vídeo longo por cima antes de pausar o curto (zero quadro vazio!)
  elVideoOncaLongo.classList.add('ativo');
  elVideoOncaCurto.classList.remove('ativo');
  elVideoOncaCurto.pause();
}

/**
 * Posiciona e escala a onça em perspectiva exponencial com entrada imediata:
 * - O termo linear suave (0.14 * p) garante que já na 1ª repetição do vídeo curto
 *   a onça apareça visivelmente entrando pelo topo (sem ficar vários segundos oculta).
 * - O termo exponencial (0.86 * p^2.6) mantém a descida bem lenta no topo e acelera
 *   progressivamente conforme ela se aproxima até sumir atrás da área do nome.
 */
function aplicarPosicaoOnca(p) {
  const t = Math.min(1, Math.max(0, p));
  const curva = 0.14 * t + 0.86 * Math.pow(t, 2.6);

  const escalaMin = 0.14;
  const escalaMax = 1.94;
  const escala = escalaMin + curva * (escalaMax - escalaMin);

  const alturaTela = window.innerHeight || 900;
  const alturaVideo = elOncaViajante.offsetHeight || 450;
  const alturaAreaNome = elOncaNomeBar.offsetHeight || 150;

  // Compensa a margem creme inferior do próprio vídeo para as patas surgirem já no 1º loop
  const yInicio = -(escalaMin * alturaVideo * 0.45);
  // Em p = 1: topo do vídeo cruza exatamente para trás do topo da área preta do nome
  const yFim = alturaTela - alturaAreaNome * 0.85;

  const yAtual = yInicio + curva * (yFim - yInicio);

  elOncaViajante.style.top = `${yAtual.toFixed(2)}px`;
  elOncaViajante.style.transform = `translateX(-50%) scale(${escala.toFixed(4)})`;
}

// ============================================================================
// 7.6. CENÁRIO INFERIOR DE PLANTAS (ENTRADA NO 1º SORTEIO + REVERSO NO RESET)
// ----------------------------------------------------------------------------
// - 1º sorteio: roda plantas-cenario.mp4 até o fim e troca para plantas-cenario.png
// - Permanece fixo na tela até o fim dos sorteios
// - Ao clicar em "Reiniciar Sorteio": troca de volta para o vídeo e reproduz
//   de trás para frente via requestAnimationFrame, recolhendo o cenário!
// ============================================================================
const cenarioPlantas = {
  estado: 'oculto', // 'oculto' | 'entrando' | 'fixo' | 'recolhendo'
  ultimoFrameReverso: 0,
  timerOcultarVideo: null,
};

function limparTimerPlantas() {
  if (cenarioPlantas.timerOcultarVideo) {
    clearTimeout(cenarioPlantas.timerOcultarVideo);
    cenarioPlantas.timerOcultarVideo = null;
  }
}

function ocultarPlantasImediatamente() {
  limparTimerPlantas();
  cenarioPlantas.estado = 'oculto';
  elVideoPlantas.pause();
  elVideoPlantas.currentTime = 0;
  elVideoPlantas.classList.remove('ativo');
  elImgPlantas.classList.remove('ativo');
  elOncaCenarioPlantas.classList.remove('visivel');
  elOncaCenarioPlantas.setAttribute('aria-hidden', 'true');
}

function iniciarEntradaPlantas() {
  if (cenarioPlantas.estado === 'fixo' || cenarioPlantas.estado === 'entrando') return;

  limparTimerPlantas();
  cenarioPlantas.estado = 'entrando';
  elOncaCenarioPlantas.classList.add('visivel');
  elOncaCenarioPlantas.setAttribute('aria-hidden', 'false');

  elImgPlantas.classList.remove('ativo');
  elVideoPlantas.classList.add('ativo');
  elVideoPlantas.currentTime = 0;
  elVideoPlantas.play().catch(() => {
    fixarImagemPlantas();
  });
}

/**
 * Transição sem "vazio" nem piscada:
 * 1. Mantém o último frame do vídeo 100% opaco (por baixo, z-index 1).
 * 2. Faz a imagem surgir suavemente por cima (z-index 2, opacity 0 -> 1 em 1s).
 * 3. Só depois que a imagem está 100% visível, oculta o vídeo de baixo!
 */
function fixarImagemPlantas() {
  if (cenarioPlantas.estado !== 'entrando') return;

  limparTimerPlantas();
  cenarioPlantas.estado = 'fixo';
  elVideoPlantas.pause();

  // Imagem entra por cima enquanto o vídeo segue 100% opaco por baixo
  elImgPlantas.classList.add('ativo');

  cenarioPlantas.timerOcultarVideo = setTimeout(() => {
    cenarioPlantas.timerOcultarVideo = null;
    if (cenarioPlantas.estado === 'fixo') {
      elVideoPlantas.classList.remove('ativo');
    }
  }, 1050);
}

function recolherCenarioPlantas() {
  if (cenarioPlantas.estado === 'oculto' || cenarioPlantas.estado === 'recolhendo') return;

  limparTimerPlantas();
  const duracao =
    Number.isFinite(elVideoPlantas.duration) && elVideoPlantas.duration > 0
      ? elVideoPlantas.duration
      : 3;

  const estavaFixo = cenarioPlantas.estado === 'fixo';
  cenarioPlantas.estado = 'recolhendo';
  cenarioPlantas.ultimoFrameReverso = performance.now();

  elVideoPlantas.pause();
  if (estavaFixo) {
    elVideoPlantas.currentTime = Math.max(0, duracao - 0.03);
  }

  // Reexibe o vídeo 100% sólido por baixo antes de a imagem sair de cima (zero piscada!)
  elOncaCenarioPlantas.classList.add('visivel');
  elVideoPlantas.classList.add('ativo');
  elImgPlantas.classList.remove('ativo');
}

/** Avança o vídeo de plantas de trás para frente suavemente (compatível com todos os navegadores) */
function atualizarReversoPlantas(agora) {
  if (cenarioPlantas.estado !== 'recolhendo') return;

  const dtSeg = Math.min((agora - cenarioPlantas.ultimoFrameReverso) / 1000, 0.08);
  cenarioPlantas.ultimoFrameReverso = agora;

  const proximoTempo = elVideoPlantas.currentTime - dtSeg;
  if (proximoTempo <= 0.03) {
    ocultarPlantasImediatamente();
  } else {
    elVideoPlantas.currentTime = proximoTempo;
  }
}

elVideoPlantas.addEventListener('ended', fixarImagemPlantas);

// ============================================================================
// 7.7. VARREDURA DA PATA DE ONÇA EM ARCO CONTÍNUO DE MEIA-LUA (1500ms)
// ----------------------------------------------------------------------------
// Animada por curva paramétrica única em requestAnimationFrame (sem paradas
// intermediárias de keyframes!), garantindo velocidade fluida e contínua:
// - xVw: 18vw -> 50vw -> 82vw (movimento único e suave)
// - yVh: arco contínuo em seno (sai fora da tela -> 30vh no centro -> sai fora)
// - rotDeg: -22deg -> 0deg -> +22deg
// - scale: 1.10 (entrando) -> 1.00 (arrasto central) -> 1.10 (levantando)
// - clip-path do nome acompanha em tempo real a posição X exata da pata!
// ============================================================================
const pataSwipe = {
  ativo: false,
  inicioMs: 0,
  duracaoMs: 1500,
  limpouCallback: false,
  onClear: null,
  onComplete: null,
};

function cancelarPawSwipe() {
  pataSwipe.ativo = false;
  pataSwipe.limpouCallback = false;
  pataSwipe.onClear = null;
  pataSwipe.onComplete = null;
  elPataOncaMovimento.classList.remove('varrendo');
  elPataOncaMovimento.style.transform =
    'translate3d(calc(18vw - 50%), 32vh, 0) rotate(-22deg) scale(1.1)';
  elOncaNomeBar.style.clipPath = '';
}

function atualizarPawSwipe(agora) {
  if (!pataSwipe.ativo) return;

  const decorrido = agora - pataSwipe.inicioMs;
  const t = Math.min(1, Math.max(0, decorrido / pataSwipe.duracaoMs));

  // Curva senoidal única de velocidade contínua (acelera suavemente, flui sem pausas e desacelera ao sair)
  const u = 0.5 - 0.5 * Math.cos(Math.PI * t);

  // Trajetória contínua em meia-lua:
  const xVw = 18 + u * 64;                                      // 18vw -> 50vw -> 82vw
  const arco = Math.pow(Math.sin(Math.PI * u), 0.72);           // 0 -> 1 -> 0 (arco amplo e fluido)
  const yVh = 32 * (1 - arco) + 1 * arco;                       // 32vh (fora) -> 1vh (garras ~30vh) -> 32vh (fora)
  const rotDeg = -22 + u * 44;                                  // -22deg -> 0deg -> +22deg
  const escala = 1.0 + 0.1 * Math.pow(Math.abs(2 * u - 1), 3);  // 1.10 -> 1.00 contínuo -> 1.10

  elPataOncaMovimento.style.transform =
    `translate3d(calc(${xVw.toFixed(3)}vw - 50%), ${yVh.toFixed(3)}vh, 0) ` +
    `rotate(${rotDeg.toFixed(2)}deg) scale(${escala.toFixed(4)})`;

  // Apaga o texto progressivamente acompanhando exatamente o centro X da pata
  const rectNome = elOncaNomeBar.getBoundingClientRect();
  if (rectNome.width > 0) {
    const pataXpx = (xVw / 100) * window.innerWidth;
    const pctApagado = Math.min(100, Math.max(0, ((pataXpx - rectNome.left) / rectNome.width) * 100));
    elOncaNomeBar.style.clipPath = `inset(0 0 0 ${pctApagado.toFixed(1)}%)`;
  }

  // Exatamente aos 600ms dispara o callback para limpar/ocultar o texto anterior
  if (!pataSwipe.limpouCallback && decorrido >= 600) {
    pataSwipe.limpouCallback = true;
    if (typeof pataSwipe.onClear === 'function') {
      pataSwipe.onClear();
    }
  }

  // Ao finalizar os 1500ms reseta o estado e dispara o próximo sorteio
  if (t >= 1) {
    const cbFinal = pataSwipe.onComplete;
    cancelarPawSwipe();
    if (typeof cbFinal === 'function') {
      cbFinal();
    }
  }
}

/**
 * Dispara a animação fluida da pata em meia-lua (1.5s) para limpar o nome anterior.
 * @param {Function} [onClearCallback] - Executado aos 600ms.
 * @param {Function} [onCompleteCallback] - Executado ao término dos 1500ms.
 */
function triggerPawSwipe(onClearCallback, onCompleteCallback) {
  cancelarPawSwipe();
  pataSwipe.ativo = true;
  pataSwipe.inicioMs = performance.now();
  pataSwipe.limpouCallback = false;
  pataSwipe.onClear = onClearCallback || null;
  pataSwipe.onComplete = onCompleteCallback || null;

  elPataOncaMovimento.classList.add('varrendo');
  atualizarPawSwipe(pataSwipe.inicioMs);
}

// Exposta no escopo global para testes manuais no console se desejar estudar
window.triggerPawSwipe = triggerPawSwipe;

// ============================================================================
// 7.8. ANIMAÇÃO ALTERNATIVA: MORDIDA DA ONÇA (1500ms = 550ms + 950ms)
// ----------------------------------------------------------------------------
// - 0ms -> 550ms: sobe pelo centro inferior desacelerando (ease-out cúbico)
//   até revelar exatamente 85% da imagem cobrindo o nome e a legenda.
// - 550ms -> 1500ms (950ms): recua acelerando (ease-in) até sumir pela base,
//   arrastando a legenda e o nome juntos para baixo na mesma velocidade exata!
// ============================================================================
const mordidaSwipe = {
  ativo: false,
  inicioMs: 0,
  duracaoSubidaMs: 550,
  duracaoRecuoMs: 950,
  duracaoTotalMs: 1500,
  onClear: null,
  onComplete: null,
};

let proximaAnimacaoLimpeza = 'mordida'; // Alterna entre 'mordida' e 'pata' a cada sorteio

function cancelarMordidaSwipe() {
  mordidaSwipe.ativo = false;
  mordidaSwipe.onClear = null;
  mordidaSwipe.onComplete = null;
  elMordidaOncaMovimento.classList.remove('mordendo');
  elMordidaOncaMovimento.style.transform = 'translate3d(-50%, 100%, 0)';
  elOncaNomeBar.classList.remove('sendo-arrastado');
  elOncaNomeBar.style.transform = '';
}

function atualizarMordidaSwipe(agora) {
  if (!mordidaSwipe.ativo) return;

  const decorrido = agora - mordidaSwipe.inicioMs;

  if (decorrido <= mordidaSwipe.duracaoSubidaMs) {
    // Fase 1 (0ms -> 550ms): sobe desacelerando até 78% visível (translateY: 100% -> 22%)
    const t1 = Math.min(1, Math.max(0, decorrido / mordidaSwipe.duracaoSubidaMs));
    const easeOut = 1 - Math.pow(1 - t1, 3);
    const yPct = 100 - easeOut * 78;
    elMordidaOncaMovimento.style.transform = `translate3d(-50%, ${yPct.toFixed(3)}%, 0)`;
    return;
  }

  // Fase 2 (550ms -> 1500ms = 950ms): recua acelerando (22% -> 100%) arrastando o nome junto!
  const t2 = Math.min(1, Math.max(0, (decorrido - mordidaSwipe.duracaoSubidaMs) / mordidaSwipe.duracaoRecuoMs));
  const easeIn = Math.pow(t2, 2.4);
  const yPct = 22 + easeIn * 78;

  elMordidaOncaMovimento.style.transform = `translate3d(-50%, ${yPct.toFixed(3)}%, 0)`;

  // Arrasta a legenda e o nome exatamente na mesma velocidade em pixels da cabeça recuando
  const alturaCabeca = elMordidaOncaMovimento.offsetHeight || 450;
  const deslocamentoPx = ((yPct - 22) / 100) * alturaCabeca;
  elOncaNomeBar.classList.add('sendo-arrastado');
  elOncaNomeBar.style.transform = `translate(-50%, ${deslocamentoPx.toFixed(2)}px)`;

  if (decorrido >= mordidaSwipe.duracaoTotalMs) {
    const cbLimpar = mordidaSwipe.onClear;
    const cbFinal = mordidaSwipe.onComplete;
    cancelarMordidaSwipe();
    if (typeof cbLimpar === 'function') cbLimpar();
    if (typeof cbFinal === 'function') cbFinal();
  }
}

/**
 * Dispara a animação da mordida da onça (1.5s total: 550ms subida + 950ms recuo).
 * @param {Function} [onClearCallback] - Limpa o texto ao fim do arrasto.
 * @param {Function} [onCompleteCallback] - Inicia o próximo sorteio ao término de 1500ms.
 */
function triggerBiteSwipe(onClearCallback, onCompleteCallback) {
  cancelarPawSwipe();
  cancelarMordidaSwipe();

  mordidaSwipe.ativo = true;
  mordidaSwipe.inicioMs = performance.now();
  mordidaSwipe.onClear = onClearCallback || null;
  mordidaSwipe.onComplete = onCompleteCallback || null;

  elMordidaOncaMovimento.classList.add('mordendo');
  atualizarMordidaSwipe(mordidaSwipe.inicioMs);
}

window.triggerBiteSwipe = triggerBiteSwipe;

// ============================================================================
// 7.9. SALTO DA ONÇA AO ZERAR + LISTA MINIMALISTA ROLÁVEL À ESQUERDA
// ----------------------------------------------------------------------------
// - Quando o cronômetro da onça zera: roda Video Project 4.mp4 atrás de todos
//   os elementos (z-index 1) e só depois exibe o botão SORTEAR.
// - Lista à esquerda (meio da tela, sem barra de rolagem nem balões):
//   exibe os 4 últimos nomes (3 maiores + 4º menor), e ao rolar até o fim
//   exibe apenas os 3 últimos todos maiores.
// ============================================================================
let oncaSaltoAtivo = false;
let timerFimSalto = null;
let oncaScrollOffset = 0;
let ultimoScrollOncaMs = 0;

function ajustarVelocidadeSaltoOnca() {
  const d = elVideoOncaSalto.duration;
  const duracaoNatural = Number.isFinite(d) && d > 0 ? d : 3;
  // Acelera proporcionalmente para o salto durar exatamente 1,5 segundo
  elVideoOncaSalto.playbackRate = Math.min(16, Math.max(0.1, duracaoNatural / 1.5));
}

function encerrarSaltoOnca(reexibirBotao = false) {
  if (timerFimSalto) {
    clearTimeout(timerFimSalto);
    timerFimSalto = null;
  }
  oncaSaltoAtivo = false;
  elVideoOncaSalto.pause();
  elVideoOncaSalto.currentTime = 0;
  elVideoOncaSalto.playbackRate = 1;
  elOncaSaltoWrap.classList.remove('visivel');
  elOncaSaltoWrap.setAttribute('aria-hidden', 'true');

  if (reexibirBotao) {
    estado.oncaAnimando = false;
    elOncaAcoesCentro.classList.remove('oculto');
    atualizarControlesOnca();
  }
}

function iniciarSaltoOnca() {
  if (timerFimSalto) {
    clearTimeout(timerFimSalto);
    timerFimSalto = null;
  }
  oncaSaltoAtivo = true;
  estado.oncaAnimando = true;

  elOncaSaltoWrap.classList.add('visivel');
  elOncaSaltoWrap.setAttribute('aria-hidden', 'false');
  elVideoOncaSalto.currentTime = 0;
  ajustarVelocidadeSaltoOnca();
  elVideoOncaSalto.play().catch(() => {
    encerrarSaltoOnca(true);
  });

  // Garante término exato em ~1,5s mesmo que haja pequena variação de decodificação
  timerFimSalto = setTimeout(() => {
    if (oncaSaltoAtivo) {
      encerrarSaltoOnca(true);
    }
  }, 1550);
}

elVideoOncaSalto.addEventListener('loadedmetadata', () => {
  if (oncaSaltoAtivo) {
    ajustarVelocidadeSaltoOnca();
  }
});

elVideoOncaSalto.addEventListener('ended', () => {
  if (oncaSaltoAtivo) {
    encerrarSaltoOnca(true);
  }
});

/**
 * Atualiza suavemente a posição do trilho deslizante (.onca-hist-track) e os
 * tamanhos dos 4 nomes visíveis SEM recriar o DOM (rolagem fluida!):
 * - Se total <= 3: todos grandes.
 * - Se total >= 4 e estamos no FIM da lista (offset === maxOffset && maxOffset > 0):
 *   o nome mais ACIMA dos 4 fica menor (indicando continuação acima) e os 3 de baixo maiores.
 * - Caso contrário: os 3 mais acima ficam maiores e o 4º (embaixo) fica menor.
 */
function atualizarJanelaHistoricoOnca() {
  const track = elOncaHistoricoLista.querySelector('.onca-hist-track');
  if (!track) return;

  const itens = track.children;
  const total = itens.length;
  if (total === 0) return;

  const maxOffset = Math.max(0, total - 4);
  oncaScrollOffset = Math.min(maxOffset, Math.max(0, oncaScrollOffset));
  track.style.setProperty('--scroll-offset', String(oncaScrollOffset));

  const noFimDaLista = maxOffset > 0 && oncaScrollOffset === maxOffset;

  for (let i = 0; i < total; i++) {
    const el = itens[i];
    el.classList.remove('onca-hist-maior', 'onca-hist-menor', 'onca-hist-oculto');

    if (i < oncaScrollOffset || i >= oncaScrollOffset + 4) {
      el.classList.add('onca-hist-oculto');
    } else if (total <= 3) {
      el.classList.add('onca-hist-maior');
    } else if (noFimDaLista) {
      // No fim da lista: o mais acima dos 4 fica menor (indica que há mais acima) e os 3 de baixo maiores!
      el.classList.add(i === oncaScrollOffset ? 'onca-hist-menor' : 'onca-hist-maior');
    } else {
      // Topo ou meio da lista: os 3 mais acima maiores e o 4º (embaixo) menor!
      el.classList.add(i === oncaScrollOffset + 3 ? 'onca-hist-menor' : 'onca-hist-maior');
    }
  }
}

/** Constrói o trilho com todos os sorteados para permitir rolagem fluida e animação de entrada */
function renderizarHistoricoOnca(animarNovo = false) {
  elOncaHistoricoLista.innerHTML = '';

  const listaInvertida = [...estado.historicoSorteados].reverse();
  const total = listaInvertida.length;
  if (total === 0) return;

  if (animarNovo) {
    oncaScrollOffset = 0;
  }

  const track = document.createElement('div');
  track.className = 'onca-hist-track';

  listaInvertida.forEach((registro, idx) => {
    const div = document.createElement('div');
    div.className = 'onca-hist-item';

    // Animação delicada: novo nome surge em 1s acima e anteriores se deslocam para baixo
    if (animarNovo) {
      if (idx === 0) {
        div.classList.add('novo-surgindo');
      } else if (idx <= 3) {
        div.classList.add('deslocando-baixo');
      }
    }

    div.textContent = registro.nome;
    div.title = `${registro.ordem}º sorteado: ${registro.nome}`;
    track.appendChild(div);
  });

  elOncaHistoricoLista.appendChild(track);
  atualizarJanelaHistoricoOnca();
}

// Rolagem suave com roda do mouse sobre os nomes (sem recriar o DOM -> transição fluida!)
elOncaHistoricoLista.addEventListener(
  'wheel',
  (evento) => {
    const total = estado.historicoSorteados.length;
    if (total <= 4) return;

    evento.preventDefault();
    const agora = performance.now();
    if (agora - ultimoScrollOncaMs < 115) return;
    ultimoScrollOncaMs = agora;

    const maxOffset = Math.max(0, total - 4);
    const proximo =
      evento.deltaY > 0
        ? Math.min(maxOffset, oncaScrollOffset + 1)
        : Math.max(0, oncaScrollOffset - 1);

    if (proximo !== oncaScrollOffset) {
      oncaScrollOffset = proximo;
      atualizarJanelaHistoricoOnca();
    }
  },
  { passive: false }
);

// Suporte a deslizar o dedo (touch) na lista à esquerda no celular
let toqueInicioY = null;
elOncaHistoricoLista.addEventListener('touchstart', (e) => {
  toqueInicioY = e.touches[0]?.clientY ?? null;
});
elOncaHistoricoLista.addEventListener('touchend', (e) => {
  if (toqueInicioY === null) return;
  const fimY = e.changedTouches[0]?.clientY ?? toqueInicioY;
  const diff = toqueInicioY - fimY;
  toqueInicioY = null;

  if (Math.abs(diff) < 20) return;
  const maxOffset = Math.max(0, estado.historicoSorteados.length - 4);
  const proximo =
    diff > 0
      ? Math.min(maxOffset, oncaScrollOffset + 1)
      : Math.max(0, oncaScrollOffset - 1);

  if (proximo !== oncaScrollOffset) {
    oncaScrollOffset = proximo;
    atualizarJanelaHistoricoOnca();
  }
});

function interromperAnimacaoOnca() {
  cancelarPawSwipe();
  cancelarMordidaSwipe();
  encerrarSaltoOnca(false);
  oncaAnim.ativo = false;
  oncaAnim.acelerando = false;
  oncaAnim.progresso = 0;
  oncaAnim.faseVideo = 'curto';
  oncaAnim.loopsConcluidos = 0;
  estado.oncaAnimando = false;

  elVideoOncaCurto.pause();
  elVideoOncaLongo.pause();
  elVideoOncaCurto.currentTime = 0;
  elVideoOncaLongo.currentTime = 0;
  elVideoOncaCurto.playbackRate = 1;
  elVideoOncaLongo.playbackRate = 1;

  elVideoOncaCurto.classList.add('ativo');
  elVideoOncaLongo.classList.remove('ativo');
  elOncaViajante.classList.remove('atravessando');
  aplicarPosicaoOnca(0);

  elOncaTimerGrupo.classList.remove('visivel');
  elOncaTimerGrupo.setAttribute('aria-hidden', 'true');
  elOncaTimerPill.classList.remove('acelerando', 'piscando-alerta', 'critico-vermelho');
  elBtnAcelerarOnca.disabled = false;

  elOncaAcoesCentro.classList.remove('oculto');
}

function resetarPalcoOnca(recolherPlantasAnimado = false) {
  interromperAnimacaoOnca();
  oncaScrollOffset = 0;
  elOncaHistoricoLista.innerHTML = '';
  elOncaNomeBar.classList.remove('visivel');
  elOncaNomeSorteado.textContent = '';
  elOncaOrdemSorteado.textContent = '';

  if (recolherPlantasAnimado) {
    recolherCenarioPlantas();
  } else {
    ocultarPlantasImediatamente();
  }
  atualizarControlesOnca();
}

function atualizarControlesOnca() {
  const restantes = estado.disponiveis.length;
  if (estado.oncaAnimando) {
    elBtnSortearOnca.disabled = true;
    return;
  }
  if (restantes === 0) {
    elBtnSortearOnca.disabled = true;
    elOncaStatusFim.textContent = 'Todos os participantes foram sorteados';
  } else {
    elBtnSortearOnca.disabled = false;
    elOncaStatusFim.textContent = '';
  }
}

/** Acelera o percurso restante da onça para terminar em até 1 segundo ("passa a correr") */
function acelerarCorridaOnca() {
  if (!oncaAnim.ativo || oncaAnim.acelerando) return;

  oncaAnim.acelerando = true;
  elBtnAcelerarOnca.disabled = true;
  elOncaTimerPill.classList.add('acelerando');

  const restante = Math.max(0.01, 1 - oncaAnim.progresso);
  const duracaoCorridaMs = Math.min(920, Math.max(280, restante * 950));
  oncaAnim.velocidadePorMs = restante / duracaoCorridaMs;

  // Acelera o vídeo combinado restante proporcionalmente para concluir em <= 1 segundo
  ajustarVelocidadeVideoOnca(duracaoCorridaMs / 1000, obterTempoRestanteCombinado());
}

/** Chamado a cada frame pelo loopPrincipal enquanto a onça está cruzando a tela */
function atualizarAnimacaoOnca(agora) {
  if (!oncaAnim.ativo) return;

  const dt = Math.min(agora - oncaAnim.ultimoFrame, 100);
  oncaAnim.ultimoFrame = agora;

  oncaAnim.progresso = Math.min(1, oncaAnim.progresso + dt * oncaAnim.velocidadePorMs);
  aplicarPosicaoOnca(oncaAnim.progresso);

  // Troca antecipada em 35ms no fim de cada loop do vídeo curto para evitar qualquer pausa
  if (oncaAnim.faseVideo === 'curto') {
    const dCurto = obterDuracaoCurto();
    if (dCurto > 0.2 && elVideoOncaCurto.currentTime >= dCurto - 0.035) {
      avancarLoopVideoCurto();
    }
  }

  // Atualiza o cronômetro com o tempo restante real e alertas visuais (<=10s pisca, <=5s vermelho)
  const restanteProgresso = Math.max(0, 1 - oncaAnim.progresso);
  const msRestantes = oncaAnim.velocidadePorMs > 0 ? restanteProgresso / oncaAnim.velocidadePorMs : 0;
  const segRestantes = Math.max(0, Math.ceil(msRestantes / 1000));
  elOncaTimerPill.textContent = formatarTimerOnca(msRestantes / 1000);
  elOncaTimerPill.classList.toggle('piscando-alerta', segRestantes <= 10);
  elOncaTimerPill.classList.toggle('critico-vermelho', segRestantes <= 5);

  if (oncaAnim.progresso >= 1) {
    // Encerra a descida e oculta o cronômetro, mantendo o botão SORTEAR oculto durante o salto!
    oncaAnim.ativo = false;
    oncaAnim.acelerando = false;
    oncaAnim.progresso = 0;

    elVideoOncaCurto.pause();
    elVideoOncaLongo.pause();
    elVideoOncaCurto.currentTime = 0;
    elVideoOncaLongo.currentTime = 0;
    elVideoOncaCurto.playbackRate = 1;
    elVideoOncaLongo.playbackRate = 1;
    elVideoOncaCurto.classList.add('ativo');
    elVideoOncaLongo.classList.remove('ativo');
    elOncaViajante.classList.remove('atravessando');
    aplicarPosicaoOnca(0);

    elOncaTimerGrupo.classList.remove('visivel');
    elOncaTimerGrupo.setAttribute('aria-hidden', 'true');
    elOncaTimerPill.classList.remove('acelerando', 'piscando-alerta', 'critico-vermelho');
    elBtnAcelerarOnca.disabled = false;

    // Dispara o vídeo da onça saltando ao fundo; o botão SORTEAR aparece ao fim dele!
    iniciarSaltoOnca();
  }
}

function avancarLoopVideoCurto() {
  if (!oncaAnim.ativo || oncaAnim.faseVideo !== 'curto') return;

  oncaAnim.loopsConcluidos += 1;
  if (oncaAnim.loopsConcluidos < LOOPS_VIDEO_CURTO) {
    elVideoOncaCurto.currentTime = 0;
    elVideoOncaCurto.play().catch(() => {});
  } else {
    trocarParaVideoLongo();
  }
}

function iniciarSorteioOnca() {
  if (
    estado.oncaAnimando ||
    oncaAnim.ativo ||
    pataSwipe.ativo ||
    mordidaSwipe.ativo ||
    oncaSaltoAtivo ||
    estado.disponiveis.length === 0
  ) {
    return;
  }

  estado.oncaAnimando = true;
  elBtnSortearOnca.blur();

  // 1. Esconde o botão SORTEAR imediatamente
  elOncaAcoesCentro.classList.add('oculto');
  elBtnSortearOnca.disabled = true;

  // Se já existe um nome sorteado na base, alterna entre a Mordida e a Pata (ambas 1.5s)!
  const temNomeAnterior =
    elOncaNomeBar.classList.contains('visivel') &&
    elOncaNomeSorteado.textContent.trim().length > 0;

  if (temNomeAnterior) {
    const limparNomeAnterior = () => {
      elOncaNomeBar.classList.remove('visivel');
      elOncaOrdemSorteado.textContent = '';
      elOncaNomeSorteado.textContent = '';
    };

    const continuarProximoSorteio = () => {
      if (estado.telaAtual === 'sorteio' && estado.temaAtual === 'onca') {
        executarSorteioOnca();
      }
    };

    if (proximaAnimacaoLimpeza === 'mordida') {
      proximaAnimacaoLimpeza = 'pata';
      triggerBiteSwipe(limparNomeAnterior, continuarProximoSorteio);
    } else {
      proximaAnimacaoLimpeza = 'mordida';
      triggerPawSwipe(limparNomeAnterior, continuarProximoSorteio);
    }
  } else {
    executarSorteioOnca();
  }
}

function executarSorteioOnca() {
  if (estado.disponiveis.length === 0) {
    estado.oncaAnimando = false;
    elOncaAcoesCentro.classList.remove('oculto');
    atualizarControlesOnca();
    return;
  }

  const nomeSorteado = estado.disponiveis.pop();
  if (globoSorteio.bolinhas.length > 0) {
    globoSorteio.bolinhas.pop();
  }

  // O sorteado anterior só entra na lista de já sorteados agora que o novo nome foi sorteado!
  if (estado.sorteadoDaVez) {
    estado.historicoSorteados.push(estado.sorteadoDaVez);
    renderizarHistoricoSorteados();
    renderizarHistoricoOnca(true);
  }

  estado.contadorOrdem += 1;
  estado.sorteadoDaVez = { ordem: estado.contadorOrdem, nome: nomeSorteado };
  atualizarControlesSorteio();

  // 2. No 1º sorteio, faz surgir o cenário inferior de plantas (vídeo -> imagem fixa)
  iniciarEntradaPlantas();

  // 3. Faz o número e o nome sorteado surgirem na área preta central das plantas
  elOncaNomeBar.classList.remove('visivel', 'limpando-texto');
  void elOncaNomeBar.offsetWidth;
  elOncaOrdemSorteado.textContent = `${estado.contadorOrdem}º SORTEADO`;
  elOncaNomeSorteado.textContent = nomeSorteado;
  elOncaNomeBar.classList.add('visivel');

  // 4. Inicia o vídeo combinado (5x onca.mp4 + 1x Untitled) como um único vídeo contínuo
  const duracaoSeg = Math.max(3, CONFIG.DURACAO_ANDAR_ONCA_SEG);
  const duracaoMs = duracaoSeg * 1000;
  oncaAnim.ativo = true;
  oncaAnim.acelerando = false;
  oncaAnim.progresso = 0;
  oncaAnim.velocidadePorMs = 1 / duracaoMs;
  oncaAnim.ultimoFrame = performance.now();
  oncaAnim.faseVideo = 'curto';
  oncaAnim.loopsConcluidos = 0;

  // Prepara ambos os vídeos no frame 0 e exibe o curto inicialmente
  elVideoOncaLongo.pause();
  elVideoOncaLongo.currentTime = 0;
  elVideoOncaLongo.classList.remove('ativo');

  elVideoOncaCurto.currentTime = 0;
  elVideoOncaCurto.classList.add('ativo');
  ajustarVelocidadeVideoOnca(duracaoSeg);
  elVideoOncaCurto.play().catch(() => {});

  aplicarPosicaoOnca(0);
  elOncaViajante.classList.add('atravessando');

  // 5. Mostra o cronômetro e o botão X ao lado do contador de restantes
  elOncaTimerPill.textContent = formatarTimerOnca(duracaoSeg);
  elOncaTimerPill.classList.remove('acelerando', 'piscando-alerta', 'critico-vermelho');
  elOncaTimerPill.classList.toggle('piscando-alerta', duracaoSeg <= 10);
  elOncaTimerPill.classList.toggle('critico-vermelho', duracaoSeg <= 5);
  elBtnAcelerarOnca.disabled = false;
  elOncaTimerGrupo.classList.add('visivel');
  elOncaTimerGrupo.setAttribute('aria-hidden', 'false');
}

// Fallback caso o evento ended dispare antes do checador de frame
elVideoOncaCurto.addEventListener('ended', avancarLoopVideoCurto);

// Reajusta a taxa caso os metadados de qualquer um dos dois vídeos carreguem depois
[elVideoOncaCurto, elVideoOncaLongo].forEach((vid) => {
  vid.addEventListener('loadedmetadata', () => {
    if (oncaAnim.ativo && !oncaAnim.acelerando) {
      ajustarVelocidadeVideoOnca(Math.max(3, CONFIG.DURACAO_ANDAR_ONCA_SEG));
    }
  });
});

elBtnSortearOnca.addEventListener('click', iniciarSorteioOnca);
elBtnAcelerarOnca.addEventListener('click', acelerarCorridaOnca);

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

function formatarTextoRelogio(segundosRestantes) {
  const s = Math.max(0, segundosRestantes);
  if (CONFIG.TEMPO_RELOGIO_SEG >= 60) {
    const mins = Math.floor(s / 60);
    const segs = s % 60;
    elRelogioNumero.classList.add('formato-mmss');
    elRelogioUnidade.textContent = 'MIN : SEG';
    return `${String(mins).padStart(2, '0')}:${String(segs).padStart(2, '0')}`;
  }
  elRelogioNumero.classList.remove('formato-mmss');
  elRelogioUnidade.textContent = s === 1 ? 'SEGUNDO' : 'SEGUNDOS';
  return String(s);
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

  // Prepara o visual inicial do relógio com o tempo configurado
  elBtnCronometro.classList.add('ativo');
  elRelogioAnel.classList.remove('finalizado', 'pausado');
  elRelogioNumero.textContent = formatarTextoRelogio(restanteRelogio);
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

  // Etapa 2: Após as 3 piscadas (~1100ms), começa a contagem regressiva até 0
  const tIniciarContagem = setTimeout(() => {
    elRelogioNumero.classList.remove('piscando');
    elRelogioProgresso.style.transition = 'stroke-dashoffset 0.95s linear, stroke 0.25s ease';

    const intervalo = setInterval(() => {
      // Se estiver pausado, aguarda sem descontar segundos
      if (estado.relogioPausado) return;

      restanteRelogio -= 1;
      elRelogioNumero.textContent = formatarTextoRelogio(restanteRelogio);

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
// 8.5. PÁGINA DE CONFIGURAÇÕES (SLIDERS, SALVAR MUDANÇAS E RESTAURAR PADRÃO)
// ----------------------------------------------------------------------------
// As alterações nos sliders são apenas pré-visualizações; só passam a valer
// no sorteio e no cronômetro quando o usuário clica em "Salvar mudanças".
// ============================================================================

function formatarResumoCronometro(min, seg) {
  if (min === 0) return `${seg} ${seg === 1 ? 'segundo' : 'segundos'}`;
  if (seg === 0) return `${min} ${min === 1 ? 'minuto' : 'minutos'}`;
  return `${min} min ${String(seg).padStart(2, '0')} s`;
}

function atualizarTooltipCronometro() {
  const mins = Math.floor(CONFIG.TEMPO_RELOGIO_SEG / 60);
  const segs = CONFIG.TEMPO_RELOGIO_SEG % 60;
  const resumo = formatarResumoCronometro(mins, segs);
  elBtnCronometro.title = `Temporizador (${resumo})`;
  elBtnCronometro.setAttribute('aria-label', `Ativar temporizador de ${resumo}`);
}

/** Atualiza os textos dos sliders de configuração respeitando todos os limites */
function atualizarPreviaSlidersConfig(marcarPendente = true) {
  const duracaoSeg = Number(elSliderDuracaoSorteio.value);
  const duracaoOncaSeg = Number(elSliderAndarOnca.value);
  let min = Number(elSliderCronometroMin.value);
  let seg = Number(elSliderCronometroSeg.value);

  // Limite máximo exato: 10 minutos (10m 00s)
  if (min >= 10) {
    min = 10;
    seg = 0;
    elSliderCronometroSeg.value = '0';
  }
  // Limite mínimo exato: 1 segundo (0m 01s)
  if (min === 0 && seg === 0) {
    seg = 1;
    elSliderCronometroSeg.value = '1';
  }

  elValorSliderSorteio.textContent =
    duracaoSeg === 0
      ? '0s (instantâneo)'
      : `${duracaoSeg} ${duracaoSeg === 1 ? 'segundo' : 'segundos'}`;

  const oncaMin = Math.floor(duracaoOncaSeg / 60);
  const oncaSeg = duracaoOncaSeg % 60;
  elValorSliderAndarOnca.textContent = formatarResumoCronometro(oncaMin, oncaSeg);

  elLabelCronometroMin.textContent = `${min} min`;
  elLabelCronometroSeg.textContent = `${seg} s`;
  elValorSliderCronometro.textContent = formatarResumoCronometro(min, seg);

  if (marcarPendente) {
    elStatusConfig.textContent = 'Alterações ainda não salvas. Clique em "Salvar mudanças" para aplicar.';
    elStatusConfig.classList.remove('salvo');
  }
}

/** Carrega os valores atualmente SALVOS em CONFIG para os sliders da tela */
function carregarSlidersDeConfiguracoes() {
  const duracaoSeg = Math.round(CONFIG.DURACAO_GIRO_MS / 1000);
  const mins = Math.floor(CONFIG.TEMPO_RELOGIO_SEG / 60);
  const segs = CONFIG.TEMPO_RELOGIO_SEG % 60;

  elSliderDuracaoSorteio.value = String(duracaoSeg);
  elSliderAndarOnca.value = String(CONFIG.DURACAO_ANDAR_ONCA_SEG);
  elSliderCronometroMin.value = String(mins);
  elSliderCronometroSeg.value = String(segs);

  atualizarPreviaSlidersConfig(false);
  elStatusConfig.textContent = '';
  elStatusConfig.classList.remove('salvo');
}

/** Aplica e persiste as configurações apenas quando o usuário clicar em Salvar */
function salvarConfiguracoes() {
  const duracaoSeg = Math.min(30, Math.max(0, Number(elSliderDuracaoSorteio.value)));
  const duracaoOncaSeg = Math.min(120, Math.max(3, Number(elSliderAndarOnca.value)));
  let min = Math.min(10, Math.max(0, Number(elSliderCronometroMin.value)));
  let seg = Math.min(59, Math.max(0, Number(elSliderCronometroSeg.value)));

  if (min === 10) seg = 0;
  let totalSegCronometro = min * 60 + seg;
  if (totalSegCronometro < 1) totalSegCronometro = 1;
  if (totalSegCronometro > 600) totalSegCronometro = 600;

  CONFIG.DURACAO_GIRO_MS = duracaoSeg * 1000;
  CONFIG.TEMPO_RELOGIO_SEG = totalSegCronometro;
  CONFIG.DURACAO_ANDAR_ONCA_SEG = duracaoOncaSeg;

  try {
    localStorage.setItem(
      CHAVE_STORAGE_CONFIG,
      JSON.stringify({
        duracaoGiroSeg: duracaoSeg,
        tempoRelogioSeg: totalSegCronometro,
        duracaoAndarOncaSeg: duracaoOncaSeg,
      })
    );
  } catch {
    // Ignora caso o navegador bloqueie localStorage em modo privado
  }

  atualizarTooltipCronometro();
  elStatusConfig.textContent = 'Mudanças salvas e aplicadas com sucesso!';
  elStatusConfig.classList.add('salvo');
}

/** Restaura os controles para os valores padrão aguardando clicar em Salvar */
function restaurarPadraoConfiguracoes() {
  elSliderDuracaoSorteio.value = String(CONFIG_PADRAO.DURACAO_GIRO_SEG);
  elSliderAndarOnca.value = String(CONFIG_PADRAO.DURACAO_ANDAR_ONCA_SEG);
  elSliderCronometroMin.value = String(Math.floor(CONFIG_PADRAO.TEMPO_RELOGIO_SEG / 60));
  elSliderCronometroSeg.value = String(CONFIG_PADRAO.TEMPO_RELOGIO_SEG % 60);

  atualizarPreviaSlidersConfig(false);
  elStatusConfig.textContent =
    estado.temaAtual === 'onca'
      ? `Padrão restaurado nos controles (${CONFIG_PADRAO.DURACAO_ANDAR_ONCA_SEG}s). Clique em "Salvar mudanças" para confirmar.`
      : 'Padrão restaurado nos controles (4s e 18s). Clique em "Salvar mudanças" para confirmar.';
  elStatusConfig.classList.remove('salvo');
}

/** Carrega configurações salvas anteriormente no localStorage ao iniciar o app */
function carregarConfiguracoesSalvas() {
  try {
    const salvo = localStorage.getItem(CHAVE_STORAGE_CONFIG);
    if (!salvo) return;
    const dados = JSON.parse(salvo);
    if (typeof dados.duracaoGiroSeg === 'number' && dados.duracaoGiroSeg >= 0 && dados.duracaoGiroSeg <= 30) {
      CONFIG.DURACAO_GIRO_MS = Math.round(dados.duracaoGiroSeg) * 1000;
    }
    if (typeof dados.tempoRelogioSeg === 'number' && dados.tempoRelogioSeg >= 1 && dados.tempoRelogioSeg <= 600) {
      CONFIG.TEMPO_RELOGIO_SEG = Math.round(dados.tempoRelogioSeg);
    }
    if (typeof dados.duracaoAndarOncaSeg === 'number' && dados.duracaoAndarOncaSeg >= 3 && dados.duracaoAndarOncaSeg <= 120) {
      CONFIG.DURACAO_ANDAR_ONCA_SEG = Math.round(dados.duracaoAndarOncaSeg);
    }
  } catch {
    // Mantém os padrões caso não haja dados válidos
  }
}

elSliderDuracaoSorteio.addEventListener('input', () => atualizarPreviaSlidersConfig(true));
elSliderAndarOnca.addEventListener('input', () => atualizarPreviaSlidersConfig(true));
elSliderCronometroMin.addEventListener('input', () => atualizarPreviaSlidersConfig(true));
elSliderCronometroSeg.addEventListener('input', () => atualizarPreviaSlidersConfig(true));
elBtnSalvarConfig.addEventListener('click', salvarConfiguracoes);
elBtnRestaurarPadrao.addEventListener('click', restaurarPadraoConfiguracoes);
elBtnVoltarConfig.addEventListener('click', () => mostrarTela(estado.telaAnterior || 'organizacao'));

// ============================================================================
// 8.6. BOTÃO DE TELA CHEIA (VERSÃO CELULAR / TABLET)
// ----------------------------------------------------------------------------
// Usa a Fullscreen API do navegador (Android Chrome / Desktop). Em dispositivos
// iOS Safari que bloqueiam a API em páginas comuns, orienta o usuário a usar
// "Compartilhar -> Adicionar à Tela de Início".
// ============================================================================
function atualizarVisualBotaoTelaCheia() {
  const emTelaCheia = Boolean(
    document.fullscreenElement || document.webkitFullscreenElement
  );

  elBotoesTelaCheia.forEach((btn) => {
    btn.classList.toggle('em-tela-cheia', emTelaCheia);
    const label = emTelaCheia ? 'Sair da tela cheia' : 'Tela cheia';
    btn.setAttribute('aria-label', label);
    btn.title = label;
    const textoSpan = btn.querySelector('.btn-tela-cheia-texto');
    if (textoSpan) textoSpan.textContent = label;
  });
}

async function alternarTelaCheia() {
  const docEl = document.documentElement;
  const emTelaCheia = Boolean(
    document.fullscreenElement || document.webkitFullscreenElement
  );

  try {
    if (!emTelaCheia) {
      if (docEl.requestFullscreen) {
        await docEl.requestFullscreen();
      } else if (docEl.webkitRequestFullscreen) {
        docEl.webkitRequestFullscreen();
      } else {
        alert(
          'No iPhone/iPad (Safari), toque em Compartilhar e depois em "Adicionar à Tela de Início" para abrir em tela cheia.'
        );
      }
    } else if (document.exitFullscreen) {
      await document.exitFullscreen();
    } else if (document.webkitExitFullscreen) {
      document.webkitExitFullscreen();
    }
  } catch {
    alert(
      'Não foi possível ativar tela cheia automaticamente neste navegador. Veja as instruções em Configurações.'
    );
  }
}

elBotoesTelaCheia.forEach((btn) => btn.addEventListener('click', alternarTelaCheia));
document.addEventListener('fullscreenchange', atualizarVisualBotaoTelaCheia);
document.addEventListener('webkitfullscreenchange', atualizarVisualBotaoTelaCheia);

// ============================================================================
// 8.7. ATALHOS DE TECLADO NA TELA DE SORTEIO (BINGO E AMIGO DA ONÇA)
// ----------------------------------------------------------------------------
// - Espaço / Enter: aciona o sorteio (tanto no Bingo quanto no Amigo da Onça).
// - Delete (Amigo da Onça): acelera o fim da travessia da onça (igual ao "X").
// - Delete (Bingo com cronômetro ativo): cancela/encerra o cronômetro (igual ao "X").
// - Espaço (Bingo com cronômetro ativo): pausa e despausa a contagem.
// ============================================================================
document.addEventListener('keydown', (evento) => {
  // Tecla Escape fecha o menu lateral em qualquer tela
  if (evento.key === 'Escape' && elMenuLateral.classList.contains('aberto')) {
    fecharMenuLateral();
    return;
  }

  // Só atua com os atalhos de sorteio na tela de sorteio e com o menu fechado
  if (estado.telaAtual !== 'sorteio') return;
  if (elMenuLateral.classList.contains('aberto')) return;

  // Ignora se o foco estiver em algum campo editável
  const tag = document.activeElement?.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

  const ehEspaco = evento.code === 'Space' || evento.key === ' ';
  const ehEnter = evento.key === 'Enter';
  const ehDelete = evento.key === 'Delete';

  if (!ehEspaco && !ehEnter && !ehDelete) return;

  // --- MODO AMIGO DA ONÇA ---
  if (estado.temaAtual === 'onca') {
    if (ehDelete && oncaAnim.ativo && !oncaAnim.acelerando) {
      evento.preventDefault();
      acelerarCorridaOnca();
      return;
    }

    if (ehEspaco || ehEnter) {
      // Sempre bloqueia ação nativa do navegador (evita clique em botão focado durante a animação!)
      evento.preventDefault();
      if (
        !evento.repeat &&
        !estado.oncaAnimando &&
        !oncaAnim.ativo &&
        !pataSwipe.ativo &&
        !mordidaSwipe.ativo &&
        !oncaSaltoAtivo &&
        !elBtnSortearOnca.disabled
      ) {
        iniciarSorteioOnca();
      }
    }
    return;
  }

  // --- MODO BINGO PADRÃO ---
  if (estado.relogioAtivo) {
    if (ehDelete) {
      evento.preventDefault();
      cancelarRelogioSeAtivo();
      return;
    }
    if (ehEspaco) {
      evento.preventDefault();
      if (!evento.repeat) alternarPausaCronometro();
    }
    return;
  }

  if (ehEspaco || ehEnter) {
    evento.preventDefault();
    if (!evento.repeat && !estado.girando && !elBtnSortear.disabled) {
      iniciarGiroSorteio();
    }
  }
});

// ============================================================================
// 8.8. BLOQUEIO DE BOTÃO DIREITO NA TELA / VÍDEOS (EVITA MENUS DO NAVEGADOR)
// ============================================================================
document.addEventListener('contextmenu', (evento) => {
  const tag = evento.target?.tagName;
  // Permite colar texto dentro de campos de digitação; bloqueia no resto da tela e vídeos
  if (tag === 'INPUT' || tag === 'TEXTAREA') return;
  evento.preventDefault();
});

// ============================================================================
// 9. LOOP PRINCIPAL DE ANIMAÇÃO (60FPS) E INICIALIZAÇÃO DO APP
// ============================================================================
function loopPrincipal(agora) {
  // Economiza CPU/GPU quando a aba do navegador está em segundo plano
  if (!document.hidden) {
    if (estado.telaAtual === 'entrada') {
      desenharGloboEntrada();
    } else if (estado.telaAtual === 'sorteio') {
      if (estado.temaAtual === 'onca') {
        atualizarAnimacaoOnca(agora);
        atualizarReversoPlantas(agora);
        atualizarPawSwipe(agora);
        atualizarMordidaSwipe(agora);
      } else {
        desenharGloboSorteio(agora);
      }
    }
  }
  requestAnimationFrame(loopPrincipal);
}

function inicializarApp() {
  // Detecta antes de sincronizar se o acesso veio de um QR Code público (#sala= ou #lista=)
  const hashInicial = window.location.hash;
  modoVisualizacaoPublica =
    hashInicial.startsWith('#sala=') || hashInicial.startsWith('#lista=');

  inicializarFirebase();
  carregarConfiguracoesSalvas();
  carregarTemaSalvo();
  atualizarTooltipCronometro();

  configurarCanvasHiDPI(canvasEntrada, ctxEntrada, 620, 290);
  configurarCanvasHiDPI(canvasSorteio, ctxSorteio, 720, 600);

  // Debounce de 120ms no resize para evitar realocar buffers dos canvas a cada pixel arrastado
  let timerResize = null;
  window.addEventListener('resize', () => {
    if (timerResize) clearTimeout(timerResize);
    timerResize = setTimeout(() => {
      configurarCanvasHiDPI(canvasEntrada, ctxEntrada, 620, 290);
      configurarCanvasHiDPI(canvasSorteio, ctxSorteio, 720, 600);
    }, 120);
  });

  // Renderiza estado inicial da Tela 2 (vazia, botão INICIAR parado até o 1º nome)
  renderizarListaSorteaveis(false, -1);

  // Verifica se a pessoa chegou escaneando o QR Code (#sala=... ao vivo OU #lista=... offline)
  if (hashInicial.startsWith('#sala=')) {
    const salaId = hashInicial.slice('#sala='.length).trim();
    abrirSalaAoVivo(salaId);
  } else if (hashInicial.startsWith('#lista=')) {
    const codigo = hashInicial.slice('#lista='.length);
    const inscritos = decodificarListaDaURL(codigo);
    abrirPaginaInscritos(inscritos);
  } else {
    mostrarTela('entrada');
  }

  requestAnimationFrame(loopPrincipal);
}

// Aguarda o carregamento da biblioteca QRCode (defer) antes de inicializar
window.addEventListener('DOMContentLoaded', inicializarApp);
