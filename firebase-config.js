/* ============================================================================
   JOGOS MAK — CONFIGURAÇÃO DO FIREBASE REALTIME DATABASE (firebase-config.js)
   ----------------------------------------------------------------------------
   PASSO A PASSO PARA ATIVAR A LISTA AO VIVO NO QR CODE:
   1. Acesse https://console.firebase.google.com/ e abra (ou crie) seu projeto.
   2. No menu esquerdo: "Criação" -> "Realtime Database" -> "Criar banco de dados".
   3. Em "Configurações do projeto" (ícone de engrenagem) -> "Seus aplicativos" ->
      adicione um app Web (</>) e copie o objeto `firebaseConfig`.
   4. Cole os valores nos campos abaixo (substituindo os textos "COLE_AQUI").
   5. Nas Regras do Realtime Database (aba "Regras"), libere leitura/escrita em /salas:
      {
        "rules": {
          "salas": {
            "$salaId": {
              ".read": true,
              ".write": true
            }
          }
        }
      }
   6. Salve e faça git push! Enquanto os campos estiverem com "COLE_AQUI", o app
      continua funcionando normalmente no modo offline (snapshot na URL #lista=).
   ============================================================================ */

window.FIREBASE_CONFIG_MAK = {
  apiKey: 'AIzaSyDpBXLKGpKxXdz6MotV05BY8s_ZcsJootk',
  authDomain: 'jogos-mak.firebaseapp.com',
  databaseURL: 'https://jogos-mak-default-rtdb.firebaseio.com/', 
  projectId: 'jogos-mak',
  storageBucket: 'jogos-mak.firebasestorage.app',
  messagingSenderId: '102741464779',
  appId: '1:102741464779:web:70a5de9558c8fc9d28ed4e',
};
