# Cogn 3 Notes

## 2026-04-25 - Project Deal + Devin

Pedido do Luis:
- Estudar Project Deal da Anthropic.
- Entender a essencia e abstracoes reutilizaveis para pesquisa/ideias.
- Cruzar com o contexto do Devin.
- Regra do hackathon: Devin precisa ser usado em alguma etapa.

Restricao operacional:
- Nao usar Genie.
- Anotar neste workspace.

## Sintese

Project Deal nao e principalmente "marketplace com IA". A tese mais forte e:

> agentes representando humanos em trocas economicas, com preferencias incompletas, autonomia, negociacao em linguagem natural e assimetria invisivel de qualidade.

## Abstracoes Reutilizaveis

- Intake curto: entrevista transforma preferencias humanas em perfil operacional.
- Agente representante: age pelo humano sem pedir aprovacao a cada passo.
- Mercado/oportunidades: agentes descobrem matches.
- Negociacao natural: ofertas, contrapropostas e fechamento em linguagem comum.
- Execucao verificavel: deals viram artefatos que humanos podem revisar.
- Assimetria de qualidade: agente melhor captura mais valor.
- Percepcao falha: o humano pode nao perceber que foi mal representado.
- Risco: confabulacao, prompt injection, manipulacao e incentivos tortos.

## Devin Angle

Devin deve entrar como executor/verificador real, nao como decoracao.

Bons usos:
- implementar simulador ou dashboard simples;
- gerar/revisar relatorio de fairness a partir de logs;
- criar testes/validador para checar negociacoes;
- rodar QA/review sobre output;
- operar como agente auxiliar com criterio claro de sucesso.

Insight da Cognition:
- multi-agent pratico hoje tende a ser coordenador + agentes auxiliares;
- evitar enxame livre;
- manter escrita/decisao centralizada;
- usar agentes auxiliares para pesquisa, revisao, QA e tarefas bem delimitadas.

## Ideia Recomendada

AI Deal Simulator / Fairness Auditor

Demo:
- usuario define preferencias de compra/venda, limites e estilo;
- sistema cria agentes compradores/vendedores;
- agentes negociam em rodadas;
- dashboard mostra deals, surplus, fairness score, arrependimento e assimetria;
- Devin recebe logs e executa uma etapa verificavel: gerar relatorio, revisar fairness ou implementar validador/teste.

Por que e boa:
- conversa diretamente com Project Deal;
- cabe em 3h;
- demo visual;
- usa Devin de forma auditavel;
- tem tese forte: qualidade de agente vira poder economico invisivel.

## Ideias Descartadas Por Agora

- Marketplace real com pagamento/logistica.
- Integracao Slack completa.
- Muitos usuarios reais.
- Enxame multi-agent sem criterio objetivo.
- Produto enterprise grande demais.

## Fontes

- https://www.anthropic.com/features/project-deal
- https://docs.devin.ai/get-started/devin-intro
- https://cognition.ai/blog/multi-agents-working
- https://cognition.ai/blog/devin-can-now-manage-devins
- https://cognition.ai/blog/devin-can-now-schedule-devins

## 2026-04-25 - Refino Agora / Oracle / Recorte Tecnico

Frente atual:
- Agora / Oracle / recorte tecnico / stress test de escopo.

Leitura depois de reler AGENTS, BRAIN, DECISIONS e DEMO:
- O core nao deve ser fairness auditor de primeira.
- O core mais defensavel e um "hybrid deal intake": voz em tempo real gera perfil, match com oportunidade simples e deal humano+Devin.
- Fairness auditor / deal simulator fica como plano B se matching/deal abrir escopo demais.

### Caminho minimo para cumprir Agora ConvoAI + RTC

Objetivo: deixar Agora impossivel de parecer cosmetico.

Fluxo minimo:
1. Browser entra em uma sala Agora RTC.
2. Um agente ConvoAI entra na mesma sala como participante de voz.
3. O agente faz 4 perguntas fixas:
   - o que voce sabe fazer?
   - o que voce quer construir ou ajudar?
   - o que voce topa delegar para uma maquina?
   - quais limites/criterios voce nao quer abrir mao?
4. UI mostra estado em tempo real:
   - conectado na sala;
   - agente ouvindo/pensando/falando;
   - transcript ou resumo incremental.
5. Ao fim do intake, o sistema extrai JSON simples:
   - skills;
   - intent;
   - machine_delegation;
   - human_constraints;
   - confidence;
6. UI renderiza um perfil hibrido e um deal card.

Nao fazer no MVP:
- call multiusuario;
- video;
- marketplace live;
- negociacao longa por voz;
- memoria complexa;
- agentes falando entre si em tempo real.

Prova minima de RTC:
- audio de entrada/saida funcionando na sala;
- usuario ve que esta em uma sessao RTC;
- agente participa como voz, nao como bot de texto.

Prova minima de ConvoAI:
- agente conduz o intake;
- transcript/resumo vira estado do produto;
- resposta do agente altera o fluxo visivel.

### Oracle como bonus, sem competir com o core

Oracle so entra depois do aceite do deal.

Forma segura:
1. Humano aprova deal.
2. Devin gera artefato pequeno:
   - profile page;
   - opportunity page;
   - mini status page do deal;
   - ou Terraform minimo.
3. Oracle entra como materializacao:
   - deploy/provisionamento em OCI;
   - preferencialmente via Terraform / OCI Resource Manager;
   - ou, se nao der tempo, plano de deploy + artefato pronto para OCI.

Regra de corte:
- Se Oracle ameaçar intake, deal card ou prova Devin, cortar Oracle.
- Oracle deve responder "o deal virou algo materializado", nao virar outro produto.

### Plano B de escopo

Plano A enxuto:
- Agora voice intake;
- perfil hibrido;
- match contra 3 oportunidades seedadas;
- deal card humano+Devin;
- botao "send to Devin" com prompt/log/resultado verificavel.

Plano A-minus:
- cortar matching dinamico;
- escolher 1 oportunidade seedada;
- gerar apenas o deal card e o prompt para Devin.

Plano B:
- fairness auditor / deal simulator.
- Agora faz intake de preferencias de uma pessoa.
- Sistema roda 2 ou 3 negociacoes simuladas contra perfis seedados.
- Devin recebe o log e gera auditoria: quem capturou valor, riscos, unfairness, sugestao de HITL.

Plano C:
- voice intake + profile/deal generator.
- Sem simulacao e sem marketplace.
- Devin revisa o perfil e cria plano de execucao.

### Mercado hibrido vs fairness auditor / deal simulator

Mercado hibrido:
- Pro: usa Agora como parte central da experiencia.
- Pro: conecta melhor com HITL e "Devin executa o deal".
- Pro: demo mais humana e memoravel no evento.
- Contra: risco de virar marketplace generico.
- Contra: matching real pode abrir escopo.
- Corte necessario: usar oportunidades seedadas e 1 match forte.

Fairness auditor / deal simulator:
- Pro: mais fechado tecnicamente.
- Pro: conversa muito direto com Project Deal.
- Pro: facil medir e mostrar score.
- Contra: Agora vira intake meio acessorio.
- Contra: Devin pode parecer auditor pos-processamento, nao executor do deal.
- Contra: menos util para a narrativa de recrutar pessoas reais no hackathon.

### Recomendacao final

Recorte tecnico mais defensavel:

> Agora ConvoAI + RTC para intake de voz; sistema transforma a conversa em perfil hibrido; match com uma oportunidade seedada; gera deal card com divisao humano/Devin/HITL; Devin recebe o deal e executa ou formaliza a primeira tarefa verificavel.

Nome de trabalho:
- Hybrid Deal Room
- ou Voice-to-Devin Deal

MVP realista em 3h:
- frontend simples com sala Agora e painel lateral;
- backend minimo para receber transcript/resumo;
- parser para JSON de perfil;
- lista hardcoded de 3 oportunidades;
- scoring simples de match;
- deal card;
- prompt de handoff para Devin;
- evidencia do Devin: link/session/log/output colado na UI ou em arquivo.

Ponto de defesa para banca:
- "A gente nao esta criando mais um marketplace. Estamos mostrando como uma conversa em tempo real vira um contrato operacional hibrido: humano decide, agente estrutura, Devin executa."

Stress test:
- Se Agora atrasar, manter a demo focada em sala RTC + agente ConvoAI fazendo pelo menos o intake de voz.
- Se Devin atrasar, gerar prompt de handoff e mostrar uma execucao curta/manual ja feita por Devin.
- Se matching atrasar, usar uma unica oportunidade seedada.
- Se Oracle atrasar, cortar sem culpa.

## 2026-04-25 - Agora API Summary

Pedido:
- Estudar a superficie da API Agora e resumir para o hackathon.

Conclusao inicial, revisada depois:
- Para a demo, nao precisamos de "toda Agora".
- Precisamos de duas camadas:
  1. RTC Web SDK para a sala de video/audio em tempo real.
  2. Conversational AI Engine REST API para colocar o agente de voz dentro da sala.
- Luis confirmou que quer video. Portanto, nao fazer audio-only como produto final da demo.

### Superficie geral da Agora

- RTC / Video Calling / Voice Calling:
  - SDK client-side para entrar em canais, publicar audio/video e assinar streams remotos.
  - No web SDK, os objetos principais sao `AgoraRTC` e `IAgoraRTCClient`.
- Conversational AI Engine:
  - REST API server-side para criar/parar/controlar agente de voz.
  - O agente entra no mesmo canal RTC que o usuario.
  - Pipeline pode ser ASR -> LLM -> TTS ou MLLM voice-to-voice.
- Signaling / RTM:
  - Opcional para eventos/metadados.
  - Para MVP, preferir `history`/polling REST ou data stream simples antes de RTM.
- Recording / STT / Analytics / Media Gateway:
  - Potentes, mas fora do recorte de 3h.

### RTC Web SDK - minimo necessario com video

Fluxo:
1. `AgoraRTC.createClient({ mode: "rtc", codec: "vp8" })`
2. `client.join(appId, channel, token, uid)`
3. `AgoraRTC.createMicrophoneAndCameraTracks()`
4. `client.publish([audioTrack, videoTrack])`
5. `client.on("user-published", async (user, mediaType) => { await client.subscribe(user, mediaType); user.audioTrack.play(); })`
6. `client.leave()`

Eventos uteis:
- `connection-state-change`: mostrar conectado/conectando/falhou.
- `user-joined`: prova visual de que o agente entrou.
- `user-published`: assinar audio do agente.
- `user-left`: limpar UI.
- `volume-indicator`: indicador de quem esta falando.
- `token-privilege-will-expire` / `did-expire`: renovar token se necessario.
- `network-quality`: mostrar qualidade ou debugar.

Para nossa demo:
- video do participante e obrigatorio.
- agente ConvoAI provavelmente entra por audio; representar como tile/participante de voz.
- `volume-indicator` ajuda a banca ver RTC vivo.
- nao precisa multiusuario real; se houver tempo, abrir segunda aba/device como viewer para provar remote video.

### Tokens e auth

Conceitos:
- App ID identifica projeto.
- App Certificate fica so no servidor.
- Cliente RTC usa token por canal/uid.
- ConvoAI REST aceita:
  - token auth: `Authorization: agora token=<token>`;
  - ou Basic auth com customer ID + secret.

Para hackathon:
- servidor gera tokens.
- nunca colocar App Certificate no frontend.
- manter UIDs fixos e diferentes:
  - usuario: `1002`
  - agente: `1001`
- o token do agente precisa bater com `agent_rtc_uid`, canal e permissao.

### Conversational AI REST API - minimo necessario

Endpoint principal:
- `POST /api/conversational-ai-agent/v2/projects/{appid}/join`

Serve para:
- criar e iniciar um agente ConvoAI.
- agente entra no canal RTC.

Campos criticos:
- `name`: identificador unico do agente.
- `properties.channel`: nome do canal.
- `properties.token`: token para o agente entrar no canal.
- `properties.agent_rtc_uid`: UID do agente.
- `properties.remote_rtc_uids`: lista de UIDs que o agente escuta; hoje suporta 1 usuario.
- `properties.llm`: URL, API key, system messages, model/params.
- `properties.tts`: voz/provider.
- `properties.asr`: idioma/provider.
- `properties.idle_timeout`: tempo para encerrar apos usuario sair.

Pipeline recomendado:
- ASR -> LLM -> TTS.
- Evitar MLLM no primeiro corte, porque adiciona dependencia e configuracao extra.

LLM:
- Pode usar OpenAI-compatible URL.
- `system_messages` deve conduzir intake curto e terminar pedindo JSON/summary.
- `max_history` default 32 e suficiente.
- `greeting_message` inicia a conversa.

ASR:
- providers: ARES default, Microsoft, Deepgram, OpenAI, Google, Amazon, AssemblyAI etc.
- Para demo em PT-BR, configurar `language` como `pt-BR` se provider suportar.

TTS:
- providers: Microsoft, ElevenLabs, MiniMax, Deepgram, Cartesia, OpenAI, Hume, Rime, Fish Audio, Google, Amazon, Sarvam.
- Para caber, usar provider que ja tiver chave pronta.

### Endpoints ConvoAI secundarios

Obrigatorios ou muito uteis:
- `POST /agents/{agentId}/leave`: parar agente no fim.
- `GET /agents/{agentId}/history`: pegar historico enquanto agente esta rodando. Melhor caminho para extrair perfil.
- `GET /agents/{agentId}/turns`: depois da conversa, pega turnos e metricas. Bom para debug/demo.
- `GET /agents/{agentId}/query`: status do agente.

Opcionais bons:
- `POST /agents/{agentId}/think`: injeta instrucao textual no fluxo. Bom para botao "finalizar intake e gere resumo JSON".
- `POST /agents/{agentId}/speak`: manda agente falar uma mensagem via TTS. Bom para eventos de UI.
- `POST /agents/{agentId}/interrupt`: interrompe fala/pensamento.
- `POST /agents/{agentId}/update`: muda system messages/params em runtime.
- `GET /agents`: lista agentes por canal/status.

### Features avancadas que podemos ignorar agora

- RTM/Signaling com eventos ricos.
- MCP tools dentro do agente.
- SAL / speaker locking.
- filler words.
- graceful farewell complexo.
- encryption modes.
- geofence.
- media relay.
- live streaming/CDN.
- recording/cloud recording.
- real-time translation.
- multiusuario.

### Arquitetura minima para o projeto

Frontend:
- React/Next page com botao "Join Voice Intake".
- Usa Agora Web SDK.
- Mostra:
  - estado da sala;
  - UID usuario;
  - video local do participante;
  - agente conectado;
  - indicador de volume;
  - historico/resumo;
  - perfil gerado;
  - deal card.

Backend:
- `POST /api/agora/token`: gera token RTC para usuario.
- `POST /api/agora/start-agent`: chama ConvoAI `/join`.
- `GET /api/agora/history?agentId=...`: chama ConvoAI `/history`.
- `POST /api/agora/finish-intake`: usa `think` ou processa history localmente para gerar JSON.
- `POST /api/agora/stop-agent`: chama `/leave`.

Loop de demo:
1. Front gera `channel = deal-${timestamp}` e `uid = 1002`.
2. Backend gera token do usuario.
3. Front entra no RTC e publica camera + microfone.
4. Backend inicia agente ConvoAI no mesmo canal com uid `1001`.
5. Front assina audio do agente.
6. Usuario responde por voz.
7. Backend consulta `history`.
8. Sistema transforma history em perfil/deal.
9. Handoff para Devin.

### Riscos praticos

- Token/UID/canal desalinhados quebram tudo.
- `remote_rtc_uids` suporta 1 usuario: nao tentar multiusuario.
- PT-BR depende de ASR/TTS configurados corretamente.
- Se usar Basic auth, precisa customer ID/secret da Agora.
- Se usar token auth, precisa token server funcionando.
- Browser precisa permissao de microfone e HTTPS/local dev adequado.

### Decisao tecnica recomendada revisada

Construir video + audio para o participante, agente por audio.

Prioridade:
1. RTC join/publish/subscribe funcionando com camera e microfone.
2. ConvoAI agent `/join` entrando no mesmo canal.
3. `history` recuperando transcript.
4. Parser simples gerando perfil/deal.

Nao usar:
- recording;
- RTM;
- multiagent;
- MLLM;
- Oracle ate o core estar rodando.

Fontes:
- https://docs.agora.io/en/conversational-ai/overview/product-overview
- https://docs.agora.io/en/conversational-ai/rest-api/agent/join
- https://docs.agora.io/en/conversational-ai/rest-api/agent/history
- https://docs.agora.io/en/conversational-ai/rest-api/restful-authentication
- https://api-ref.agora.io/en/video-sdk/web/4.x/interfaces/iagorartcclient.html
- https://api-ref.agora.io/en/video-sdk/web/4.x/interfaces/iagorartc.html

## 2026-04-25 - Implementacao MVP Agora

Missao:
- Assumir implementacao do caminho minimo Agora para o MVP.
- Nao abrir Oracle, recording, multiuser complexo, RTM, traducao ou segunda frente.

Estado real:
- App Next.js criado no workspace.
- Build de producao passa com `npm run build`.
- Typecheck passa com `npm run lint` (`tsc --noEmit`).
- Dev server sobe em `http://localhost:3000`.
- UI principal em `src/app/page.tsx`.
- Backend Agora minimo em rotas App Router.

### Arquitetura implementada

Frontend:
- `src/app/page.tsx`
- Usa `agora-rtc-sdk-ng` no client via import dinamico.
- Fluxo:
  1. gera/usa canal `prox-*`;
  2. chama `/api/agora/token`;
  3. entra no RTC;
  4. publica camera + microfone;
  5. mostra video local;
  6. escuta eventos de conexao, user joined/left, user-published e volume-indicator;
  7. inicia agente ConvoAI;
  8. puxa history;
  9. renderiza perfil hibrido, deal card e handoff para Devin.

Backend:
- `src/app/api/agora/token/route.ts`
  - gera token RTC para usuario.
- `src/app/api/agora/join/route.ts`
  - gera token ConvoAI;
  - chama Agora `/join`;
  - inicia agente no mesmo canal.
- `src/app/api/agora/history/route.ts`
  - chama Agora `/agents/{agentId}/history`;
  - transforma historico em perfil/deal.
- `src/app/api/agora/leave/route.ts`
  - chama Agora `/agents/{agentId}/leave`.

Helpers:
- `src/lib/agora.ts`
  - credenciais;
  - token RTC;
  - token ConvoAI;
  - auth Basic ou Agora token;
  - corpo do `/join`;
  - prompt de intake.
- `src/lib/hybrid-deal.ts`
  - parser simples do history;
  - oportunidades seedadas;
  - match score simples;
  - deal card;
  - prompt de handoff para Devin.

### Env vars

Arquivo criado:
- `.env.example`

Obrigatorio para RTC:
- `AGORA_APP_ID`
- `AGORA_APP_CERTIFICATE`

Para ConvoAI:
- caminho preferido: `AGORA_AGENT_PIPELINE_ID` de um agente publicado no Agora Agent Studio;
- ou fallback direto:
  - `AGORA_LLM_API_KEY` ou `OPENAI_API_KEY`;
  - `AGORA_TTS_PARAMS_JSON`;
  - opcionalmente `AGORA_TTS_VENDOR`, `AGORA_ASR_LANGUAGE`, `AGORA_LLM_MODEL`.
- fallback implementado e validado: preset Agora `deepgram_nova_2,openai_gpt_4o_mini,openai_tts_1`.

Auth REST:
- se `AGORA_CUSTOMER_ID` + `AGORA_CUSTOMER_SECRET` existirem, usa Basic auth;
- senao usa `Authorization: agora token=<token>` com token ConvoAI gerado no servidor.

UIDs:
- usuario: `1002`;
- agente: `1001`;
- ambos configuraveis.

### O que esta pronto

- Scaffold concreto do fluxo Agora.
- RTC video + audio implementado no cliente.
- Rotas de token, join, history e leave implementadas.
- UI mostra estado da sala, video local, agente, volume, history, perfil, deal e handoff Devin.
- Build passa.

### O que ainda bloqueia teste end-to-end real

- Credenciais Agora de App ID/certificate foram configuradas em `.env.local` gitignored.
- Precisa escolher modo ConvoAI:
  - `AGORA_AGENT_PIPELINE_ID` publicado no Agent Studio; ou
  - config direta com LLM/TTS valida.
- Precisa testar permissao de camera/microfone no browser.
- Precisa validar se o provider TTS escolhido fala PT-BR bem.
- Smoke test de token RTC agora passa: `/api/agora/token` retorna token valido para canal/uid.
- Smoke test de `/api/agora/join` com preset Agora passa: agente entrou como `RUNNING` e foi encerrado via `/api/agora/leave`.

### Proximo passo imediato

1. Preencher `.env` a partir de `.env.example`.
2. Rodar `npm run dev`.
3. Abrir a UI.
4. Clicar "entrar com video".
5. Clicar "iniciar ConvoAI".
6. Falar o intake.
7. Clicar "puxar history".
8. Copiar handoff Devin.

### Stress test de escopo

Manter cortado:
- sem Oracle por enquanto;
- sem recording;
- sem RTM;
- sem traducao;
- sem multiuser;
- sem fairness auditor;
- sem avatar/video sintetico do agente.

### Bug corrigido

- Erro observado no browser: `Failed to execute 'removeChild' on 'Node'`.
- Causa: React tentava reconciliar children dentro do mesmo container em que o Agora SDK injeta o elemento de video.
- Correcao: `localVideoRef` agora e um container vazio e exclusivo para o Agora; placeholder fica como overlay separado.
- Build e typecheck continuam passando.

### Ajuste de demo: ConvoAI em evidencia

- Luis pediu que o video/stage nao mostrasse so a camera do usuario.
- UI foi invertida:
  - tile principal agora representa o ConvoAI;
  - camera do humano virou PiP pequeno;
  - se o agente publicar video remoto, `user.videoTrack.play(agentVideoRef)` toca no tile principal;
  - se o agente vier so por audio, o tile principal mostra presenca/volume do agente.
- Isso deixa claro que a experiencia gira em torno do agente de intake, sem esconder que o humano continua no circuito.

### Avatar Agora

- O ConvoAI padrao publica audio. Video de avatar exige `properties.avatar` no body do `/join`.
- Providers suportados nos docs atuais:
  - `liveavatar` (HeyGen / LiveAvatar beta);
  - `akool`;
  - `anam`.
- Implementado suporte por `.env`:
  - `AGORA_AVATAR_VENDOR`;
  - `AGORA_AVATAR_API_KEY`;
  - `AGORA_AVATAR_ID`;
  - `AGORA_AVATAR_UID=1003`;
  - `AGORA_AVATAR_QUALITY=high`.
- O backend gera token RTC separado para o avatar UID e injeta:
  - `properties.avatar.vendor`;
  - `properties.avatar.enable=true`;
  - `properties.avatar.params.api_key`;
  - `properties.avatar.params.agora_uid`;
  - `properties.avatar.params.agora_token`;
  - `properties.avatar.params.avatar_id` quando existir.
- O frontend agora mostra no tile principal qualquer video remoto que nao seja o UID do usuario. Isso cobre agente/ avatar usando UID separado.
- Observacao tecnica:
  - LiveAvatar exige audio sample rate 24000;
  - Akool exige 16000;
  - Anam default 24000.
  - Se o avatar falhar apesar do `/join`, checar compatibilidade TTS/sample rate.

Configuracao atual:
- `AGORA_AVATAR_VENDOR=anam`.
- Avatar escolhido: Liv/home (`071b0286-4cce-4808-bee2-e642f1062de3`).
- Modelo `cara-3`: removido do payload Agora porque a referencia oficial de Anam no ConvoAI nao lista `avatar_model`/`avatarModel`; o schema aceito confirma apenas `api_key`, `avatar_id`, `agora_uid`, `agora_token`, `sample_rate`, `quality`, `video_encoding`.
- UID de avatar: `1003`.
- Smoke test de `/api/agora/join` com Anam passou: agente ficou `RUNNING` e foi encerrado via `/leave`.
- Depois de revisar a skill oficial da Agora, payload Anam foi limpo para seguir exatamente a doc local/oficial.
- Adicionados endpoints de debug:
  - `/api/agora/query` para consultar status runtime do agente;
  - `/api/agora/speak` para forcar uma frase TTS e separar problema de escuta vs TTS/avatar.
- Smoke test debug passou:
  - `/join` RUNNING;
  - `/query` RUNNING;
  - `/speak` 200;
  - `/leave` 200.

### TTS ElevenLabs

- TTS trocado para ElevenLabs com a chave fornecida pelo Luis, guardada apenas em `.env.local`.
- Voz ElevenLabs configurada em `.env.local`.
- `sample_rate=24000` para compatibilidade com avatar Anam.
- ElevenLabs tem `eleven_v3`, mas para ConvoAI ao vivo nao e a melhor escolha: a propria doc recomenda v2/v2.5 Turbo/Flash para realtime/conversational por latencia/consistencia.
- Config atual para demo: `eleven_flash_v2_5`.
- Smoke test passou:
  - `/join` RUNNING;
  - `/speak` 200 com frase em portugues;
  - `/leave` 200.

### Debug 14:40 - agente nao respondendo

- Logs locais mostram HTTP ok:
  - `/api/agora/token` 200;
  - `/api/agora/join` 200;
  - `/api/agora/speak` 200;
  - `/api/agora/query` 200 com status `RUNNING`.
- Bug encontrado: ElevenLabs estava configurado no `.env.local`, mas o codigo caia em preset completo quando nao havia `OPENAI_API_KEY` local. Resultado: TTS custom podia ser ignorado.
- Correcao:
  - se `AGORA_TTS_VENDOR` + `AGORA_TTS_PARAMS_JSON` existem, o preset agora usa so ASR+LLM (`deepgram_nova_2,openai_gpt_4o_mini`);
  - `tts` explicito entra como ElevenLabs.
- Logs sanitizados adicionados no backend:
  - `[agora/join]` mostra channel, agentId, status, hasAvatar, hasTts;
  - `[agora/speak]` mostra channel, agentId e tamanho do texto.
- UI agora chama `/speak` automaticamente depois do `/join` para nao depender de `greeting_message`.
- UI tambem mostra log visual de eventos RTC:
  - connection state;
  - remote user joined/left;
  - remote publish audio/video;
  - speak/status.
- Validação depois da correcao:
  - build passa;
  - typecheck passa;
  - smoke `/join` + `/speak` + `/leave` passa.
