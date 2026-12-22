# JOGOS MAK — Sorteador Virtual Interativo

Aplicação web interativa para sorteios aleatórios **sem repetição** (nomes ou números), projetada tanto para **projeção em telão/TV** quanto para uso em **computadores e celulares**, com dois temas visuais completos e lista de conferência **ao vivo via QR Code**.

Desenvolvido em **HTML5, CSS3 e JavaScript puro (Vanilla JS)**, sem necessidade de compilação (*zero build*), com código comentado e variáveis CSS agrupadas para facilitar estudos e personalizações manuais.

---

## Modos / Temas Disponíveis

Você pode alternar a qualquer momento pelo menu lateral esquerdo (`⋮` → **Trocar tema**):

### 1. Bingo Repaginado (Padrão)
- Fundo azul escuro animado com efeito suave de **lanterna de lava** e detalhes dourados.
- **Globo 3D de hastes** renderizado em `<canvas>` HiDPI com base 3D, suportes curvos, rolantes laterais e manivela giratória em perspectiva.
- Quantidade de bolinhas dentro do globo **100% fidedigna** ao número de participantes restantes, com física de gravidade e colisão.
- Destaque dourado exclusivo para o **sorteado da vez** e coluna lateral fixa com o histórico completo (**SORTEADOS**).
- **Cronômetro circular** integrado no lugar do globo (padrão `18s`, configurável de `1s` a `10min`), com botões de **Pausar** e **Cancelar (`×`)**.

### 2. Amigo da Onça
- Estética minimalista em tom creme (`#f4f2e6`) sincronizada com os vídeos e ilustrações.
- **Travessia animada da onça** em perspectiva exponencial (encadeando loops iniciais + travessia completa), com velocidade sincronizada à duração configurada (padrão `30s`, ajustável de `3s` a `2min` em passos de `3s`).
- **Cenário de vegetação** na base da tela que surge no primeiro sorteio, permanece com transição suave e se recolhe em reverso ao reiniciar o sorteio.
- **Animações alternadas de limpeza do nome** antes de cada novo sorteio: **Pata em meia-lua** e **Mordida** (ambas em `1,5s`).
- **Salto final da onça** (`1,5s`) quando o cronômetro chega a `00:00`, seguido do retorno do botão **SORTEAR**.
- **Contador em galho curvo** no topo direito (`X Restantes`), cronômetro grande centralizado à direita (pisca nos últimos `10s` e fica vermelho nos últimos `5s`) com botão `×` para acelerar o fim da corrida em até `1s`, e histórico deslizante na lateral esquerda.

---

## Como Jogar (Passo a Passo)

### 1. Tela Inicial
- Clique em **INICIAR** para ir à tela de organização do sorteio.
- Pelo botão `⋮` no canto superior esquerdo, você já pode escolher o tema (**Bingo Repaginado** ou **Amigo da Onça**) ou abrir as **Configurações**.

### 2. Organização do Sorteio (Cadastro)
1. Digite um **nome ou número** no campo **NOME** e pressione **Enter** no teclado.
   - O sistema impede nomes duplicados automaticamente para garantir um sorteio sem repetição.
   - Cada novo participante surge crescendo a partir do centro do seu card (`0,5s`).
2. Para remover alguém, clique no **X** do card correspondente.
3. Para organizar a lista em ordem alfanumérica (**A–Z / 0–9**), clique nos **três pontos verticais (`⋮`)** ao lado esquerdo do botão **INICIAR** e escolha **Organizar A–Z**.
4. **Conferência ao vivo (QR Code)**:
   - Os participantes podem escanear o **QR Code** com o celular para acompanhar a lista de inscritos **em tempo real** (via Firebase Realtime Database).
   - A tela de conferência acompanha automaticamente o tema escolhido (**Bingo** ou **Onça**), possui **barra de busca** e **ordenação A–Z**, e no celular exibe **1 nome grande por linha** para facilitar a leitura.
5. Assim que houver pelo menos 1 nome cadastrado, o botão **INICIAR** ganha animação de onda sonora. Clique nele para ir à tela de sorteio.

### 3. Tela de Sorteio
- Clique em **SORTEAR** (ou pressione **Espaço** / **Enter**) para sortear o próximo participante.
- No modo **Bingo Repaginado**, o sorteado atual fica destacado em dourado e vai para a lista **SORTEADOS** (com sua ordem numérica) quando o próximo sorteio for acionado.
- No modo **Amigo da Onça**, o nome aparece na faixa preta da vegetação e entra no histórico esquerdo quando o próximo nome for sorteado.
- Para reiniciar o mesmo grupo de participantes do zero, abra o menu lateral (`⋮`) e clique em **Reiniciar sorteio**.
- Para apagar todos os nomes, encerrar a sala atual e voltar à tela inicial, clique em **Sair e zerar** no fim do menu lateral.

---

## Atalhos de Teclado

| Tecla | Onde funciona | Ação |
| :--- | :--- | :--- |
| **Enter** | Tela de Organização (campo Nome) | Adiciona o nome/número à lista |
| **Espaço** ou **Enter** | Tela de Sorteio (Bingo e Onça) | Dispara o próximo sorteio (bloqueado durante animações) |
| **Espaço** | Bingo (com cronômetro ativo) | Pausa ou retoma a contagem do cronômetro |
| **Delete** | Bingo (com cronômetro ativo) | Cancela e fecha o cronômetro (igual ao botão `×`) |
| **Delete** | Amigo da Onça (durante a travessia) | Acelera a onça para terminar o percurso em até `1s` (igual ao `×`) |
| **Esc** | Qualquer tela | Fecha o menu lateral se estiver aberto |

---

## Configurações e Tela Cheia

No menu lateral (`⋮` → **Configurações**), você pode ajustar e salvar (no `localStorage` do navegador):
- **Duração do sorteio** (no Bingo): `0s` a `30s` (padrão `4s`).
- **Duração do andar da onça** (no Amigo da Onça): `3s` a `2min`, de `3` em `3s` (padrão `30s`).
- **Tempo do cronômetro** (no Bingo): `1s` a `10min` (padrão `18s`).
- **Restaurar padrão**: volta todos os tempos para os valores originais.
- **Guia de Tela Cheia**: no fim da tela de Configurações há instruções detalhadas para **Android**, **iPhone/iPad (iOS)** e **Computador** (`F11` / botão Tela Cheia no celular).

---

## Estrutura do Projeto

```text
mak/
├── index.html          # Estrutura semântica das 5 telas, menu lateral e assets
├── styles.css          # Estilos, temas, animações e variáveis :root comentadas
├── script.js           # Lógica de sorteio, física 3D, animações, atalhos e Firebase
├── firebase-config.js  # Credenciais do Firebase Realtime Database (lista ao vivo)
├── README.md           # Documentação do projeto e guia de uso
└── assets/             # Imagens e vídeos usados no tema Amigo da Onça
    ├── btn-sortear-onca-preto.png
    ├── btn-sortear-onca-claro.png
    ├── galho-onca.png
    ├── mordida-onca.png
    ├── pata-onca.png
    ├── plantas-cenario.mp4
    ├── plantas-cenario.png
    ├── onca.mp4
    ├── Untitled_Scene_12-19_20_44_22_20261220141058.mp4
    └── Video Project 4.mp4
```

---

## Como Funciona por Baixo dos Panos (Guia de Estudo)

- **Sorteio imparcial sem repetição**: utiliza o algoritmo **Fisher-Yates** (`embaralharFisherYates` em `script.js`), garantindo distribuição uniforme para todos os participantes.
- **Globo 3D em Canvas**: projeção 3D matemática (`projetarPonto3DEstrutura` e `projetarPontoGloboSorteio`) com suporte automático a telas Retina/HiDPI (`configurarCanvasHiDPI`).
- **Animações sincronizadas por `requestAnimationFrame`**: todas as animações contínuas (globo, bolinhas, travessia exponencial da onça, pata em meia-lua, mordida e reverso das plantas) rodam em um único `loopPrincipal` de 60 FPS que pausa automaticamente quando a aba fica em segundo plano (`document.hidden`).
- **Lista ao vivo (Firebase Realtime Database)**: ao iniciar, a sessão cria um código de sala (`MAK-XXXX`) e sincroniza participantes + tema ativo em `/salas/<salaId>`. Celulares que abrem `#sala=MAK-XXXX` escutam atualizações em tempo real sem criar salas duplicadas. Caso o Firebase não esteja configurado, o QR Code usa automaticamente o modo offline (`#lista=...` em Base64 na URL).
- **Personalização rápida no CSS**: abra o topo de `styles.css` (bloco `:root`) para alterar cores, fontes, tamanhos, tempos de animação e o deslocamento das plantas (`--deslocamento-img-plantas`) sem precisar caçar regras espalhadas pelo arquivo.

---

## Como Executar Localmente ou Publicar

- **Localmente**: basta abrir `index.html` no navegador (ou rodar um servidor estático local, como a extensão *Live Server* no VS Code).
- **GitHub Pages**: faça push dos arquivos para o repositório e ative o GitHub Pages na branch principal. Sempre que alterar `styles.css` ou `script.js`, incremente os parâmetros `?v=` em `index.html` para garantir que os navegadores baixem a versão mais recente.
- **Firebase (opcional)**: preencha suas credenciais do Firebase Realtime Database em `firebase-config.js` para habilitar a conferência ao vivo pelo QR Code.
