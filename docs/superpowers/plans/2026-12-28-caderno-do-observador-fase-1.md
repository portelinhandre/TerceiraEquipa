# Caderno do observador, fase 1: plano

> Execução: na própria sessão, tarefa a tarefa, com testes antes do código (superpowers:executing-plans).

**Objetivo:** página `observador.html`, dentro da plataforma, com folha impressa, passagem rápida dos lances, sugestão de nota, mensagens e tópicos da reunião.

**Arquitetura:** página estática à parte. As regras e os textos são funções puras, sem ecrã, testadas com o Node; um terceiro ficheiro trata do ecrã e do armazenamento. A página principal só ganha duas ligações.

**Tecnologia:** HTML, CSS e JavaScript sem dependências; `node --test`; Playwright só para testar.

**Desenho:** `docs/superpowers/specs/2026-12-28-caderno-do-observador-design.md`

## Fora desta fase

Relatório (fase 2, precisa do PDF). Registo por toques e ficheiro com palavra-passe (fase 3).

## Regras para todas as tarefas

- Português de Portugal, tratamento por tu, linguagem simples.
- Nada sai do aparelho: a CSP só permite o próprio site e os tipos de letra. Sem estilos nem código dentro do HTML.
- A nota nunca aparece na reunião. Nomes reais nunca entram em exemplos.
- Alvos de toque de 44 px; sem deslocamento horizontal a 360 px; tema claro e escuro.
- Depois de mudar CSS ou JS, correr `python3 ferramentas/versoes.py`.

## Situações a não esquecer

1. Linha da folha mal escrita: o texto fica na caixa, com o motivo.
2. Várias linhas coladas, umas certas e outras não: entram as certas e ficam as outras.
3. Fora de jogo errado sem dizer o que estava em causa: fica por decidir e não mexe na nota.
4. Nota escolhida e lances alterados depois: a nota mantém-se e aparece o aviso.
5. Armazenamento cheio ou bloqueado: aviso imediato e visível.

## Dados

- **Jogo:** `{id, prova, numero, jornada, casa, fora, data, hora, campo, cat, nomes:{A,AA1,AA2}, obs, res, fim, dif:[0,0], mot:[[],[]], ed:{A,AA1,AA2}, nota:{A:{v,sug}}, ev:[], nx}`
- **Lance:** `{id, m, ex, c, cap, q, d, n, e, t, o, r, k}`. `c`: PP CA CA2 CV FJ GOLO OUTR ASP. `q`: A AA1 AA2. `d`: c (certa), e (errada), r (rever). `o`: om (por exibir) ou in (mal exibido). `r`: golo, falhou, ataque. `k`: conta para a nota.

### Tarefa 1: regras da nota e leitura das linhas

**Ficheiros:** `observador-regras.js` (expõe `globalThis.OBS`), `ferramentas/testes/observador.test.js`

**Produz:** `novoJogo(dados)`, `novoLance(jogo, dados)`, `calc(jogo, q, semErro)` → `{v, passos:[{lance, titulo, regra, v, opcao}], relevantes, cond}`, `notaFinal(jogo, q)`, `pendente(lance)`, `lerLinha(texto)` → `{lance}` ou `{erro}`, `ordem(jogo)`, `descreve(lance)`, `ESC`, `CAP`, `COD`, `n2(v)`.

- [x] Testes: cada linha da secção "Sugestão de nota" do desenho, com as notas exatas; dificuldades combinadas; categorias; erro de direito; as linhas de exemplo da folha
- [x] Ver falhar, escrever as regras, ver passar, guardar

### Tarefa 2: mensagens e reunião

**Ficheiros:** `observador-textos.js` (acrescenta a `OBS`), o mesmo ficheiro de testes

**Produz:** `mensagens(jogo)` → `{notas, lances}`, `reuniao(jogo)` → texto, `prazos(jogo)` → `{sms, rel}` em datas, ou `null`.

- [x] Testes: formato exato do guia, nota condicionada, `SLC`, códigos, reunião sem nota, prazo depois da meia-noite
- [x] Ver falhar, escrever, ver passar, guardar

### Tarefa 3: página

**Ficheiros:** `observador.html`, `observador.css`, `observador.js`, `ferramentas/testes/observador-ecra.js`

Endereços: `#` lista, `#novo` (aceita os dados do jogo), `#j/<id>/<lances|aspetos|nota|mensagens|reuniao|folha|dados>`. Guarda em `localStorage`, uma chave `observador:<id>` por jogo.

- [x] Teste no navegador: criar jogo, passar linhas, corrigir, apagar e anular, nota, mensagens, reunião, recarregar, armazenamento bloqueado, 360 px, folha numa só página A4
- [x] Escrever a página até passar, ver o aspeto, guardar

### Tarefa 4: ligação à plataforma

**Ficheiros:** `index.html` (secção no início e botão na página do jogo), `sw.js`, `ferramentas/versoes.py`, `README.md`, `ferramentas/INSTRUCOES.md`

- [x] Teste no navegador: do início e do jogo chega-se ao caderno com os dados preenchidos; abre sem rede
- [x] Ligar, correr `versoes.py --ver`, guardar e enviar para o ramo
