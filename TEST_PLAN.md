# STick Desktop - Plano de Testes QA (Windows)

## Como usar este checklist

- Preencha **Resultado obtido**, **Status** e **Evidencia** a cada execucao.
- Em **Status**, use somente: `Passou`, `Falhou` ou `Bloqueado`.
- Execute os cenarios em ambiente Windows com dois usuarios de teste (Usuario A e Usuario B) quando necessario.

---

## 1) Configuracao de servidor

| ID | Cenario | Pre-condicao | Passos | Resultado esperado | Resultado obtido | Status: Passou / Falhou / Bloqueado | Evidencia |
|---|---|---|---|---|---|---|---|
| SC-01 | Primeira execucao sem servidor configurado | App instalado e sem dados locais | 1. Limpar dados locais do app<br>2. Abrir app | Campo de servidor aparece vazio e login fica bloqueado ate salvar servidor valido |  | Bloqueado |  |
| SC-02 | Salvar servidor valido | App aberto na tela de login | 1. Informar `https://app.seudominio.com`<br>2. Clicar em salvar servidor | Servidor e salvo, exibido como ativo e app passa a usar esse host para REST/WS |  | Bloqueado |  |
| SC-03 | Bloquear servidor invalido | App aberto na tela de login | 1. Informar `abc` ou URL malformada<br>2. Clicar em salvar | App rejeita URL invalida e mostra erro claro |  | Bloqueado |  |
| SC-04 | Trocar servidor apos login | Usuario autenticado | 1. Fazer logout<br>2. Informar novo servidor valido<br>3. Fazer login novamente | Novas chamadas passam a usar o novo servidor sem misturar dados antigos |  | Bloqueado |  |
| SC-05 | Limpar sessao ao trocar servidor | Sessao ativa no servidor antigo | 1. Trocar servidor<br>2. Tentar acessar STick sem novo login | Sessao antiga nao e reaproveitada no servidor novo; usuario deve autenticar novamente | Coberto por codigo (logout/reset de stores/socket ao trocar servidor com confirmacao) | Depende de teste manual |  |

---

## 2) Autenticacao

| ID | Cenario | Pre-condicao | Passos | Resultado esperado | Resultado obtido | Status: Passou / Falhou / Bloqueado | Evidencia |
|---|---|---|---|---|---|---|---|
| AU-01 | Login valido | Servidor configurado e usuario ativo | 1. Informar email/senha validos<br>2. Entrar | Login concluido e tela principal carregada |  | Bloqueado |  |
| AU-02 | Login invalido | Servidor configurado | 1. Informar credenciais invalidas<br>2. Entrar | App mostra erro de autenticacao e nao acessa STick |  | Bloqueado |  |
| AU-03 | Restauracao de sessao | Usuario logado previamente | 1. Fechar app<br>2. Reabrir app | Sessao e restaurada corretamente (quando token valido) |  | Bloqueado |  |
| AU-04 | Token expirado | Sessao ativa com token expirado/invalido | 1. Forcar expiracao ou usar token invalido<br>2. Fazer acao protegida | App recebe 401 e executa logout com seguranca |  | Bloqueado |  |
| AU-05 | Logout | Usuario autenticado | 1. Clicar em sair<br>2. Tentar acessar area logada | Sessao e limpa e usuario volta para login |  | Bloqueado |  |

---

## 3) Canais e DMs

| ID | Cenario | Pre-condicao | Passos | Resultado esperado | Resultado obtido | Status: Passou / Falhou / Bloqueado | Evidencia |
|---|---|---|---|---|---|---|---|
| CD-01 | Listar canais | Usuario autenticado | 1. Abrir app apos login | Lista de canais e carregada sem erro |  | Bloqueado |  |
| CD-02 | Abrir canal | Canais carregados | 1. Clicar em um canal | Mensagens do canal sao exibidas |  | Bloqueado |  |
| CD-03 | Criar DM | Usuario A e B existentes | 1. Usuario A inicia DM com B | Conversa DM e criada com sucesso | Coberto por codigo (botao Nova DM + dialog + abertura da DM criada) | Depende de teste manual |  |
| CD-04 | Usuario B recebe DM sem F5 | DM criada por A | 1. Manter app de B aberto<br>2. A criar DM | B recebe/visualiza nova DM sem atualizar manualmente |  | Bloqueado |  |
| CD-05 | Usuario B ve unread da DM | DM com nova mensagem para B | 1. A envia mensagem para DM<br>2. B em outro canal | Badge unread da DM incrementa para B |  | Bloqueado |  |

---

## 4) Mensagens realtime

| ID | Cenario | Pre-condicao | Passos | Resultado esperado | Resultado obtido | Status: Passou / Falhou / Bloqueado | Evidencia |
|---|---|---|---|---|---|---|---|
| MR-01 | Enviar mensagem em canal | Canal aberto | 1. Digitar mensagem<br>2. Enviar | Mensagem aparece para emissor com estado correto |  | Bloqueado |  |
| MR-02 | Outro usuario recebe sem F5 (canal) | Usuario A e B no mesmo canal | 1. A envia mensagem<br>2. Observar B | B recebe mensagem em tempo real sem F5 |  | Bloqueado |  |
| MR-03 | Enviar mensagem em DM | DM aberta | 1. Enviar mensagem na DM | Mensagem enviada com sucesso |  | Bloqueado |  |
| MR-04 | Outro usuario recebe sem F5 (DM) | A e B na DM | 1. A envia DM<br>2. Observar B | B recebe mensagem em tempo real sem F5 |  | Bloqueado |  |
| MR-05 | Evitar duplicidade por clientMessageId | Rede instavel ou retry manual | 1. Enviar com oscilacao de rede<br>2. Reenviar/retentar | Mensagem nao duplica no cliente apos confirmacao do backend |  | Bloqueado |  |

---

## 5) Anexos

| ID | Cenario | Pre-condicao | Passos | Resultado esperado | Resultado obtido | Status: Passou / Falhou / Bloqueado | Evidencia |
|---|---|---|---|---|---|---|---|
| AN-01 | Enviar imagem | Canal ou DM aberta | 1. Selecionar imagem<br>2. Enviar mensagem | Upload conclui e imagem aparece na mensagem |  | Bloqueado |  |
| AN-02 | Enviar PDF | Canal ou DM aberta | 1. Selecionar PDF<br>2. Enviar mensagem | Upload conclui e PDF aparece como anexo |  | Bloqueado |  |
| AN-03 | Enviar arquivo invalido | Regra de validacao definida | 1. Tentar arquivo nao permitido | App bloqueia ou reporta erro controlado | Coberto por codigo (validacao de tamanho/tipo/extensao no frontend antes do upload) | Depende de teste manual |  |
| AN-04 | Outro usuario recebe anexo sem F5 | A e B na mesma conversa | 1. A envia mensagem com anexo<br>2. Observar B | B recebe mensagem com anexo em tempo real |  | Bloqueado |  |
| AN-05 | Preview/download funciona | Mensagem com anexo exibida | 1. Abrir preview<br>2. Baixar arquivo | Preview e download funcionam sem erro |  | Bloqueado |  |

---

## 6) Reacoes

| ID | Cenario | Pre-condicao | Passos | Resultado esperado | Resultado obtido | Status: Passou / Falhou / Bloqueado | Evidencia |
|---|---|---|---|---|---|---|---|
| RE-01 | Adicionar reacao | Mensagem existente | 1. Clicar em emoji/reacao | Reacao adicionada e refletida na UI |  | Bloqueado |  |
| RE-02 | Remover reacao | Mensagem ja reagida | 1. Clicar novamente na mesma reacao | Reacao removida com sucesso |  | Bloqueado |  |
| RE-03 | Outro usuario ve atualizacao realtime | A e B na mesma conversa | 1. A adiciona/remove reacao<br>2. Observar B | B ve alteracao em tempo real sem F5 |  | Bloqueado |  |
| RE-04 | Contagem fica correta | Reacoes por multiplos usuarios | 1. A e B reagem/desreagem | Contagem final por emoji fica consistente |  | Bloqueado |  |

---

## 7) Threads

| ID | Cenario | Pre-condicao | Passos | Resultado esperado | Resultado obtido | Status: Passou / Falhou / Bloqueado | Evidencia |
|---|---|---|---|---|---|---|---|
| TH-01 | Abrir thread | Mensagem com suporte a thread | 1. Clicar em Thread na mensagem | Painel de thread abre com contexto correto |  | Bloqueado |  |
| TH-02 | Responder thread | Thread aberta | 1. Digitar reply<br>2. Enviar | Reply aparece na thread |  | Bloqueado |  |
| TH-03 | Outro usuario ve reply realtime | A e B observando thread/canal | 1. A responde thread<br>2. Observar B | B recebe reply em tempo real |  | Bloqueado |  |
| TH-04 | Contador de respostas atualiza | Thread com replies | 1. Enviar replies<br>2. Observar contador | Contador de respostas da mensagem e atualizado | Coberto por codigo (incremento local no pai em MESSAGE_NEW parent/THREAD_REPLY) | Depende de teste manual |  |

---

## 8) Unread/read state

| ID | Cenario | Pre-condicao | Passos | Resultado esperado | Resultado obtido | Status: Passou / Falhou / Bloqueado | Evidencia |
|---|---|---|---|---|---|---|---|
| UR-01 | Mensagem em canal inativo incrementa unread | Usuario em canal A, nova msg no canal B | 1. Enviar msg no canal B por outro usuario | Badge unread de B incrementa |  | Bloqueado |  |
| UR-02 | Abrir canal zera unread | Canal com unread > 0 | 1. Abrir canal com unread | Unread zera apos leitura/mark read | Coberto por codigo (openChannel marca como lido ate ultima mensagem e zera unread local) | Depende de teste manual |  |
| UR-03 | Mencao destaca corretamente (se suportado) | Backend com suporte a mencao | 1. Receber mencao | Destaque/indicador de mencao e exibido corretamente |  | Bloqueado |  |
| UR-04 | DM incrementa badge | Usuario recebe mensagem em DM inativa | 1. A enviar DM para B | Badge unread da DM incrementa |  | Bloqueado |  |

---

## 9) Busca

| ID | Cenario | Pre-condicao | Passos | Resultado esperado | Resultado obtido | Status: Passou / Falhou / Bloqueado | Evidencia |
|---|---|---|---|---|---|---|---|
| BU-01 | Buscar texto | Dados de mensagens existentes | 1. Abrir busca<br>2. Consultar termo conhecido | Retorna resultados relevantes |  | Bloqueado |  |
| BU-02 | Filtrar por canal | Busca aberta | 1. Preencher filtro canalId<br>2. Buscar | Resultados restritos ao canal informado |  | Bloqueado |  |
| BU-03 | Filtrar por pessoa | Busca aberta | 1. Preencher senderId<br>2. Buscar | Resultados restritos ao remetente informado |  | Bloqueado |  |
| BU-04 | Filtrar por periodo | Busca aberta | 1. Informar from/to ISO<br>2. Buscar | Resultados apenas dentro do periodo |  | Bloqueado |  |
| BU-05 | Abrir resultado leva a conversa correta | Resultado de busca exibido | 1. Clicar no resultado | App abre conversa/canal correspondente |  | Bloqueado |  |

---

## 10) Resiliencia

| ID | Cenario | Pre-condicao | Passos | Resultado esperado | Resultado obtido | Status: Passou / Falhou / Bloqueado | Evidencia |
|---|---|---|---|---|---|---|---|
| RS-01 | Desconectar internet | App conectado | 1. Desligar rede | Status de conexao muda para desconectado/erro |  | Bloqueado |  |
| RS-02 | Reconectar internet | App desconectado | 1. Religar rede | App detecta retorno da rede |  | Bloqueado |  |
| RS-03 | Socket reconecta | Rede restabelecida | 1. Aguardar reconexao | WS reconecta automaticamente |  | Bloqueado |  |
| RS-04 | Subscriptions voltam | Canal e eventos assinados antes da queda | 1. Apos reconectar, enviar evento novo | Cliente volta a receber eventos do canal e do usuario |  | Bloqueado |  |
| RS-05 | Mensagem pendente pode ser reenviada | Mensagem com erro/pendente | 1. Acionar retry manual | Mensagem e reenviada com sucesso | Coberto por codigo (botao Tentar novamente em mensagem com falha + retry com mesmo clientMessageId) | Depende de teste manual |  |
| RS-06 | Nao duplica apos retry | Mensagem retentada | 1. Executar retry e confirmar entrega | Apenas uma mensagem final e exibida |  | Bloqueado |  |

---

## 11) Notificacoes desktop

| ID | Cenario | Pre-condicao | Passos | Resultado esperado | Resultado obtido | Status: Passou / Falhou / Bloqueado | Evidencia |
|---|---|---|---|---|---|---|---|
| NT-01 | DM em background gera notificacao | App em background e notificacoes permitidas | 1. Receber DM de outro usuario | Notificacao desktop e exibida |  | Bloqueado |  |
| NT-02 | Mencao gera notificacao | App em background | 1. Receber mencao em canal | Notificacao desktop e exibida |  | Bloqueado |  |
| NT-03 | Mensagem propria nao gera notificacao | Usuario envia mensagem | 1. Enviar mensagem do proprio usuario | Nao gera notificacao indevida para proprio remetente | Coberto por codigo (filtro senderId atual + canal ativo/foco da janela) | Depende de teste manual |  |
| NT-04 | Clique na notificacao abre conversa (se suportado) | Notificacao recebida | 1. Clicar notificacao | App foca/abre conversa alvo quando suportado | Coberto por codigo (handler de clique web + fallback de foco para abrir canal alvo) | Depende de teste manual |  |

---

## 12) Windows/Tauri

| ID | Cenario | Pre-condicao | Passos | Resultado esperado | Resultado obtido | Status: Passou / Falhou / Bloqueado | Evidencia |
|---|---|---|---|---|---|---|---|
| WT-01 | `npm run build` | Dependencias instaladas | 1. Rodar `npm run build` | Build frontend conclui sem erro |  | Bloqueado |  |
| WT-02 | `npm run tauri dev` | Toolchain Tauri/Rust instalado | 1. Rodar `npm run tauri dev` | App desktop inicia sem erro critico |  | Bloqueado |  |
| WT-03 | Build instalavel | Ambiente de build Windows pronto | 1. Gerar pacote instalavel Tauri | Instalador e gerado com sucesso |  | Bloqueado |  |
| WT-04 | Abrir app instalado | Instalador concluido | 1. Instalar app<br>2. Abrir app | App inicia corretamente apos instalacao |  | Bloqueado |  |
| WT-05 | Fechar/reabrir app | App instalado | 1. Fechar app<br>2. Reabrir app | App reabre sem corrupcao de estado |  | Bloqueado |  |
| WT-06 | Minimizar/restaurar | App em execucao | 1. Minimizar janela<br>2. Restaurar | Comportamento de janela estavel |  | Bloqueado |  |
| WT-07 | Validar ausencia de erro critico no console | App em uso normal | 1. Abrir console devtools<br>2. Executar fluxos principais | Sem erros criticos (uncaught, crash, loop de reconexao grave) |  | Bloqueado |  |

---

## 13) Seguranca

| ID | Cenario | Pre-condicao | Passos | Resultado esperado | Resultado obtido | Status: Passou / Falhou / Bloqueado | Evidencia |
|---|---|---|---|---|---|---|---|
| SG-01 | Token nao aparece em logs | App em uso com autenticacao | 1. Executar fluxos de login/rest/ws<br>2. Revisar logs/console | Token nao aparece em texto claro |  | Bloqueado |  |
| SG-02 | Logout limpa sessao | Usuario autenticado | 1. Clicar logout<br>2. Inspecionar armazenamento local | Dados de sessao sao removidos |  | Bloqueado |  |
| SG-03 | Usuario sem tenantId nao acessa STick | Simular resposta sem tenantId | 1. Efetuar login com tenant ausente | App bloqueia acesso e exige novo login |  | Bloqueado |  |
| SG-04 | Servidor diferente nao reaproveita sessao antiga | Sessao existente em servidor A | 1. Trocar para servidor B<br>2. Tentar entrar sem novo login | Sessao antiga nao e aceita no servidor novo | Coberto por codigo (troca de servidor encerra sessao e limpa estado local) | Depende de teste manual |  |

---

## 14) Regressao

| ID | Cenario | Pre-condicao | Passos | Resultado esperado | Resultado obtido | Status: Passou / Falhou / Bloqueado | Evidencia |
|---|---|---|---|---|---|---|---|
| RG-01 | App web STick continua funcionando | Ambiente web disponivel | 1. Abrir STick Web<br>2. Executar fluxo basico | Web continua funcional sem regressao |  | Bloqueado |  |
| RG-02 | Backend nao quebra com cliente desktop | Backend monitorado | 1. Usar desktop com carga normal | Sem erros novos criticos no backend |  | Bloqueado |  |
| RG-03 | Mensagens do desktop aparecem no web | A no desktop, B no web | 1. Enviar mensagem do desktop | Mensagem aparece no STick Web em tempo real |  | Bloqueado |  |
| RG-04 | Mensagens do web aparecem no desktop | A no web, B no desktop | 1. Enviar mensagem do web | Mensagem aparece no desktop em tempo real |  | Bloqueado |  |

---

## Criterios de pronto para beta

- [ ] Login funcionando
- [ ] Servidor configuravel
- [ ] Canais e DMs funcionando
- [ ] Realtime entre dois usuarios funcionando
- [ ] Anexos realtime funcionando
- [ ] Horario correto antes/depois de refresh
- [ ] Reconexao funcionando
- [ ] Build Windows gerado
- [ ] Sem erro critico no console

---

## Resultado da rodada QA (2026-04-24)

| ID | Resultado obtido | Status | Tipo de validacao | Evidencia |
|---|---|---|---|---|
| SC-01 | Fluxo implementado: login bloqueia sem servidor ativo | Depende de ambiente real | Codigo + teste manual | `src/pages/LoginPage.tsx`, `src/store/serverConfigStore.ts` |
| SC-02 | Salvamento e persistencia de servidor implementados | Depende de ambiente real | Codigo + teste manual | `src/store/serverConfigStore.ts` |
| SC-03 | Validacao de URL invalida implementada | Depende de ambiente real | Codigo + teste manual | `src/utils/env.ts`, `src/pages/LoginPage.tsx` |
| SC-04 | Troca de servidor em sessao adicionada na sidebar | Depende de ambiente real | Codigo + teste manual | `src/components/stick/STickSidebar.tsx` |
| SC-05 | Troca de servidor encerra sessao e limpa estado/socket | Depende de ambiente real | Codigo + teste manual | `src/store/serverConfigStore.ts`, `src/store/stickStore.ts` |
| AU-01 | Fluxo de login com backend implementado | Depende de ambiente real | Teste manual (backend) | `src/store/authStore.ts`, `src/api/authApi.ts` |
| AU-02 | Fluxo de erro de login implementado | Depende de ambiente real | Teste manual (backend) | `src/store/authStore.ts` |
| AU-03 | Restore de sessao implementado em bootstrap | Depende de ambiente real | Codigo + teste manual | `src/store/authStore.ts`, `src/App.tsx` |
| AU-04 | 401 aciona logout automaticamente | Depende de ambiente real | Codigo + teste manual | `src/api/http.ts`, `src/store/authStore.ts` |
| AU-05 | Logout implementado na UI | Depende de ambiente real | Codigo + teste manual | `src/components/stick/STickSidebar.tsx` |
| CD-01 | Carregamento de canais implementado | Depende de ambiente real | Teste manual (backend) | `src/store/stickStore.ts`, `src/api/stickApi.ts` |
| CD-02 | Abrir canal e carregar mensagens implementados | Depende de ambiente real | Teste manual (backend) | `src/store/stickStore.ts` |
| CD-03 | Fluxo UI de Nova DM implementado | Depende de ambiente real | Codigo + teste manual | `src/components/stick/STickNewDmDialog.tsx` |
| CD-04 | Atualizacao de canais/DMs por evento realtime implementada | Depende de ambiente real | Teste manual (2 usuarios) | `src/store/stickStore.ts` |
| CD-05 | Badge unread em DMs depende de eventos reais | Depende de ambiente real | Teste manual (2 usuarios) | `src/store/stickStore.ts`, `src/components/stick/STickDmList.tsx` |
| MR-01 | Envio de mensagem com estado otimista implementado | Depende de ambiente real | Teste manual | `src/store/stickStore.ts`, `src/components/stick/STickComposer.tsx` |
| MR-02 | Recepcao realtime em canal implementada | Depende de ambiente real | Teste manual (2 usuarios) | `src/ws/stickSocket.ts`, `src/store/stickStore.ts` |
| MR-03 | Envio em DM usa mesmo fluxo de mensagens | Depende de ambiente real | Teste manual | `src/store/stickStore.ts` |
| MR-04 | Recepcao realtime em DM depende de backend/eventos | Depende de ambiente real | Teste manual (2 usuarios) | `src/store/stickStore.ts` |
| MR-05 | Dedupe por id/clientMessageId implementado | Depende de ambiente real | Codigo + teste manual | `src/store/stickStore.ts` |
| AN-01 | Upload de imagem implementado | Depende de ambiente real | Teste manual | `src/components/stick/STickComposer.tsx` |
| AN-02 | Upload de PDF implementado | Depende de ambiente real | Teste manual | `src/components/stick/STickComposer.tsx` |
| AN-03 | Validacao de tamanho/tipo perigoso implementada | Depende de ambiente real | Codigo + teste manual | `src/utils/fileValidation.ts` |
| AN-04 | Entrega realtime de anexos depende de backend | Depende de ambiente real | Teste manual (2 usuarios) | `src/store/stickStore.ts`, `src/api/stickApi.ts` |
| AN-05 | Preview/download implementados na UI | Depende de ambiente real | Codigo + teste manual | `src/components/stick/STickFilePreview.tsx` |
| RE-01 | Toggle de reacao implementado | Depende de ambiente real | Teste manual | `src/components/stick/STickMessageItem.tsx`, `src/store/stickStore.ts` |
| RE-02 | Remocao de reacao via toggle implementada | Depende de ambiente real | Teste manual | `src/store/stickStore.ts` |
| RE-03 | Atualizacao realtime de reacao implementada | Depende de ambiente real | Teste manual (2 usuarios) | `src/store/stickStore.ts` |
| RE-04 | Contagem local de reacoes implementada | Depende de ambiente real | Teste manual | `src/store/stickStore.ts` |
| TH-01 | Abertura de thread implementada | Depende de ambiente real | Codigo + teste manual | `src/components/stick/STickThreadPanel.tsx` |
| TH-02 | Reply de thread implementado | Depende de ambiente real | Teste manual | `src/components/stick/STickThreadPanel.tsx`, `src/store/stickStore.ts` |
| TH-03 | Atualizacao realtime de replies implementada | Depende de ambiente real | Teste manual (2 usuarios) | `src/store/stickStore.ts` |
| TH-04 | Incremento de `replyCount` no pai implementado | Depende de ambiente real | Codigo + teste manual | `src/store/stickStore.ts` |
| UR-01 | Incremento de unread em canal inativo implementado | Depende de ambiente real | Teste manual | `src/store/stickStore.ts` |
| UR-02 | Mark read automatico ao abrir canal implementado | Depende de ambiente real | Codigo + teste manual | `src/store/stickStore.ts` |
| UR-03 | Destaque de mencao nao implementado | Bloqueado | Gap de feature | sem tratamento dedicado de mencao |
| UR-04 | Badge DM depende de eventos reais de unread | Depende de ambiente real | Teste manual (2 usuarios) | `src/store/stickStore.ts`, `src/components/stick/STickDmList.tsx` |
| BU-01 | Busca textual implementada | Depende de ambiente real | Teste manual (backend) | `src/components/stick/STickSearchDialog.tsx` |
| BU-02 | Filtro por canal implementado | Depende de ambiente real | Teste manual (backend) | `src/components/stick/STickSearchDialog.tsx` |
| BU-03 | Filtro por pessoa implementado | Depende de ambiente real | Teste manual (backend) | `src/components/stick/STickSearchDialog.tsx` |
| BU-04 | Filtro por periodo implementado | Depende de ambiente real | Teste manual (backend) | `src/components/stick/STickSearchDialog.tsx` |
| BU-05 | Abrir resultado para canal implementado | Depende de ambiente real | Teste manual | `src/components/stick/STickSearchDialog.tsx` |
| RS-01 | UI possui estados de desconexao/erro | Depende de ambiente real | Teste manual de rede | `src/components/stick/STickConnectionStatus.tsx` |
| RS-02 | Comportamento em retorno de rede depende runtime | Depende de ambiente real | Teste manual de rede | `src/ws/stickSocket.ts` |
| RS-03 | Reconnect automatica configurada | Depende de ambiente real | Codigo + teste manual | `src/ws/stickSocket.ts` |
| RS-04 | Resubscribe automatica implementada | Depende de ambiente real | Codigo + teste manual | `src/ws/stickSocket.ts` |
| RS-05 | Retry manual com botao na mensagem implementado | Depende de ambiente real | Codigo + teste manual | `src/components/stick/STickMessageStatus.tsx` |
| RS-06 | Evita duplicacao apos retry (idempotencia) | Depende de ambiente real | Codigo + teste manual | `src/store/stickStore.ts` |
| NT-01 | Disparo de notificacao para nova mensagem implementado | Depende de ambiente real | Teste manual (SO) | `src/utils/desktopNotifications.ts`, `src/store/stickStore.ts` |
| NT-02 | Notificacao especifica de mencao nao dedicada | Depende de ambiente real | Teste manual (backend/evento) | `src/store/stickStore.ts` |
| NT-03 | Bloqueio de notificacao da propria mensagem implementado | Depende de ambiente real | Codigo + teste manual | `src/store/stickStore.ts` |
| NT-04 | Clique/foco para abrir canal alvo implementado com fallback | Depende de ambiente real | Codigo + teste manual | `src/utils/desktopNotifications.ts`, `src/pages/STickPage.tsx` |
| WT-01 | Build frontend validado | Passou | Comando local | `npm run build` (OK) |
| WT-02 | Tauri dev nao executa sem Cargo no ambiente | Bloqueado | Infra local ausente | `npm run tauri dev` -> `cargo metadata ... os error 2` |
| WT-03 | Build instalavel depende toolchain Windows/Rust | Bloqueado | Infra ausente | dependencia de `cargo` e ambiente Windows |
| WT-04 | Execucao de app instalado nao validada | Depende de ambiente real | Teste manual Windows | requer instalador |
| WT-05 | Fechar/reabrir app instalado nao validado | Depende de ambiente real | Teste manual Windows | requer instalacao |
| WT-06 | Minimizar/restaurar nao validado | Depende de ambiente real | Teste manual Windows | requer runtime desktop |
| WT-07 | Console critico em uso real nao validado | Depende de ambiente real | Teste manual runtime | requer `tauri dev` operacional |
| SG-01 | Nao ha log explicito de token no codigo revisado | Depende de ambiente real | Codigo + revisao de logs | `src/api/http.ts`, stores |
| SG-02 | Logout limpa dados de auth | Depende de ambiente real | Codigo + teste manual | `src/store/authStore.ts` |
| SG-03 | Bloqueio de acesso sem tenantId implementado | Depende de ambiente real | Codigo + teste manual | `src/App.tsx`, `src/store/authStore.ts` |
| SG-04 | Troca de servidor encerra sessao antiga | Depende de ambiente real | Codigo + teste manual | `src/store/serverConfigStore.ts` |
| RG-01 | Regressao no app web nao validada neste workspace | Depende de ambiente real | Ambiente externo | requer STick Web |
| RG-02 | Impacto backend nao validado nesta rodada | Depende de ambiente real | Ambiente externo | logs/monitoracao backend |
| RG-03 | Interop desktop->web nao validada nesta rodada | Depende de ambiente real | 2 clientes reais | ambiente integrado |
| RG-04 | Interop web->desktop nao validada nesta rodada | Depende de ambiente real | 2 clientes reais | ambiente integrado |
