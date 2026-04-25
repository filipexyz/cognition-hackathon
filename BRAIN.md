# Cognition Hackathon Brain

Use este arquivo como memória viva do projeto.

Registre aqui:
- tese atual
- hipóteses promissoras
- referências externas úteis
- encaixe de Devin / Agora / HITL
- learnings que não podem se perder no chat

Resumo atual:
- nome/tese: `prox.city`
- ideia: sistema operacional de relacionamentos humanos com agentes ao redor
- tese central: `prox.city` centraliza pessoas, contexto e ação para que agentes possam operar relacionamentos sem perder o humano de vista
- Agora: intake por voz + experiência em tempo real
- Devin: sintetiza perfil, formaliza o deal e executa a parte maquínica
- HITL: aprovação do perfil, do match, do plano e do output

## Tese prox.city

`prox.city` não é uma cidade de agentes. É uma cidade de pessoas.

O centro do produto é o humano:
- quem é a pessoa
- por quais canais ela aparece
- em quais chats e grupos ela participa
- qual contexto ela carrega
- quais intenções, pendências e oportunidades existem ao redor dela

Os agentes entram depois, como camada de execução e representação.

Modelo mental:

```text
human -> contacts/identities -> chats/sessions -> opportunities -> agents/actions
```

Frase aprovada:

**prox.city centraliza pessoas, contexto e ação para que agentes possam operar relacionamentos sem perder o humano de vista.**

Implicação prática:
- começar por identidade, contexto humano e relação
- evitar vender como "agent platform" genérica
- mostrar agentes como operadores ao redor dos humanos
- preservar human-in-the-loop como diferencial, não como obstáculo

## Contexto do evento

- competição: 11h às 15h
- submissão: até 15h
- top 5 apresentam no palco por 3 minutos
- critérios centrais: qualidade técnica, apresentação visual e impacto/originalidade
- projetos elegíveis precisam usar Devin ou Windsurf
- a trilha Agora exige ConvoAI + RTC funcionando
- a trilha Oracle é opcional e pode gerar bônus/oportunidade extra

## Evidência real de dor

Caso concreto trazido em conversa no evento:

- comunidade com mais de 500 mulheres
- necessidade recorrente de encontrar pessoas por skill/interesse, ex: Java, design, voluntariado, palestra, collab
- operação atual é manual:
  - pergunta em grupo
  - Google Form
  - memória da líder da comunidade
  - busca manual no LinkedIn para confirmar perfil

Dor explícita:
- "como eu acho, dentro de 500 pessoas, quem gosta de Java, quem quer melhorar em Java, quem quer palestrar em Java?"
- hoje isso depende de pesquisa manual, memória imperfeita e consulta externa

Leitura:
- isso valida fortemente a tese de orquestração/matching
- mostra que o problema existe antes mesmo do "mercado aberto"
- existe um wedge forte em comunidades, redes semi-fechadas e grupos onde já existe confiança parcial

## Wedge recomendado

Em vez de começar com "marketplace infinito", o primeiro wedge pode ser:

- comunidades
- redes semi-fechadas
- hubs de talentos
- grupos que já possuem pessoas, mas não têm grafo de capacidade/interesse organizado

O valor vira:
- descobrir quem é bom em quê
- descobrir quem quer participar de quê
- formar times e collabs mais rápido
- reduzir a dependência de memória humana e planilhas/forms manuais

## Contra-sinal útil: empresa média com ponto focal técnico

Conversa com operador de empresa com time distribuído:

- Brasil: 1 pessoa
- vendas/infra/atendimento nos EUA
- P&D na China
- coordenação atual via Slack + reuniões
- quando surge demanda, ele aciona um dev focal que resolve ou escala internamente

Insight:
- para esse caso, a dor de "tempo até achar a pessoa certa" não é tão alta
- o operador já tem um ponto focal técnico confiável
- ele nem enxerga a complexidade interna do escalonamento porque alguém absorve isso por ele

Leitura:
- vender primeiro para empresas médias com owner técnico claro talvez não seja o wedge inicial mais forte
- a dor parece mais forte em:
  - comunidades
  - redes semi-fechadas
  - grupos com muitas pessoas e pouca visibilidade de skill/interesse
  - mercados externos de prestadores

## Modelo econômico / referências

Feedback importante:
- olhar referências como GetNinjas, Fiverr e similares
- entender bem o mecanismo econômico que faz oferta e demanda entrarem na plataforma
- considerar módulos diferentes:
  - gestão de comunidade
  - gigs / trabalhos pontuais
  - descoberta de especialistas

Pergunta estratégica aberta:
- o wedge inicial é comunidade/rede fechada
- mas o modelo futuro pode abrir para marketplace externo por módulos

## Meta-desenvolvimento

Hipótese forte:

- fazer um protótipo utilizável cedo
- entrevistar pessoas reais no evento
- gerar perfis reais
- usar o próprio sistema para encontrar humanos que possam aprimorar a ideia
- "contratar" essas pessoas no fluxo do produto
- usar Devin para executar a parte maquínica dessa melhoria

Valor disso:
- validação real em vez de pitch abstrato
- demo mais memorável
- narrativa forte: o produto foi usado para melhorar ele mesmo durante o hackathon

Restrição:
- manter o recorte mínimo
- não virar plataforma completa
- pensar em 3 a 5 pessoas, 1 match forte e 1 execução real

## Oracle — encaixe recomendado

Melhor leitura da Oracle para esta ideia:

- não usar Oracle como centro do produto
- usar Oracle como **camada de materialização**

Fluxo sugerido:
- humano aprova o deal
- Devin gera ou ajusta o artefato
- o artefato vai para GitHub
- Terraform / OCI Resource Manager faz o deploy ou provisionamento

Isso conversa bem com o material de apoio:
- `Devin -> GitHub -> OCI Resource Manager -> Terraform -> infra na OCI`

Uso mais seguro no nosso contexto:
- deploy da profile page ou opportunity page
- ou deploy de um micro-serviço/status page do próprio produto

Regra:
- Oracle deve reforçar a prova de execução do Devin
- se aumentar muito o escopo, cortar

## Coaching de pitch

Aprendizado importante:

- o pitch pode ser sustentado quase todo em cima de uma estrutura 1-2-3
- problema
- opções atuais
- solução

Pontos fortes dessa estrutura:
- simples
- memorável
- ajuda a não se perder no palco
- permite encaixar depois o fluxo do produto

Outro aprendizado:
- ao citar Oracle e Cognition, explicar por que entram
- não só listar o logo

## Corte alternativo de emergência

Se o mercado de oportunidades híbridas abrir escopo demais, existe um corte alternativo mais estreito:

- fairness auditor / deal simulator
- intake
- rodadas simuladas de negociação
- score/report
- handoff do log para o Devin

Leitura:
- esse corte é mais defensável tecnicamente e mais fácil de fechar rápido
- mas é menos ambicioso e menos memorável do que o mercado híbrido com execução real
- usar apenas se o fluxo principal começar a ficar grande demais para a janela do hackathon
