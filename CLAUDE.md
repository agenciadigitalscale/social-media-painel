# CLAUDE.md — DS HUB (React + Cloudflare)
**Digital Scale · Agência de Marketing Digital**

---

## Visão Geral

Painel operacional completo (**DS HUB**) para a equipe da Digital Scale gerenciar 17 clientes de social media — agendamentos, status de publicação, portal do cliente, IA, financeiro, campanhas pagas, design e gravações.

**Stack:**
- Frontend: React 18 + TypeScript + Vite + MUI v6
- Backend: Cloudflare Pages Functions (Workers)
- Banco: Cloudflare D1 (SQLite no edge)
- Deploy: GitHub → Cloudflare Pages (auto-deploy no push)
- Roteamento: **match manual de `window.location.pathname` em `main.tsx`**, 7 rotas
  (detalhe na seção F). **Não há router nenhum no projeto** — o `react-router-dom` saiu
  do `package.json` em 2026-08-14: não era importado em nenhum arquivo de `src/` e
  arrastava 3 CVEs de open redirect para as dependências de produção
- PWA: Service Worker em `/public/sw.js` — offline + push notifications 7h
- Drag-and-drop: `@dnd-kit/core` + `@dnd-kit/utilities`
- Exportação visual: `html-to-image`

---

## ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
## DESIGN SYSTEM — DS HUB
## ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

> 🟠 **IDENTIDADE LARANJA (2026-09-28) — ESTA NOTA VALE MAIS QUE O RESTO DESTA SEÇÃO.**
> Por decisão do dono, o painel voltou para a identidade da agência — a **mesma do
> Painel de Tráfego (`../painel-facebook`) e da capa (splash)**: fundo grafite
> neutro `#090A0D`, cards `#101217`, bordas `#292D36`, texto `#F7F7F5`/`#9298A5`,
> acento **laranja `#FF7A00`** e segundo acento **amarelo `#FFD400`**. O azul/ciano
> de 2026-07-15 **saiu** — não reintroduzir.
>
> O texto abaixo desta nota ainda descreve o sistema azul em muitos trechos (hex,
> exemplos). **A fonte da verdade é `src/theme.ts`**; onde o texto disser "azul",
> leia "laranja" (`DS.accent`), e onde disser "ciano", leia "amarelo" (`DS.cyan`).
>
> **Quatro armadilhas** para quem chega agora:
> 1. **Texto sobre laranja/amarelo é ESCURO — `DS.onAccent` (`#120B05`)**, nunca branco.
>    Branco sobre `#FF7A00` dá 2,6:1 e reprova na WCAG. Vale para botão, badge, chip,
>    avatar e qualquer `ctaGradient()`.
> 2. **Laranja agora é MARCA, não alerta.** `DS.alert` virou `#FF5F6D` e `DS.amber`
>    virou `#FFB52E` — alerta com a cor do botão principal confundiria.
> 3. **Cores de STATUS não mudaram** (`STATUS_CONFIG` em `types.ts`: "Em produção" azul,
>    "Revisão" ciano…). São semânticas, não de marca. Idem `DS.blue` (info).
> 4. **Cards/paper/input são sólidos, sem blur.** Blur só em dialog/drawer/menu/tooltip/bottom-nav.
>
> Histórico: 2026-07-15 o painel tinha ido de laranja para "SaaS premium azul/ciano";
> 2026-09-28 voltou ao laranja para ter uma identidade só com o Painel de Tráfego.
>
> **Painel SÓBRIO (2026-09-28, mesmo dia):** a paleta é só grafite + laranja/amarelo +
> as cores de status do painel-facebook (verde ativo, âmbar pendente, vermelho problema,
> cinza inativo). Nada de roxo, rosa, azul ou arco-íris:
> - `DS.purple/purpleSoft/pink/violet/blue/blueSoft` viraram cinza claro `#C8CED8` —
>   quem diferencia área/categoria é o ícone e o rótulo, não a cor.
> - `STATUS_CONFIG`: a fazer cinza · produção laranja · revisão amarelo · p/ enviar
>   cinza-claro · enviado âmbar · aprovado/publicado/pronto verde · ajuste vermelho.
> - Equipe (`NAME_MAP`): liderança laranja, demais cinza. Avatar de CLIENTE é neutro
>   (iniciais); cor de cliente só da `CLIENT_PALETTE` (`src/lib/brandColors.ts`), e cor
>   antiga salva fora dela aparece laranja (tradução na exibição, dado intacto).
> - **Sem degradê e sem brilho (2026-09-29, pedido do dono: "muito colorido").**
>   `ctaGradient()` devolve o laranja LISO (o nome ficou para não mexer em 37 chamadas);
>   saíram o fundo animado de bolhas do App, os degradês de cartão das telas ativas, os
>   brilhos (`boxShadow 0 0 Npx cor`) e as barras de rolagem laranja (agora cinza).
>   **Onde vai cor:** laranja = marca/ação (botão principal, item ativo, seleção);
>   vermelho = atraso/problema; verde = concluído; o resto é grafite/cinza. Número
>   grande é branco; rótulo de seção é `DS.t3`; pílula de tipo (Reel/Post) é cinza.
>   Etapas: a fazer cinza · produção laranja · revisão cinza-claro · enviado âmbar ·
>   aprovado/cliente ok/programado/publicado verde · ajuste vermelho (sem amarelo).
> - **Emoji vira ícone monocromático** pela fonte **Noto Emoji** (Google Fonts), logo
>   depois da Inter na pilha de fontes, + `font-variant-emoji: text`. O `U+FE0F` (que
>   força emoji colorido) foi tirado do texto de UI — **não** das mensagens de WhatsApp
>   nem dos prompts da IA. Ao escrever emoji novo em tela, não usar `U+FE0F`.

> ⚫ **ESTÉTICA DA PROPOSTA (2026-10-02) — vale sobre a nota laranja acima no que diverge.**
> A pedido do dono, o painel copia o visual de `proposta-c1d.pages.dev`: fundo **preto puro**
> (`DS.bg`/`bgSidebar` `#000000`), superfícies e bordas **quentes** (`surface #0E0C0A`,
> `surfaceAlt #15120F`, `border #2A221C`), texto quente (`t1 #F4F1EC`, `t2 #A8A09A`).
> **Títulos em Anton** (`DS.fontDisplay`, caixa alta, peso 400): título da aba no cabeçalho,
> `PageHero`, Dashboard, nome do cliente, Bom dia. Corpo segue Inter. Laranja só em destaque
> (kicker acima do título, ação, item ativo). O **foguete** da Proposta virou
> `shared/ui/Foguete.tsx` (SVG, chama tremulando) ao lado do título da aba.

### Identidade Visual

O DS HUB segue uma estética **"SaaS premium"**: fundo azul-quase-preto, acento principal
em **azul (#3B82F6)** com **ciano (#06B6D4)** de apoio, superfícies limpas e sólidas,
tipografia Inter densa. Aparência de produto comercializável — nada genérico.

**Princípios:**
- Dark-first: nunca fundo branco ou claro
- **Azul como acento principal**; ciano de apoio; roxo (#7C5CFC) categórico
- Verde para sucesso; vermelho para erro/crítico; **laranja/âmbar SÓ para alerta/pendência/prazo**
- Superfícies sólidas e limpas (cards `#0A1120`); blur reservado a elementos elevados (dialog, menu, tooltip, drawer)
- Bordas sutis: `#1A2940` ou `rgba(148,163,184,0.12)`, nunca sólidas brancas
- Hover com `translateY(-1px)` ou `brightness(1.06)` — nunca flashes bruscos
- `transition: all 0.18s ease` como padrão universal

---

### Paleta de Cores

#### Cores Base (tokens `DS` em `src/theme.ts`)
| Token | Valor | Uso |
|---|---|---|
| `DS.bg` | `#050912` | Fundo da página |
| `DS.bgSidebar` | `#060A13` | Fundo da sidebar |
| `DS.surface` | `#0A1120` | Cards, Paper |
| `DS.surfaceAlt` | `#0D1728` | Superfície secundária, header |
| `DS.field` | `#0B1322` | Fundo de inputs |
| `DS.border` | `#1A2940` | Borda principal |
| `DS.borderSoft` | `rgba(148,163,184,0.12)` | Borda suave |

#### Cores de Marca (agora azul/ciano)
| Token | Valor | Uso |
|---|---|---|
| `primary.main` / `DS.accent` | `#3B82F6` | Azul — ações principais, destaque, item ativo |
| `DS.accentStrong` | `#2563EB` | Azul forte — pressed, ênfase |
| `secondary.main` / `DS.cyan` | `#06B6D4` | Ciano — segundo acento |
| `DS.purple` | `#7C5CFC` | Roxo de apoio — categórico |
| `DS.purpleSoft` | `#C084FC` | Roxo claro — área de **Design** / estilo visual |
| `DS.pink` | `#FB7185` | Rosa — área de **Roteiro** / copy |
| Gradiente CTA | `linear-gradient(90deg, #3B82F6, #06B6D4)` | Botão primário (texto branco) |

> ⚠️ Chaves legadas repontadas: `DS.orange`=azul, `DS.blue`=azul, `DS.blueSoft`=azul-céu, `DS.violet`=roxo. Não hardcodar hex fora do `theme.ts`.

#### Marcas externas — `BRAND` (export separado em `theme.ts`)
| Token | Valor | Uso |
|---|---|---|
| `BRAND.whatsapp` / `BRAND.whatsappDark` | `#25D366` / `#128C7E` | Botão e gradiente de WhatsApp |
| `BRAND.instagram` | `#E1306C` | Aba/chip de Instagram |
| `BRAND.facebook` | `#1877F2` | Meta/Facebook |
| `BRAND.google` | `#EA4335` | Google |
| `BRAND.tiktok` | `#00F2EA` | TikTok |

> `BRAND` fica **fora do `DS` de propósito**: não são cores nossas, não respondem ao nosso
> sistema e **não podem ser arrastadas numa troca de paleta** — o verde do WhatsApp continua
> sendo o verde do WhatsApp. Só usar quando a cor serve para **identificar o serviço**
> (ícone, botão de compartilhar, aba do canal); nunca como cor de UI genérica.

#### Cores Semânticas
| Token | Valor | Uso |
|---|---|---|
| `success.main` / `DS.green` | `#31D17C` | Publicado, aprovado, online |
| `warning.main` / `DS.amber` | `#F59E0B` | **Atenção, pendência, vence hoje** |
| `DS.alert` | `#F97316` | **Alerta — degrau entre âmbar e vermelho** (atraso curto, 1–3 dias) |
| `error.main` / `DS.red` | `#EF4444` | Reprovado, erro, excluir, atraso crítico |
| `DS.redSoft` | `#FF8080` | **Vermelho de TEXTO** — mensagem de erro, texto de recusa |
| `info.main` | `#3B82F6` | Info → azul |

> `DS.redSoft` não é redundância: `#EF4444` puro é duro demais em **corpo de texto** sobre
> fundo escuro. Use `DS.red` em borda, dot, ícone e fundo; `DS.redSoft` quando o vermelho
> é a cor de uma frase que alguém vai ler (erro de formulário, motivo da recusa do cliente).

**Escada de urgência** (`DELAY_BORDER`/`DELAY_DOT` em `components/producao/MiniCard.tsx`) — a temperatura **só sobe**:

| Nível | Quando | Cor |
|---|---|---|
| `ok` | no prazo | neutro (branco 20%) |
| `today` | vence hoje | `DS.amber` `#F59E0B` |
| `warning` | 1–3 dias atrasado | `DS.alert` `#F97316` |
| `critical` | 4+ dias atrasado | `DS.red` `#EF4444` |

> `DS.alert` é laranja **de propósito** e não é recaída de marca: o manual permite laranja/âmbar
> para prazo. Não usar `DS.alert` como acento — só para atraso. Antes disso, `warning` usava
> `DS.orange`, que o remap repontou para azul: um card atrasado ficava com a cor de "tudo normal".

#### Cores de Texto
| Token | Valor | Uso |
|---|---|---|
| `text.primary` / `DS.t1` | `#F4F7FF` | Texto principal (branco levemente azulado) |
| `text.secondary` / `DS.t2` | `#94A3B8` | Subtítulos, labels (slate) |
| `text.disabled` / `DS.t3` | `#64748B` | Texto inativo |
| `DS.neutral` | `#94A3B8` | Estrutura, "a fazer", categórico neutro |

> ⚠️ O texto virou **hex slate opaco**, não mais `rgba(255,255,255,α)`. Esse débito foi pago
> (2026-07-29): não sobrou nenhum `rgba(255,255,255,α)` em `src/`. Use sempre `DS.t1/t2/t3/t4`.

#### Cores por Membro da Equipe
| Membro | Cor | Glow |
|---|---|---|
| pradox / testa (Sócio) | `#7C5CFC` | `rgba(124,92,252,0.5)` |
| kaique (Head) | `#3B82F6` | `rgba(59,130,246,0.5)` |
| jhones / kerges / arthur / robson | `#9CA3AF` (cinza neutro) | `rgba(156,163,175,0.45)` |

> Fonte da verdade dos membros: `src/lib/users.ts` (NAME_MAP). Identidade fica no emoji + tom cool; sócios roxo, Head azul, resto cinza.

---

### Tipografia

**Fonte:** `"Inter", system-ui, -apple-system, sans-serif`  
**Feature settings:** `"cv01","cv02","cv03","cv04","ss01"` (Inter alternativo, algarismos abertos)  
**Rendering:** `antialiased`, `optimizeLegibility`

| Elemento | Peso | Letter-spacing | Line-height |
|---|---|---|---|
| h1 / h2 | 800 | `-0.04em` / `-0.03em` | 1.08 / 1.12 |
| h3 / h4 | 700 | `-0.025em` / `-0.02em` | 1.18 / 1.24 |
| h5 / h6 | 700 / 600 | `-0.015em` / `-0.01em` | 1.30 / 1.35 |
| subtitle1/2 | 500 | `-0.01em` / `-0.005em` | 1.5 |
| body1 | 400 | `-0.011em` | 1.65 |
| body2 | 400 | `-0.006em` | 1.60 |
| overline | 600 | `0.1em` | 2.0 |
| caption | 400 | `0.005em` | 1.5 |
| button | 600 | `-0.01em` | — |

`responsiveFontSizes` aplicado nos breakpoints `md/lg/xl` com `factor: 2.2`.

**Escalas comuns nos componentes:**
- Labels de coluna/header: `0.6–0.7rem`, weight 700, uppercase, letter-spacing 0.08em
- Títulos de card: `0.78–0.88rem`, weight 700
- Subtítulos/meta: `0.58–0.65rem`, color `rgba(255,255,255,0.5)`
- KPIs grandes: `1.6–2.4rem`, weight 900, letter-spacing `-0.03em`
- Badges de status: `0.6–0.68rem`, weight 700

---

### Superfícies e Blur — Padrões de Uso

> ⚠️ **Mudou no redesign:** cards, papers e inputs são **sólidos, SEM blur**. O blur ficou
> reservado a elementos que flutuam sobre o conteúdo (dialog, drawer, menu, tooltip, bottom nav).
> Não reintroduzir `backdropFilter` em card/paper/input.

**Sólidos (sem blur)** — vêm prontos do tema:
```css
/* Card (MuiCard) */
background: #0A1120;                 /* DS.surface */
border: 1px solid #1A2940;           /* DS.border */
borderRadius: 16px;
boxShadow: 0 1px 3px rgba(0,0,0,0.4), 0 4px 14px rgba(0,0,0,0.28);
/* hover */ borderColor: rgba(59,130,246,0.28); transform: translateY(-1px);

/* Paper (MuiPaper) */
background: #0A1120; border: 1px solid #1A2940; borderRadius: 12px;

/* Input/TextField */
background: #0B1322;                 /* DS.field */
fieldset borderColor: #1A2940;  focus: #3B82F6 (1.5px);  borderRadius: 10px;
```

**Elevados (com blur)** — a regra é: quanto mais alto o z-index, maior o blur:
```css
/* Dialog/Modal — blur 40px */
background: rgba(10,17,32,0.99);  border: 1px solid rgba(148,163,184,0.14);  borderRadius: 18px;
boxShadow: 0 4px 8px rgba(0,0,0,0.6), 0 32px 96px rgba(0,0,0,0.9);

/* Drawer/Sidebar — blur 32px */
background: rgba(6,10,19,0.99);  borderRight: 1px solid #1A2940;

/* Menu/Popover — blur 24px */
background: rgba(10,17,32,0.99);  border: 1px solid rgba(148,163,184,0.14);  borderRadius: 12px;

/* BottomNavigation — blur 24px */
background: rgba(6,10,19,0.98);  borderTop: 1px solid #1A2940;  height: 62px;

/* Tooltip — blur 20px */
background: rgba(10,17,32,0.97);  border: 1px solid rgba(148,163,184,0.16);  borderRadius: 8px;
```

---

### Border Radius

| Componente | Valor |
|---|---|
| `shape.borderRadius` (padrão) | `12px` |
| Cards (MuiCard) | `16px` |
| Paper / Menu | `12px` |
| Dialogs | `18px` (mobile <600px: `16px`) |
| Buttons | `10px` (size large: `12px`) |
| IconButtons | `8px` |
| Chips | `7px` |
| Inputs/TextField/Select | `10px` |
| Tooltip | `8px` |
| Pills/badges inline | `6–8px` |
| Dots de status | `50%` |

---

### Scrollbar

Sempre personalizada — fina e discreta. Já vem do `CssBaseline`; não redefinir por página:
```css
scrollbar-width: thin;
scrollbar-color: rgba(59,130,246,0.35) transparent;   /* '*' global */
::-webkit-scrollbar { width: 4px; height: 4px; }
::-webkit-scrollbar-track { background: transparent; }
::-webkit-scrollbar-thumb {
  background: rgba(59,130,246,0.24);   /* azul chapado — não é gradiente */
  border-radius: 4px;
}
::-webkit-scrollbar-thumb:hover { background: #3B82F6; }
```

---

### Sistema de Animações

#### Keyframes Globais — registrados no `CssBaseline` (`theme.ts`)

Disponíveis em **qualquer** componente sem redeclarar. Use estes antes de inventar outro:

| Nome | Uso |
|---|---|
| `fadeInUp` | Entrada padrão: fade + subida de 10px |
| `fadeInScale` | Entrada de modal/badge: fade + scale de 0.94 |
| `slideInLeft` | Entrada lateral: fade + translateX de -12px |
| `glowPulse` | Respiração de opacidade (dots, halos) |
| `countUp` | Número subindo ao atualizar |
| `shimmer` | Texto/superfície com gradiente animado |
| `floatUp` | Flutuação sutil de ±4px |
| `borderGlow` | Borda azul pulsando (destaque de atenção) |

#### Keyframes locais da `SplashScreen.tsx`
Definidos inline no próprio arquivo, **não são globais** — não referenciar de fora:
`logoIn`, `cardSlideUp`, `memberIn`, `welcomeIn`, `quoteIn`, `badgeIn`, `shake`, `dotBounce`, `loadBar`, `fadeInLoad`.

#### Easing padrão para transições de UI
```
cubic-bezier(0.16, 1, 0.3, 1)   → entrada de elementos (spring-like)
ease-in-out                       → respiração, loops
0.18s ease                        → padrão do tema (Button, IconButton, Card)
0.2s / 0.28s ease                 → hover e transições simples em componentes
```

> **Acessibilidade:** o `CssBaseline` já neutraliza animação e transição sob
> `@media (prefers-reduced-motion: reduce)`. Não é preciso tratar caso a caso.

---

### Padrões de Componentes

#### Card de conteúdo (mini card no Kanban/Produções)
- Fundo: `rgba(255,255,255,0.03–0.05)`
- Borda: `1px solid rgba(255,255,255,0.06)`
- BorderRadius: `10–12px`
- Hover: `translateY(-1px)` + borda azul sutil
- Drag ativo: `scale(1.02)`, `boxShadow` mais forte, `willChange: 'transform'`
- Atenção: **nunca usar `backdropFilter: blur()` em cards que serão arrastados** — causa lag de GPU

#### Chips de status
- Outlined por padrão, cor do status como borda e dot
- Hover abre popover com todas as opções
- Dot colorido antes do label: `width: 7px, height: 7px, borderRadius: '50%'`

#### Botão CTA principal

**Não estilizar à mão — já vem do tema.** Basta:
```jsx
<Button variant="contained" color="primary">Ação</Button>
```
O que o tema aplica (`containedPrimary`):
```jsx
background: 'linear-gradient(90deg, #3B82F6 0%, #06B6D4 100%)',
color: '#FFFFFF',          // decisão de MARCA — ver a medição abaixo
fontWeight: 700,
borderRadius: 10,
boxShadow: '0 4px 16px rgba(59,130,246,0.28)',
'&:hover': { boxShadow: '0 6px 22px rgba(59,130,246,0.4)', transform: 'translateY(-1px)', filter: 'brightness(1.06)' },
```

> Texto preto só sobrevive em fundo **claro ou verde** (`containedSuccess` usa `#04140C`).
> Sobre azul/ciano o texto é sempre branco — isso já foi corrigido em 22 pontos do código.

> ⚠️ **A justificativa "falha de contraste" que estava escrita aqui era o contrário do que
> se mede** (WCAG 2.1, calculado em 2026-08-14). Preto ganha de branco em **todo** o
> acento do sistema:
>
> | Fundo | Preto | Branco |
> |---|---|---|
> | `#3B82F6` azul | **5,71** ✅ AA | 3,68 ❌ |
> | `#06B6D4` ciano | **8,65** ✅ | **2,43** ❌❌ |
> | `#7C5CFC` roxo | **4,79** ✅ | 4,38 ❌ |
> | `#60A5FA` azul-claro | **8,26** ✅ | 2,54 ❌❌ |
> | `#31D17C` verde | **10,54** ✅ | 1,99 ❌❌ |
>
> Ou seja: o **botão primário do painel inteiro** — o gradiente azul→ciano com texto
> branco — fica em **2,43:1 na ponta ciano**, abaixo até do piso de 3:1 para texto grande.
> É o componente mais usado do produto.
>
> **RESOLVIDO em 2026-09-03 — escurecendo o gradiente, não trocando o texto.**
> Texto branco continua sendo a decisão de marca (preto sobre azul fica com cara de
> aviso, não de SaaS). O que mudou foi o fundo: existe agora um par próprio para
> **botão que carrega rótulo**, e ele é o MESMO azul→ciano dois degraus mais escuro.
>
> ```
> DS.ctaFrom '#1D4ED8'  →  DS.ctaTo '#0E7490'    pior ponto com branco: 5,41:1  ✅ AA
> DS.accent  '#3B82F6'  →  DS.cyan  '#06B6D4'    pior ponto com branco: 2,43:1  ❌
> ```
>
> Use **`ctaGradient(deg)`** (export do `theme.ts`) em qualquer fundo com rótulo em
> cima. O `containedPrimary` já usa — `<Button variant="contained">` não precisa de
> nada. 27 gradientes escritos à mão foram convertidos.
>
> ⚠️ **`accent`/`cyan` NÃO foram trocados, e não devem ser.** Onde o gradiente é
> **decoração** — a linha de 2px no topo do card, o "DS HUB" com `background-clip:text`,
> o halo, a barra de progresso — escurecer só apagaria a identidade, porque não há texto
> branco em cima. A regra é uma frase: **escuro onde há rótulo, claro onde é enfeite.**
>
> Achado no caminho: o `&:hover` do botão flutuante da IA (`AIAgent.tsx`) virava
> **laranja** (`#ff7020`), sobra do tema anterior ao redesign de 2026-07-15 — passar o
> mouse trocava a marca do painel por um instante.
>
> **A regra também não está aplicada por igual.** Cinco pontos usam `#000` sobre acento
> hoje, e nenhum é fundo verde/claro: `AssignmentNotification.tsx:217` (gradiente
> azul→ciano), `RecordingCenter.tsx:372` (`STATUS_COLOR`, azul e vermelho),
> `AccessManager.tsx:323` (cor do membro — roxo/azul), `ProducaoTab.tsx:1101` e `:2157`
> (cor do board — ciano e azul). Deixados como estão de propósito: trocá-los para branco
> **pioraria** o contraste, e a decisão de marca é do dono do produto.

#### Botão destrutivo (apagar, remover)
```jsx
sx={{
  background: 'rgba(239,68,68,0.12)',
  border: '1px solid rgba(239,68,68,0.3)',
  color: DS.red,                                  // #EF4444
  '&:hover': { background: 'rgba(239,68,68,0.22)' },
}}
```
> O vermelho foi unificado em `#EF4444` — `#FF4545` e `#FF3B30` não existem mais.

#### Badge de erro/acesso negado
```jsx
sx={{
  display: 'flex', alignItems: 'center', gap: 1.4,
  px: 2, py: 1.1, borderRadius: 2,
  background: 'rgba(239,68,68,0.08)',
  border: '1.5px solid rgba(239,68,68,0.28)',
  animation: 'fadeInScale 0.22s ease both',       // global; badgeIn é local da Splash
}}
```

#### Badge de sucesso/cargo detectado
```jsx
sx={{
  background: `${color}0c`,
  border: `1.5px solid ${color}35`,
  boxShadow: `0 4px 16px ${glow}`,
  animation: 'fadeInScale 0.28s cubic-bezier(0.16,1,0.3,1) both',
}}
```
> `color`/`glow` vêm de `NAME_MAP[user]`. Dentro da `SplashScreen` esses dois snippets usam
> `badgeIn` (local); **fora dela use `fadeInScale`**, que é o keyframe global equivalente.

#### Header de seção com label uppercase
```jsx
<Typography sx={{
  fontSize: '0.6rem', fontWeight: 700,
  textTransform: 'uppercase', letterSpacing: '0.08em',
  color: 'rgba(255,255,255,0.35)',
  mb: 0.5,
}} />
```

#### Dot de status online
```jsx
<Box sx={{
  width: 5, height: 5, borderRadius: '50%',
  bgcolor: DS.green, boxShadow: `0 0 6px ${DS.green}`,   // #31D17C
  animation: 'glowPulse 3s ease-in-out infinite',        // keyframe global do tema
}} />
```

> ✅ **Débito quitado (2026-07-29):** os `@keyframes pulse` locais de `AgendaTab.tsx` e
> `EditorMode.tsx` foram para o `glowPulse` global. Não sobrou nenhum `@keyframes pulse`
> em `src/` — se for pulsar, use `glowPulse`.

---

### Layout e Responsividade

#### Breakpoints
| Breakpoint | Pixel | Uso |
|---|---|---|
| xs | 0px | Mobile base |
| sm | 600px | Mobile grande |
| md | 900px | Tablet / Desktop pequeno |
| lg | 1200px | Desktop padrão |
| xl | 1920px | 4K / Monitor grande |

**Regra obrigatória:** Todo componente de UI deve ter variantes `xl` para telas 4K. Exemplo:
```jsx
fontSize: { md: '0.72rem', lg: '0.8rem', xl: '0.9rem' }
width: { md: 220, lg: 260, xl: 320 }
```

#### Sidebar (Desktop)
- Background: `rgba(6,10,19,0.99)` + `backdropFilter: blur(32px)` (via `MuiDrawer`)
- Border-right: `1px solid #1A2940` (`DS.border`)
- NavItem ativo: fundo `rgba(59,130,246,0.12)`, texto `#3B82F6`, barra esquerda azul `2.5px`
- NavItem highlight (Produções): glow azul mesmo sem seleção + dot pulsante
- NavItem hover: `rgba(148,163,184,0.06)`
- **Recolhível**: toggle em chevron, estado persistido em `localStorage['sm_sidebar_collapsed']`
  (`'1'`/`'0'`); quando recolhida, cada item vira tooltip

#### Bottom Nav (Mobile)
- Altura: `62px` · Background `rgba(6,10,19,0.98)` + blur 24px · Ativo: `primary.main` (#3B82F6)
- **A barra tem 4 abas fixas, não sete.** `MOBILE_BAR = [0, 4, 9, 6]` em `App.tsx` —
  **Meu Dia · Produções · Gravações · Clientes**. Todo o resto que não tem `mobileHidden`
  (Hoje, Calendário, Prospecção) vive no menu **"Mais"**.
- `mobileHidden` diz o que **não existe** no mobile; ele **não** define a barra. Quem
  define é o `MOBILE_BAR`. Confundir os dois faz alguém tirar o `mobileHidden` de uma aba
  esperando vê-la na barra — e ela aparece só dentro do "Mais".
- ⚠️ Agenda e Dashboard são **desktop-only** — não assumir que estão no mobile

---

### Drag-and-Drop (dnd-kit)

**Regras críticas de performance:**
- `backdropFilter: blur()` → **PROIBIDO em cards draggáveis** — causa travamento em GPU
- Usar `willChange: isDragging ? 'transform' : undefined` no card durante drag
- Collision detection: sempre `pointerWithin` + fallback `closestCenter`
  ```tsx
  const colHits = hits.filter(({ id }) => String(id).startsWith('col-'))
  if (colHits.length > 0) return colHits // prioriza colunas vazias
  return closestCenter(args)
  ```
- Sensors: `distance: 4` (pointer), `delay: 120, tolerance: 10` (touch)
- DragOverlay: opacidade 0.9, `rotate(2deg)` — visual de "segurando"
- Coluna droppable mínima: `minHeight: 120px` para aceitar drop em colunas vazias

---

### Tela de acesso (SplashScreen) — a capa da agência

> 🟠 **REFEITA em 2026-09-28 — vale mais que o resto desta seção.** A tela de login é
> o mesmo cartão do Painel de Tráfego (painel-facebook): logo, "DIGITAL SCALE • SOCIAL
> MEDIA", título, **seletor de Nome** (mostra `NAME_MAP[u].fullName` + cargo), **Senha**
> e **Entrar**. Saíram: saudação, data, relógio, selos, cards de perfil com ícone,
> escolha de método (Google) e o bloco "Gerenciar senhas" — este segue na barra
> lateral do painel (Kaique + sócios). O estado do servidor é uma linha discreta
> abaixo do cartão. A lógica é uma função só, `handleEntrar`, com as mesmas regras de
> antes: espera a checagem de senhas; perfil sem senha entra (e a senha digitada vira
> a dele — self-claim); sem rede, entra offline. Senhas são as mesmas (`role_passwords`).
> O que vem abaixo descreve a tela antiga e fica como histórico.

> ⚠️ **Esta é a única tela do painel que NÃO segue a paleta azul/ciano do produto.**
> Ela é a capa da Digital Scale: as cores são as do logotipo (foguete laranja,
> rastro amarelo) sobre azul petróleo. É a mesma exceção já registrada para o
> `LoginGate`. **Não "corrigir" para o azul do sistema achando que é resíduo do
> redesign** — o laranja aqui é a marca, não acento de UI.

**Conceito (2026-09-01):** azul petróleo em camadas, não preto. O preto quase puro
lia como tela de terminal e não deixava haver hierarquia — fundo, painel, card e
botão eram todos a mesma caixa escura.

**Fonte da verdade das cores: `src/components/splash/palette.ts`** (objeto `CAPA`).
Não usar `DS.*` para cor nova dentro de `components/splash/`, e não usar `CAPA.*`
fora dela.

| Token | Valor | Uso |
|---|---|---|
| `CAPA.fundo` | `#071522` | Fundo da página (azul petróleo) |
| `CAPA.fundoAlto` | `#0A1D2B` | Segundo tom do gradiente |
| `CAPA.painel` | `#111C2A` | Superfície do painel |
| `CAPA.superficie` | `#162333` | Cards de perfil, blocos do rodapé |
| `CAPA.superficieAlt` | `#1C2C3E` | Hover do card, caixa do avatar |
| `CAPA.t1` / `t2` / `t3` | `#F4F7FB` / `#A9B6C9` / `#7C8CA3` | Texto |
| `CAPA.borda` | `rgba(169,182,201,0.14)` | Borda azul-acinzentada |
| `CAPA.laranja` | `#FF7A00` | **Só** CTA, foco, hover e alerta |
| `CAPA.amarelo` | `#FFD54D` | Detalhe do rastro, nunca área |
| `CAPA.verde` | `#2ECC71` | Perfil ativo, sistema online |

**O laranja é reservado de propósito.** Espalhado ele vira decoração e o botão que
importa deixa de saltar. A moldura laranja que existia em volta do painel inteiro
saiu: sobrou **uma linha de 46% na quina superior esquerda** mais um halo.

#### O fundo (`splash/SplashBackdrop.tsx`)

Oito camadas, de trás para a frente: base petróleo + gradiente de luminosidade ·
glow laranja no canto superior esquerdo · glow azul-arroxeado no inferior direito ·
grade tecnológica a **2,8%** de opacidade · granulação fina (SVG `feTurbulence`
embutido como data URI, sem requisição) · a logo oficial grande · canvas com poeira
espacial lenta, brasas perto do foguete e a onda do clique · vinheta.

**Ajustes rápidos** — objeto `AJUSTES` no topo do arquivo: `alturaLogoVh` (62),
`opacidadeLogo` (0.13), `particulas` (14), `fumaca` (6). A posição de onde saem
glow, fumaça e brasas é `FOGUETE = { x: 0.38, y: 0.29 }`, em fração da arte.

> ⚠️ **`mix-blend-mode: screen` sozinho NÃO resolve o fundo da logo.**
> `public/brand/digital-scale-logo.png` é a arte oficial e é **RGB sem canal alfa**:
> o fundo dela é preto sólido. Com `screen` o preto vira neutro — só que o preto
> dela não é `#000` puro (traz um campo de estrelas discreto), e sobrava **uma borda
> quadrada visível no meio da tela**. A máscara radial dissolve as quinas. Conferido
> no navegador: sem a máscara, o quadrado aparece. Se a arte for trocada, conferir
> isso de novo.

**Custo:** um canvas só, `requestAnimationFrame`, `devicePixelRatio` limitado a 2, o
laço para quando a aba fica oculta, e sob `prefers-reduced-motion` o canvas **nem é
criado** (`splash/useReducedMotion.ts` lê a preferência em JS — o `CssBaseline` só
neutraliza CSS, não impede um canvas de desenhar 60 vezes por segundo).

> A camada inteira é `pointer-events: none`. Sem isso ela cobriria os cards de
> perfil e engoliria o login.

#### O painel

Vidro azul-marinho em gradiente, `blur(16px)`, borda `CAPA.borda`. Largura
`clamp(300px, 94vw, 620px)`. Reflexo que segue o cursor via variáveis CSS
(`--mx`/`--my`), **só no desktop** (`pointer: fine`) e só com movimento permitido —
no toque não há cursor e a variável ficaria parada num canto, deixando um brilho
fixo com cara de defeito.

> ⚠️ **`justify-content: safe center`, nunca `center` puro.** Com o painel mais alto
> que a tela (celular, tela baixa), o `center` empurra metade do transbordo para
> **antes** do início da rolagem e o cabeçalho fica **inalcançável** — medido: relógio
> em `top:-10px` com `scrollTop` já em 0. O `safe` centraliza quando cabe e alinha ao
> topo quando não cabe.

#### Cabeçalho, cards e rodapé

- **Cabeçalho:** marca dentro do painel (não solta num canto) + saudação + data +
  relógio grande, e três selos com **ícone + texto**, nunca só cor.
- **Cards:** superfície própria, avatar em caixa mais escura, `:hover` de −5px com
  borda laranja contida, `:focus-visible` com anel para teclado e **`:active`
  próprio** — no celular não existe hover, e sem ele o card não dá retorno nenhum
  entre o dedo e a tela seguinte. Grid 4 / 3 / 2 / 1 colunas.
- **Rodapé:** dois blocos — gerenciamento de acessos (CTA laranja) e estado do
  ambiente.

> ⚠️ **Texto do CTA laranja é `CAPA.fundo`, não branco.** Medido: branco sobre
> `#FF7A00` dá **2,61:1** e o texto tem ~11px, então não conta como "texto grande" e
> o piso é 4,5. O azul petróleo da paleta dá **7,05:1**. Não trocar por branco
> "porque fica mais bonito".

#### Duas coisas que a tela se recusa a inventar

1. **O ponto verde do card diz "perfil ativo", não "online".** O painel não tem
   presença — não sabe quem está conectado. Sete pontos verdes afirmando "online"
   seriam informação que ninguém pode conferir.
2. **O bloco de status mostra o resultado REAL da consulta ao servidor.** A chamada
   `POST /api/role-auth {action:'check'}` é o único sinal de servidor que esta tela
   tem antes do login, e é ela que decide entre "Sistema estável" e "Sem conexão".
   Antes de entrar não existe sincronização nenhuma — escrever "sincronizado" ali
   seria inventar estado.

**Fases:** `enter` → `hold` → `login` → `loading` → `exit`. Na fase de abertura a
logo `/logotipo.png` ocupa a tela; **durante o login ela sai de cima do painel**,
porque a marca passou a viver no cabeçalho e manter as duas repetiria o logotipo na
mesma tela.

> 📸 **Screenshot da splash:** limpar `sessionStorage` + reload, e congelar as
> animações com `* { animation-delay: -3s; animation-duration: 0.001s }` —
> `animation: none` esconde os avatares (eles entram em stagger).

#### Fluxo de autenticação — UMA tela só (2026-09-01)

> ⚠️ **O `LoginGate.tsx` foi removido.** Ele era um segundo portão: `main.tsx`
> renderizava `<LoginGate><App/></LoginGate>`, então quem tinha o login Google
> configurado via **duas telas de login em fila** para o mesmo acesso. Hoje
> `main.tsx` monta `<App/>` direto, e a escolha do método é um passo desta tela.

Três passos: `select` → `metodo` → `password`.

1. **Ao abrir:** `sessaoExistente()` consulta `GET /api/auth`. Sessão viva cuja
   conta mapeia para um membro **entra sem clicar em nada** — era o que o
   `LoginGate` fazia, e perder isso obrigaria a equipe a escolher o perfil a
   cada aba nova.
2. **`select`** — os cards de perfil. Clicar **não entra mais**: abre o método.
3. **`metodo`** — "Como você quer entrar?", com o botão do Google (quando
   `VITE_GOOGLE_CLIENT_ID` existe) e a senha do cargo. Cargo **sem** senha
   configurada mostra "Entrar direto", que é o comportamento de sempre.
4. **`password`** — `POST /api/role-auth { action: 'verify', role, password }`.
5. Fallback offline: se a API cair, entra sem senha.

**Divergência de conta.** Se a conta Google que entrou for de outro membro, a
tela **não entra sozinha como essa pessoa**: mostra "Esta conta Google é do
Fulano, não do Beltrano" com "Entrar como Fulano" e "Trocar de conta". Entrar
calado como outra identidade é o tipo de coisa que ninguém percebe até dar
problema — e a causa quase sempre é o navegador estar logado na conta errada.

> A mecânica do Google (carregar o GIS, desenhar o botão, trocar a credencial
> por sessão) vive em **`components/splash/googleAuth.ts`**, fora de qualquer
> componente de tela. O botão é renderizado pelo próprio Google e **não aceita
> CSS nosso** — por isso ele fica numa faixa própria, centralizado.

> Sem `VITE_GOOGLE_CLIENT_ID` a opção do Google **some** em vez de mostrar um
> botão morto. Medido em produção (2026-09-01): a variável **está** configurada,
> então o botão aparece lá.

---

### Sistema de Status (v2 — 8 estados)

Definido em `src/types.ts` como `STATUS_CONFIG`:

| Valor | Label | Label curto | Cor | Emoji | Grupo |
|---|---|---|---|---|---|
| 0 | A fazer | A fazer | `#9CA3AF` cinza | ⏳ | internal |
| 1 | Em produção | Produção | `#3B82F6` azul | ✏️ | internal |
| 2 | Revisão interna | Revisão | `#06B6D4` ciano | 👁️ | internal |
| 3 | Pronto p/ enviar | Pronto | `#7C5CFC` roxo | ✅ | internal |
| 4 | Enviado ao cliente | Enviado | `#F59E0B` âmbar | 📤 | client |
| 5 | Aprovado cliente | Aprovado | `#31D17C` verde | 🎉 | client |
| 6 | Ajuste solicitado | Ajuste | `#EF4444` vermelho | 🔄 | client |
| 7 | Publicado | Publicado | `#31D17C` verde | 🚀 | done |
| 8 | Pronto | Pronto | `#31D17C` verde | ✅ | internal | ⚠️ **aposentado** |

> ⚠️ **O 8 não é mais coluna de board nenhum (2026-07-27).** Ele continua no
> `STATUS_CONFIG` e no `STATUS_ORDER` porque está gravado no D1 e no localStorage de
> quem não abriu o painel desde então — apagar o valor quebraria esses dados. Mas nada
> mais o produz: o `App.tsx` migra todo 8 que aparecer para 2 (Revisão interna),
> inclusive o que chegar pelo sync de um aparelho antigo. Ver "Fluxo de produção" abaixo.
>
> Enquanto foi coluna, o 8 nasceu depois do 7 e ficava ENTRE o 1 e o 2 — por isso
> `STATUS_ORDER = [0, 1, 8, 2, 3, 4, 5, 6, 7]` (em `types.ts`). A ordem segue valendo.
> Nunca compare avanço com `status <= 3`; use `isPreClientStatus()`, `statusRank()` ou
> `statusAllowsPreview()`. O `shortLabel` do 3 virou "P/ enviar" para não colidir com "Pronto".

**A escada de cor conta a história:** cinza (parado) → azul → ciano → roxo (avançando internamente)
→ **âmbar** (a bola está com o cliente, é o único quente) → verde (fim feliz) / vermelho (voltou).

**Uso:** sempre referenciar via `STATUS_CONFIG[s].color/shortLabel/label/dot/glow/emoji` — nunca hardcodar.
Os labels mudaram no redesign (era "Pendente"/"Em edição"/"Aprovado interno"…); **não houve migração de dados**,
só os valores 0–7 importam.

---

### Boards de Produções (ProducaoTab)

> 🔁 **ESTEIRA ÚNICA (2026-09-28) — vale mais que o resto desta seção.** Uma demanda =
> um card = um histórico; os boards são VISÕES do mesmo card:
> - **Vídeo / Design / Feed (produção):** A fazer (0) → Em produção (1) → Revisão (2) ⇄
>   Ajuste (6) → **Aprovado (3)** — o 3 deixou de ser "Pronto p/ enviar".
> - **Programação** (antigo "Social", board 3): Aprovado (3) → Enviado ao cliente (4) →
>   Aprovado pelo cliente (5) → **Programado (9, novo)** → Publicado (7).
> - **Quem move o quê:** `src/lib/fluxo.ts` (`podeMover`) — Editor/Designer: 0↔1, 1→2,
>   6→1/2; **não aprovam nem pulam etapa**. Social Media + Sócios: tudo (revisão e
>   programação). Copy: não move card. Aplicado no `setStatus` do App (toda mudança
>   passa por ele; bloqueio mostra o motivo), nas setas do card (só aparecem se pode) e
>   no servidor (`access-policy`: status proibido volta ao do banco).
> - **Programado (9):** mover para lá abre o `ProgramarDialog` (dia + hora) → grava
>   `programadoPara` no card. Contas de "aprovado" incluem o 9 (`5 || 9 || 7`).
> - **Toda entrega vai para a Revisão** (`destinoDaEntrega` → 2, inclusive Reel). Revisão
>   interna pedindo ajuste → **6**, não mais 1 (`review.ts` e o poll do App).
> - ⚠️ **Rótulos mudaram** (2 "Revisão", 3 "Aprovado", 5 "Aprovado pelo cliente", 6
>   "Ajuste"). O histórico antigo grava `→ Revisão interna`/`→ Pronto p/ enviar`/
>   `→ Aprovado cliente`: `producaoEditor` e `designerProducao` reconhecem os DOIS — ao
>   renomear status de novo, acrescente o rótulo antigo lá, senão a produção passada some.
> - **Um quadro só de Produção (2026-09-29):** as abas Vídeo/Design/Feed viraram UMA aba
>   "Produção" com filtro **Tipo** (Todos · Reel · Design · Feed) e **Encarregado**
>   (designers + editor, por `donoDoCard`). Por dentro o `subTab` 0/1/2 continua (decide
>   gavetas e o tipo padrão do card novo); "Todos" soma os três filtros (`prodCombinado`),
>   o que só funciona porque os três usam as mesmas colunas.
> - **Programação começa em Ajuste (6)** — `[6, 3, 4, 5, 9, 7]`. É a MESMA coluna do Ajuste
>   da Produção: o board filtra por status, então o card é um só e aparece nos dois.
> - **Contagem de vídeo (2026-09-29):** `isFinalizado` = status ≠ 0 e ≠ 1 — o vídeo conta
>   quando é ENTREGUE para a Revisão, não quando alguém aprova. `momentoFinalizacao` lê
>   `→ Revisão`/`→ Revisão interna` também.
> - ⚠️ **Gavetas que sumiram (`GAVETAS_ANTIGAS` em `lib/access.ts`).** Em 28/09 o
>   `sm_paineis` perdeu 6 gavetas (recriadas com nome) e 330 cards seguiram apontando
>   para elas em `sm_card_painel` — sem dono, a produção de setembro do Kaique caiu de
>   ~126 para 34. `membroDaGaveta` traduz o id antigo para o dono (confirmado pelo dono
>   do painel); `donoDoCard`, `autorDoCard` e `painelDoCard` passam por ela. Gaveta viva
>   sempre manda. Ao apagar/recriar gaveta de novo, conferir se os cards foram junto.
>
> O texto abaixo descreve o modelo anterior e fica como histórico.

**Colunas:** Design e Feed usam a jornada completa —
`[0, 1, 2, 6, 4, 5, 7]`: A fazer → Produção → Revisão interna → Ajuste → Enviado →
Aprovado → Publicado. O **Vídeo é `[0, 1, 3, 6]`** — A fazer → Produção → **Pronto p/
enviar** → Ajuste. O Social segue em `[2, 3, 4, 6, 5, 7]` (começa na Revisão).

> ⚠️ **O board de Vídeo terminava em "Revisão interna" (2) e passou a terminar em
> "Pronto p/ enviar" (3) — 2026-09-03.** Desde 2026-09-01 um Reel finalizado vai
> direto para o 3 (`destinoDaEntrega`), então a coluna 2 aqui deixou de receber
> qualquer coisa: o editor via o próprio trabalho **desaparecer do quadro** assim
> que terminava, porque o destino não era coluna deste board.
>
> Trocar (em vez de somar a coluna) é seguro porque `videoFilter` é **só `Reel`**
> — Story vai para o board de Design —, e Reel sempre entrega em 3. Medido na
> troca: **7 Reels** ainda estavam parados em 2, resquício do fluxo antigo; eles
> continuam visíveis porque o board **Social** também tem a coluna 2 e não filtra
> por tipo. Se o board de Vídeo um dia aceitar Story, a coluna 2 precisa voltar:
> Story entrega em 2.

**6 boards** com colunas e filtros distintos (`const BOARDS` em `ProducaoTab.tsx`):

| Board | `key` | Emoji | Cor | Escopo |
|---|---|---|---|---|
| Vídeo | `vid` | 🎬 | `#60A5FA` azul-claro | Reels e Stories — produção audiovisual |
| Design | `des` | 🎨 | `#C084FC` roxo | Posts, Carrosseis e Feed — criação visual |
| Feed | `fed` | 📸 | `#06B6D4` ciano | Fotos e imagens da empresa |
| Social | `soc` | 📱 | `#31D17C` verde | Conteúdos prontos para programar e publicar |
| Roteiros | `rot` | 📝 | `#FB7185` rosa | Scripts e links para todos os colaboradores |
| Inbox | `drv` | 📥 | `#3B82F6` azul | Vídeos exportados → WhatsApp automático |

> ⚠️ A **aba Roteiros da navegação (índice 14) está `hidden`** — a Central de Roteiros que a
> equipe usa é o board `rot` aqui dentro, não o `RoteirosIdeaTab`.

**Seletor de boards:** não é tab-bar nem MUI Tabs — são **cards espaçosos** (ícone em caixa colorida,
título, descrição + contagem inline). Card ativo ganha contorno/glow azul + dot. Badge **"Minha área"**
aparece via `USER_AREA_BOARD`: `kaique→vid`, `jhones→des`, `kerges→rot`, `arthur→soc`, `robson→soc`.

#### Painéis por responsável — Vídeo e Design (2026-08-31)

Os boards **Vídeo** e **Design** ganharam uma fileira de **painéis**: uma gaveta por
pessoa, criada, renomeada, recolorida, reordenada e excluída **na tela** (`PaineisBar` +
`src/lib/paineis.ts`, 14 testes). Clicar numa gaveta filtra o board para o que é daquela
pessoa; "Sem painel" é a pilha por organizar. As duas áreas têm gavetas próprias e
independentes — `Editor 1/2/3` na estreia do Vídeo, `Designer 1/2/3` na do Design.

Por que gaveta livre e não o `NAME_MAP`: quem produz muda (freelancer que entra no mês,
sócio que assume uma conta), e depender de deploy para renomear uma gaveta significa que
ninguém renomeia. Um painel **pode** apontar para um membro (`membro`), e aí herda tudo
que já está em `states[i].responsible` — sem essa ponte a estreia seria três gavetas
vazias ao lado de um board cheio.

> ⚠️ **Medido em 2026-08-31: 260 dos 263 cards abertos não têm `responsible`.** Ou seja,
> na prática a herança quase não pega e a fila inteira nasce em "Sem painel". É por isso
> que existe a **atribuição em lote** (Selecionar → 👤 Atribuir a painel) e a dica em
> âmbar que aparece só enquanto nenhuma gaveta tem card: sem elas o recurso parece
> quebrado no primeiro uso.

Excluir painel **não apaga card** — os cards voltam para "Sem painel". Gaveta é
organização, não conteúdo.

Persistência: `sm_paineis` (as gavetas) e `sm_card_painel` (card → gaveta), as duas em
`SYNC_KEYS` e com ramo próprio no `applyRemoteSync`. A atribuição explícita vence a
herança por membro — quem move um card na tela está corrigindo o palpite do sistema.

##### Quem edita, visível no card (2026-09-01)

O card mostrava o responsável como um **círculo de 18px com só o emoji** — sete
pessoas, sete emojis, e ninguém decora qual é de quem. Virou uma **pílula com o nome**,
na cor da gaveta, em Vídeo e em Design. Nos boards sem painéis (Feed, Social) o
resolvedor cai no membro marcado no card, então o selo continua aparecendo.

Quem resolve é `editorDoCard()` em `lib/paineis.ts`; o `MiniCard` recebe pronto via
a prop `editorDe` do `MiniKanban` — o dono dos painéis é o `ProducaoTab`, e passar
`atribuicoes`/`paineisArea` inteiros até o card seria arrastar estado por três níveis.

> ⚠️ **`painelDoCard` passou a considerar `assignedEditor`, não só `responsible`.**
> O `assignedEditor` é o campo específico de quem EDITA (o `responsible` costuma ser
> quem abriu o card), e sem ele quem marcasse o editor dentro do **Editor** não via o
> card aparecer na gaveta dessa pessoa. A ordem é:
> **atribuição explícita → `assignedEditor` → `responsible`**, e é a **mesma** de
> `producaoEditor.ts`. Divergir faria o filtro do board, o selo do card e o relatório
> de produção discordarem entre si sobre o mesmo card.

##### Escolher quem edita na CRIAÇÃO do card (2026-09-01)

O diálogo de novo card tem **"Quem vai editar"** (Vídeo) / **"Quem vai criar"**
(Design), com as gavetas daquela área. Antes só existia atribuir depois, em lote —
um segundo gesto que na prática ninguém dava.

É **opcional e nada vem pré-selecionado**: sem escolher, o card nasce em "Sem painel"
como antes. Atribuir sozinho seria adivinhar.

> `addItem` (App.tsx) passou a **devolver o id** do card criado. Era necessário porque
> uma gaveta pode não ter membro do `NAME_MAP` (a de um freelancer), e nesse caso
> marcar `responsible` não expressaria a escolha — a atribuição tem que ser explícita,
> pelo id, em `sm_card_painel`.

> A barra é **desktop**. No celular, Produções renderiza o `MobileKanban`, que é outro
> componente e não conhece painéis ainda.

**Filtros da toolbar:** cliente · **busca** (casa cliente, título do card e nome original) ·
**prévia** (todas / com prévia pronta / sem prévia, pela mesma `getCardPreview` que decide a
thumbnail) · hoje · atrasados · sem movimento · prioridade · responsável. Todos convergem em
`activeBoardFilter`.

**Dois painéis no topo:**
- **"Problemas para resolver"** (`ProblemsPanel` + `lib/productionIssues.ts`) — nos boards
  0–3. Reúne os cards em que a automação travou, com a ação certa para cada caso: sem prévia
  em Revisão → vincular · arquivo não abre → vincular outro · vários compatíveis → escolher ·
  pasta ilegível → tentar de novo. **Deliberadamente estreito:** card em Produção sem arquivo
  NÃO é problema (ainda está sendo feito), e cada card aparece uma vez só, pelo motivo mais
  específico. Varrer tudo geraria dezenas de itens legítimos e ninguém abriria a área.
  É global, não por board — o problema não some porque você está olhando outra aba.
- **"Saúde da automação"** (`AutomationHealthPanel` + `lib/automationHealth.ts`) — na Inbox
  (board 5). Online/último scan/cron/manual/pendentes/último erro + "Executar agora". O
  registro vem do `drive-scan`, em `app_data._drive_scan_health`. Quando o scan manual
  funciona e `lastCronAt` não avança, o painel aponta o `CRON_SECRET` — que é o caso hoje.

---

### Ambiente PESQ — a ilha de marca dentro do painel (2026-08-26)

A aba **24 (PESQ)** é o único lugar do DS HUB que **não** é azul/ciano. É o ambiente de
marca de um cliente: fundo verde-petróleo, acento verde luminoso, logo do cliente no
cabeçalho e no ícone da aba. Nada disso vaza para as outras abas — as telas dos demais
clientes continuam no sistema azul, e é essa fronteira que faz a personalização valer.

**Fonte da verdade visual: `src/lib/pesq/brand.ts`** (objeto `PESQ` + `pesqKeyframes`).
Não usar `DS.*` dentro de `components/pesq/`, e não usar `PESQ.*` fora dele. A logo é
`public/brand/pesq-logo.png` — quadrada, com o gradiente já embutido; o componente
`PesqLogo` só a exibe (largura = altura, `objectFit: contain`), nunca recolore nem recorta.

**Dois gradientes, de propósito.** O institucional (`PESQ.gradient`, verde luminoso →
petróleo) é **decorativo**: a ponta `#008774` deixa branco em 4,45:1 e preto em 2,8:1, os
dois abaixo do piso — nunca colocar texto em cima. O de ação (`PESQ.gradientCta`) para no
verde intermediário justamente para o texto `PESQ.onAccent` (#04231F) passar em AA na
extensão inteira (9,3:1 → 7,2:1 → 5,5:1). É o botão primário do módulo.

> Os tons de texto (`t1`/`t2`/`t3`) são medidos **sobre o card** (`PESQ.surface`), não
> sobre o fundo da página. O `t3` já foi `#6E9A92`: passava sobre o fundo (4,6:1) e
> reprovava sobre o card (4,02:1), que é onde ele de fato aparece.

**Keyframes locais.** `pesqRise`, `pesqPop`, `pesqPulse`, `pesqHalo`, `pesqSheen`,
`pesqDrift`/`pesqDriftAlt`, `pesqDraw`, `pesqCheck`, `pesqRipple`, `pesqShimmer` são
injetados por `<GlobalStyles>` na raiz do módulo — não estão no `theme.ts` e não devem ser
referenciados de fora. O `prefers-reduced-motion` do `CssBaseline` já os neutraliza.

#### O que a Central resolve

Conteúdo que a agência **não consegue publicar sozinha** — Reels finalizado no Instagram
Edits, carrossel que sobe pelo celular — ficava esperando alguém lembrar. A Central põe
esses itens numa fila com relógio: indicadores no topo, painel de lembretes, cards com
contagem regressiva, e o lembrete saindo pelo WhatsApp.

| Peça | Arquivo |
|---|---|
| Modelo, status, matemática dos lembretes, persistência | `src/lib/pesq/publicacoes.ts` |
| Texto do WhatsApp e envio | `src/lib/pesq/mensagens.ts` |
| Estado da tela + relógio adaptativo | `src/lib/pesq/usePesq.ts` |
| Tela e componentes | `src/components/pesq/*` |

Persistência: `sm_pesq_publicacoes` e `sm_pesq_config` — localStorage + `syncToCloud`,
ambas em `SYNC_KEYS`, com ramo próprio no `applyRemoteSync` do `App.tsx` (aplicam direto,
sem o "compara tamanho" das chaves dinâmicas: confirmar uma publicação **encurta** o JSON e
a heurística de tamanho descartaria a confirmação).

**Seis status** (`PESQ_STATUS`): aguardando · lembrete enviado · publicado · pausado ·
cancelado · falha no WhatsApp. Cada um carrega cor **e** ícone **e** rótulo — a marca é
monocromática, e distinguir estado por matiz de verde não funcionaria nem para quem
enxerga bem. Só "aguardando" pulsa: se tudo pulsasse, nada chamaria atenção.

#### ⚠️ O envio é ASSISTIDO, e isso não é um detalhe

Não existe provedor de API de WhatsApp neste projeto — o `whatsapp.ts` do painel monta link
`wa.me` e nada mais. No horário certo a Central prepara a mensagem e abre a conversa; quem
toca em enviar é uma pessoa. O indicador do cabeçalho diz **"Envio assistido"**, nunca
"conectado", e o histórico registra *"lembrete aberto no WhatsApp"*, não *"entregue"* —
afirmar entrega seria o pior erro possível aqui: alguém confiaria e a publicação não iria
ao ar. Quando houver endpoint de envio, entra o modo `automatico` em `PESQ_ENVIO_MODO`.

Três regras do relógio, todas testadas (`src/lib/pesq/__tests__/`, 34 testes):

1. **Antes do horário combinado, o primeiro aviso é o próprio horário.** Cutucar alguém às
   9h por um conteúdo das 18h treina a pessoa a ignorar lembrete.
2. **Uma tentativa que falhou não congela a fila** — o relógio conta a partir da última
   tentativa, inclusive a que não saiu.
3. **A capa só é gasta quando a mensagem realmente saiu.** A primeira notificação leva
   cartão com logo, miniatura e código; as seguintes são texto puro, senão a mesma imagem
   chega de dois em dois minutos e o WhatsApp passa a agrupar as mídias.

#### Armadilhas de layout encontradas na verificação

- **O módulo não cria área de rolagem própria.** Quem rola é o contêiner da aba (desktop)
  ou o `scrollBox` do `MobileShell`. Uma rolagem interna aqui nunca teria altura definida:
  o módulo cresceria com o conteúdo e o botão flutuante iria parar no fim da lista.
- **O botão de nova publicação é `sticky`, não `fixed`.** O `MobileShell` embrulha a tela
  num elemento com `transform`, que vira bloco de contenção — `fixed` mediria a partir dele
  e não da janela.
- **Número que sobe precisa de aba visível.** O `useCountUp` vive de `requestAnimationFrame`
  e começa do zero; montado em aba oculta, o indicador mostrava "0 aguardando" com quatro na
  fila. Com a aba escondida, entra o valor direto.

---

### Convenções Visuais a Seguir Sempre

1. **Nunca fundo branco** — usar `rgba(255,255,255,0.03–0.06)` para superfícies claras
2. **Nunca `border: 1px solid white`** — usar `rgba(255,255,255,0.06–0.12)`
3. **Gradiente laranja em CTAs**: `ctaGradient()` (`#FF7A00 → #FF9500`), texto `DS.onAccent` (escuro)
4. **Ícones de ação**: tamanho padrão `14–16px`, cor `rgba(255,255,255,0.4)`, hover cor temática
5. **Loading states**: sempre dots bounce ou CircularProgress azul — nunca spinner MUI default cinza
6. **Espaçamento padrão**: `gap: 1` (8px) entre itens similares, `gap: 2` (16px) entre seções
7. **Hover em lista/sidebar**: `bgcolor: rgba(148,163,184,0.06)` leve — nunca highlight forte
8. **Textos de alerta/badge**: uppercase + letter-spacing `0.08em` + weight 700
9. **Transições**: `0.18s ease` (padrão do tema) ou `0.2–0.28s ease` — nunca instantâneo, nunca lento
10. **4K obrigatório**: qualquer `fontSize`, `width`, `height` fixo deve ter variante `xl`
11. **Teclado**: todo `Box onClick` clicável deve usar `clickable(fn)` de `src/shared/a11y.ts`
    (role=button + tabIndex + Enter/Espaço). O anel de foco azul já é global.

---

### O que NÃO fazer

- ❌ `backdropFilter: blur()` em **card, paper ou input** — são sólidos por decisão de design
- ❌ `backdropFilter: blur()` em cards draggáveis (trava GPU)
- ❌ **Texto branco sobre laranja/amarelo** — usar `DS.onAccent`
- ❌ Reintroduzir azul/ciano como acento de marca — o acento é o laranja `DS.accent`
- ❌ Usar laranja para alerta — alerta é `DS.alert`/`DS.amber`
- ❌ Importar bibliotecas de UI além de MUI (styled-components, Tailwind, etc.)
- ❌ Criar context/store externo — estado global fica em `App.tsx`
- ❌ Hardcodar cores de status — usar `STATUS_CONFIG`
- ❌ Hardcodar cores de usuário — usar `NAME_MAP[user].color`
- ❌ Hardcodar hex fora do `theme.ts` — usar os tokens `DS.*`
- ❌ Inserir aba no **meio** do `navItems` — os índices são posicionais e quebram `roles.ts`
- ❌ `any` implícito no TypeScript
- ❌ Comentários óbvios no código (só comentar o "porquê", nunca o "o quê")
- ❌ `transform: translateZ(0)` desnecessário — usar `willChange` só durante drag

---

## Estrutura do Projeto

```
├── src/
│   ├── App.tsx                    # Root — estado global, navegação (navItems 0–22), sync, push
│   ├── main.tsx                   # Entry point — match manual de pathname, 7 rotas públicas
│   ├── theme.ts                   # MUI v6 dark theme + tokens DS (fonte da verdade visual)
│   ├── types.ts                   # Todos os tipos TypeScript + STATUS_CONFIG
│   ├── data.ts                    # CLIENTS[] (17) · DATA (junho) + DATA_JULHO — 452 itens, 2 meses
│   ├── lib/
│   │   ├── storage.ts             # localStorage + syncToCloud() + SYNC_KEYS
│   │   ├── users.ts               # NAME_MAP: 7 membros com role/emoji/color/glow (só visual)
│   │   ├── distribution.ts        # Distribuição de roteiros por dia útil
│   │   ├── roles.ts               # Permissões por cargo (fonte da verdade) — ver seção B
│   │   ├── activity.ts            # Log de ações (sm_activity_log)
│   │   ├── assignments.ts         # Fila de atribuições por usuário
│   │   ├── automationHealth.ts    # Lê _drive_scan_health + "Executar agora"
│   │   ├── productionIssues.ts    # Cards que travaram — alimenta o ProblemsPanel
│   │   ├── whatsapp.ts            # Links de aprovação (cliente + revisão interna) e mensagens
│   │   ├── entrega.ts             # destinoDaEntrega(tp) — Reel→3, resto→2. Botão e esteira usam a MESMA
│   │   ├── producaoEditor.ts      # entregas por autor, por dia e por mês (deduzidas dos carimbos)
│   │   ├── paineis.ts             # gavetas por responsável + editorDoCard (selo no card)
│   │   └── pesq/                  # 🎣 Ambiente PESQ (aba 24) — ilha de marca verde
│   │       ├── brand.ts           #   tokens PESQ + keyframes locais (não usar DS.* aqui)
│   │       ├── publicacoes.ts     #   modelo, status, lembretes, persistência
│   │       ├── mensagens.ts       #   texto do WhatsApp + envio assistido
│   │       └── usePesq.ts         #   estado da tela + relógio adaptativo
│   ├── shared/
│   │   ├── a11y.ts                # clickable() — role=button + tabIndex + Enter/Espaço
│   │   └── ui/                    # PageHero, KpiCard, EmptyState (kit compartilhado)
│   ├── mobile/                    # Camada mobile premium (framer-motion) — Kanban, TabBar
│   └── components/
│       ├── SplashScreen.tsx       # Tela de acesso — a CAPA da agência (laranja de propósito)
│       ├── splash/                # 🚀 fundo, paleta e preferência de movimento da capa
│       │   ├── palette.ts         #   objeto CAPA — não usar DS.* aqui
│       │   ├── SplashBackdrop.tsx #   8 camadas + canvas (partículas, brasas, onda)
│       │   └── useReducedMotion.ts#   lê prefers-reduced-motion em JS, não só em CSS
│       ├── MinhaProducaoPanel.tsx # "Quantos vídeos eu fiz" — topo do Meu Dia
│       ├── AccessManager.tsx      # Gerenciar senhas por cargo (somente Sócio/Head)
│       ├── ContentCard.tsx        # Card expansível: status, link, legenda, notas, histórico
│       ├── StatusChip.tsx         # Chip clicável com menu popover de status
│       ├── TodayTab.tsx           # Aba Hoje: atrasados + publicar hoje + resumo
│       ├── AgendaTab.tsx          # Aba Agenda: próximos 7/15 dias agrupados por data
│       ├── ProducaoTab.tsx        # Aba Produções: orquestra os 6 boards (filtros, KPIs, diálogos)
│       ├── producao/              # ⭐ o board, quebrado em módulos (2026-07-27)
│       │   ├── shared.ts          #   ColDef/col, toLocalDateInput, ALL_TYPES, constantes de roteiro
│       │   ├── MiniCard.tsx       #   Card do kanban + ReadyStrip + escada de atraso
│       │   ├── MiniKanban.tsx     #   Motor: dnd-kit, colunas droppáveis, ordem persistida
│       │   └── RoteirosBoard.tsx  #   Central de Roteiros (board 4) — outro produto, arquivo próprio
│       ├── AutomationHealthPanel.tsx # Saúde da automação do Drive (topo da Inbox)
│       ├── ProblemsPanel.tsx      # "Problemas para resolver" (topo dos boards)
│       ├── KanbanTab.tsx          # Aba Kanban: 8 colunas status v2 (hidden da nav)
│       ├── CalendarTab.tsx        # Aba Calendário: visão mensal com drag-to-reschedule
│       ├── ClientsTab.tsx         # Aba Clientes: progresso Posts/Reels, Drive, roteiros
│       ├── KaiqueTab.tsx          # Dashboard executivo (KPIs, 3 colunas em 4K)
│       ├── RecordingCenter.tsx    # Central de gravações de vídeo
│       ├── EditorMode.tsx         # Aba Editor: painel do editor de vídeo (Kaique)
│       ├── FinanceiroTab.tsx      # Aba Financeiro: gestão de mensalidades + auto-overdue
│       ├── EquipeTab.tsx          # Aba Equipe: visão por membro do time
│       ├── IATab.tsx              # Aba IA: agente de IA para operações em massa
│       ├── RoteirosIdeaTab.tsx    # ⚠️ aba 14, HIDDEN — a Central de Roteiros real é o board 'rot' no ProducaoTab
│       ├── ReviewViewer.tsx       # Revisão interna (rota pública /r/token/id) — grupo do WhatsApp
│       ├── TrafegoTab.tsx         # Aba Tráfego: campanhas pagas (Arthur+Robson)
│       ├── DesignTab.tsx          # Aba Design: Kanban do Jhones — criativos por urgência
│       ├── ClientPortal.tsx       # Portal público de feedback do cliente
│       ├── CreativeViewer.tsx     # Visualizador de criativo (rota pública /c/token/id)
│       ├── AIAgent.tsx            # Agente de IA para operações em massa
│       ├── ScaleAI.tsx            # Modal de chat multi-turn com contexto
│       ├── MonthlyReportModal.tsx # Relatório mensal (todos os 8 status v2)
│       ├── ErrorBoundary.tsx      # Class component — previne tela branca em crash
│       ├── pesq/                  # 🎣 Central de Publicações PESQ (aba 24)
│       │   ├── PesqCentral.tsx    #   a tela — orquestra indicadores, fila, cards e camadas
│       │   ├── PesqUI.tsx         #   primitivos da marca (superfície, botão, pílula)
│       │   ├── PesqPubCard.tsx    #   card da publicação + menu administrativo
│       │   ├── PesqLembretes.tsx  #   painel da fila de lembretes
│       │   ├── PesqDetalhes.tsx   #   painel lateral / bottom sheet com histórico
│       │   ├── PesqWhatsAppPreview.tsx # a conversa como ela vai chegar
│       │   └── …                  #   backdrop, logo, contagem, campos, estados, feedback
│       └── ...                    # outros modais e utilitários
├── functions/api/                 # 29 endpoints — inventário completo na seção G
│   ├── role-auth.ts               # Senhas por cargo — SHA-256, D1
│   ├── sync.ts                    # GET/POST sync key-value (app_data) ⭐ base de tudo
│   ├── portal.ts                  # Portal do cliente: tokens + feedback
│   ├── review.ts                  # Revisão interna: token por item + decisão
│   ├── ai.ts                      # Proxy Anthropic (Claude Haiku 4.5) · Groq de reserva
│   └── schema.sql                 # DDL: items, app_data, role_passwords, ig_*
└── public/sw.js                   # Service Worker: cache + push 7h
```

---

## Equipe (src/lib/users.ts — NAME_MAP)

| Usuário | Cargo (`role`) | Emoji | Cor |
|---|---|---|---|
| pradox | Sócio | 👑 | `#7C5CFC` roxo |
| testa | Sócio | 👑 | `#7C5CFC` roxo |
| kaique | Head · Fundador do painel | 🎬 | `#3B82F6` azul |
| jhones | Design | 🎨 | `#9CA3AF` cinza |
| kerges | Copy | ✍️ | `#9CA3AF` cinza |
| arthur | Social media + Tráfego | 📱 | `#9CA3AF` cinza |
| robson | Gestor de tráfego | 📈 | `#9CA3AF` cinza |

São **7 membros** (não 8). A identidade visual fica no **emoji + tom cool**: sócios roxo (liderança),
Head azul (marca), o resto cinza neutro (`MEMBER_GRAY`). Não voltar a dar cor própria por pessoa —
isso competia com o acento azul.

**Acesso ao AccessManager (Gerenciar Senhas):** Sócio + Head operacional (kaique)

---

## Tipos TypeScript (src/types.ts)

```typescript
type ContentType = 'Post' | 'Reel' | 'Story' | 'Carrossel' | 'Feed'

type Status = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7   // v2 — 8 estados

interface ContentItem {
  i: number           // ID único
  c: string           // Nome do cliente
  dt: Date            // Data de publicação
  tp: ContentType
  n: string           // Título do conteúdo
  s: Status           // Status inicial
  custom?: boolean
}

interface ItemState {
  status: Status
  title: string
  link: string
  caption: string
  notes: string
  responsible?: string        // key do NAME_MAP
  rejectionText?: string
  history?: HistoryEntry[]
  comments?: Comment[]
  engagement?: { likes?: number; comments?: number; reach?: number }
  sentToClientAt?: number
  approvedByClientAt?: number
  publishedAt?: number
  approvalToken?: string
  footageLink?: string
  assignedEditor?: string
  isTraffic?: boolean
  tags?: string[]
  priority?: 'alta' | 'media' | 'baixa'
}
```

---

## Abas e Navegação

**25 abas (índices 0–24).** Fonte da verdade: o array `navItems` em `App.tsx` (~linha 2471).
Os índices são **posicionais** — inserir uma aba no meio quebra `hiddenTabs` em `roles.ts`.
Para adicionar, **acrescente no fim**.

**Três listas mandam na navegação, e uma aba precisa entrar em todas:**

| Lista | Onde | O que decide |
|---|---|---|
| `navItems` | `App.tsx:2471` | existe, rótulo, ícone, flags |
| `NAV_GROUPS` | `App.tsx:2506` | em que grupo da sidebar aparece **no desktop** |
| `MOBILE_BAR` | `App.tsx:2519` | quais 4 abas ficam na barra inferior do mobile |

> ⚠️ **Aba fora do `NAV_GROUPS` some da sidebar mesmo sem `hidden`.** É o caso da
> **Hoje (1)**: ela não está em grupo nenhum, então não tem item de menu no desktop —
> chega-se nela pelo alerta "Ver Hoje →" (`alerts.ts`, `ctaTab: 1`) e pela busca ⌘K.
> A tabela abaixo lista `hidden`/`mobileHidden`, que é outra coisa.

Grupos hoje: Operação `[7,22,0,4,5,9]` · Clientes `[6,30,21,23]` · Equipe `[12,10,16,25–29]`.

> 🚫 **Abas removidas do painel (2026-09-28), a pedido do dono:** Financeiro (11), IA (13),
> Tráfego (15), Prospecção (17), Studio (18), Performance (19), Datas (20) e PESQ (24).
> Continuam no `navItems` com `hidden: true` — os índices são posicionais — e saíram
> **2026-09-29:** saíram também **Calendário (5), Editor (10) e Design (16)** — o trabalho
> deles vive em Produções (filtros Tipo/Encarregado) e na "Minha esteira"; cartões do
> Resumo e alertas de design agora abrem Produções. E saiu o **assistente de IA**: robô
> flutuante (`AIAgent`), botão/atalho Scale AI e o item dele na busca ⌘K (componentes
> seguem no repositório, só não são montados).
> **Onboarding (22) saiu (2026-09-29)** — da barra, do Resumo, do Meu Dia e dos alertas
> (os de onboarding e os de saúde do cliente, que só se tocavam nessa aba). Dados seguem no D1.
> ⚠️ **O poll de 30s não avança o `since` quando pula chave pendente** — antes avançava e a
> chave pulada nunca mais descia até um F5 (um navegador ficou com gavetas velhas e zerou a
> produção dos designers). E gaveta viva SEM membro não apaga o dono de `GAVETAS_ANTIGAS`.
> **Aba 32 "Calendário de postagem" (2026-09-29)** — `CalendarioPostagem.tsx`: grade
> mês/semana pela data de postagem (`programadoPara` quando Programado, senão `item.dt`),
> filtros Cliente/Tipo/Status/busca, contadores do período, clique no dia abre todos
> os conteúdos, arrastar remarca. **Só sócio e Social Media.** Editor e designer veem
> apenas a ENTREGA: sem data de postagem no card, na tabela, na edição rápida, no
> `ContentCard` e no Meu Dia (fila por `deliveryDate`). ⚠️ `TODAS_AS_ABAS` em
> `roles.ts` tem de crescer junto com o `navItems` — aba nova fora dele fica visível
> para todo cargo com lista.
> **Planner + publicação no Instagram (2026-09-30)** — o card tem **dia + hora de postagem**
> (`horaPostagem`, só Social/sócio vê). Cliente aprova (5) → fila **"Aguardando sua aprovação"** no
> topo do Calendário → **"Aprovar e programar"** leva a Programado (9) no dia/hora do card sem
> perguntar (sem hora, ou hora vencida, abre a janela). Regra pura em `lib/programacao.ts`.
> Cliente com Instagram conectado: `/api/instagram` guarda em `ig_scheduled` e o **cron (agora a cada
> minuto; scan/backup seguem de 5 em 5)** chama `run`: prepara a mídia 20 min antes, publica no
> horário, marca o card 7 + `publishedAt` + `igPermalink` e avisa (`ig_published`/`ig_failed`).
> Núcleo em `functions/api/_lib/ig-publish.ts` (`planejar`: Reel/story/post/carrossel ≤10;
> **imagem só JPG**, vídeo MP4/MOV). ⚠️ Invariantes: **quem publica é o servidor, nunca a aba** (antes
> o App publicava pelo navegador — sairia duplicado com a equipe logada, e agendava sozinho na
> aprovação do cliente, sem o Social; os dois saíram); **o card manda** — no `run` o card precisa
> estar em 9 com o mesmo horário, senão cancela; linha em `publishing` que morreu vira falha e
> **não** é tentada de novo (o post pode ter saído); a rota exige sessão SEMPRE (fora do modo
> observação) — conectar/desconectar só sócio, programar sócio+social, `run` só cron. Token vai no
> cabeçalho, nunca na URL, e nunca volta para o navegador. `IG_GRAPH_BASE` só existe para o
> simulador local (`.dev.vars`). Sair de Programado cancela o agendamento; remarcar reagenda.
> **Revisar e programar (mesmo dia):** "Aprovar e programar" SEMPRE abre o
> `calendario/ProgramarPostDialog` — prévia das peças (`GET action=previa`, a mesma regra que
> publica), redes **Instagram e/ou Facebook** com o @/Página exatos, descrição editável (vai para
> o card e para o post; contador 2200 + hashtags), **colab** (até 3 @, só Instagram, nunca story)
> e dia/hora. Um agendamento **por rede** (`ig_scheduled.rede`); a Página publica com o token
> DELA (`ig_tokens.fb_page_*`, obtido no setup) e sem preparação — foto, várias fotos num post
> (`attached_media`) ou vídeo; story de Página não sai pela API. O card vira 7 na PRIMEIRA rede
> que publicar; a outra continua valendo porque o `run` aceita card 7 quando a rede irmã já
> publicou. Links em `igPermalink`/`fbPermalink`. Remarcar muda só o horário (`reschedule`),
> mantendo redes, descrição e colab.
> **Aba 33 "Agendamento" (mesmo dia)** — `AgendamentoTab.tsx`, toda a parte de agendar do Social:
> **Para aprovar** (SÓ "Cliente ok" = 5, vídeo ou post — regra do dono; post em "Enviado" não
> entra), **Agendados** (9: onde sai, falhas, "Revisar / remarcar", "Desagendar" → volta a 5 e
> cancela a publicação), **Publicados · 14 dias** (links do post) e a conexão Instagram/Facebook
> (saiu do Calendário). Programado, o card vai para o Calendário (32); publicado pelo painel, vai
> para "Publicado" (7) na esteira. Na revisão, "Quando vai ao ar" é por atalhos (7 dias +
> horários comuns) com os campos nativos em `colorScheme: dark` — o Chrome pintava de azul.
> **"Publiquei manualmente"** (Para aprovar/Agendados): dia + hora (+ link opcional) → card vai
> para 7 com `publishedAt`, `publicadoManual`, e o DIA DA PAUTA vira o dia em que saiu (é o que o
> Calendário mostra); cancela a publicação automática pendente. **"+ Criar publicação"**: post que
> não veio da esteira — cliente, tipo, nome e mídia ANEXADA (upload em partes de 20 MB para o R2,
> `functions/api/midia.ts`, chave `anexos/<uuid>/<nome>`, GET público porque a Meta busca a mídia)
> ou link do Drive; nasce em 5 com `state.anexos` (mandam sobre o link) e abre a revisão depois do
> `forceSync`. ⚠️ **Na revisão o criativo é SEMPRE anexado pelo Social** (pedido do dono: "para
> não ter erro") — o criativo da esteira NÃO é usado nem mostrado; sem anexo não programa.
> "Criar publicação" é só upload (o link do Drive saiu). Dia e horário são escolhidos em
> `calendario/EscolherQuando.tsx` — **o mesmo seletor do Painel de Tráfego** (botão com a data →
> popover com ‹ mês ano ›, Dom–Sáb, dia em laranja, ponto no "hoje") + horário DIGITADO livre
> (`normalizarHora` em `lib/programacao.ts`: "1437", "14h30", "9:5") com atalhos. Os campos
> nativos do navegador saíram porque seguiam o idioma dele ("09/30/2026", AM/PM) e pintavam azul.
> Diálogos/menus/tooltips são grafite (`rgba(16,18,23,…)`), não mais o marinho `rgba(10,17,32,…)`.
> **Aba 36 "Cronograma" (2026-10-06)** — `CronogramaTab.tsx`: o "Relatório de postagens" do cliente
> no mês no layout da arte da agência (arte fixa 1600×900 que escala na tela; cresce se tiver muitas
> linhas). Filtros Cliente (carteira do mês) e Mês, "Só publicados", **Baixar imagem** (`html-to-image`).
> Lê os MESMOS cards do Calendário (`lib/cronograma.ts`, testado: data de postagem, título do card sem
> prefixo, resumo Reel/Design/Feed) — atualiza sozinho. Logo = `/logotipo.png` (transparente) recortado.
> Só sócio e Social (`roles.ts`, `TODAS_AS_ABAS` = 37). `semPrefixo` mudou para `lib/padraoEditorial.ts`.
> **Contrato com IA (2026-12-21) — só sócio.** Aba Clientes: ação "Contrato" no cliente e opção "Gerar o
> contrato agora" no Novo cliente (`clientes/ContratoDialog.tsx`). A IA (`/api/contrato`, Claude Opus 5.5,
> streaming NDJSON, sessão + sócio SEMPRE) parte do modelo da agência (`functions/api/_lib/contratoModelo.ts`,
> transcrito do PDF + 2 cláusulas novas, 35 no total; foro Atibaia) e adapta ao projeto: tira serviço não contratado, transforma os "Detalhes do
> projeto" em cláusulas. ⚠️ **Ela nunca vê CPF/CNPJ/endereço nem valor:** escreve tokens (`{{MENSALIDADE}}`,
> `{{CRONOGRAMA}}`… lista em `TOKENS_CONTRATO`) e `src/lib/contrato.ts` troca pelos valores (extenso, parcelas,
> término) e monta qualificação e assinaturas. Token inventado fica visível + aviso. Dados da agência NÃO vão para
> o git: `sm_contrato_agencia` (preenchido no diálogo); contratos em `sm_contratos` — as duas em `chaveSoDeSocio`,
> `SYNC_KEYS` e ramo no `applyRemoteSync`. PDF no navegador com jsPDF carregado só no clique (`lib/contratoPdf.ts`).
> Ao mudar o modelo, manter só tokens da lista (teste em `functions/api/_lib/__tests__/contratoModelo.test.ts`).
> **Aba 40 "Contratos"** (`ContratosTab.tsx`, grupo Comercial, só sócio; `TODAS_AS_ABAS` = 41): lista de `sm_contratos`
> (Abrir · Baixar PDF · Excluir), "Novo contrato" (cliente do cadastro ou nome digitado) e "Dados da agência". Abre o mesmo
> `ContratoDialog`. **"Testar sem IA (grátis)"**: `semIA: true` no `/api/contrato` devolve o modelo-padrão inteiro sem chamar a
> Anthropic (mesma sessão + sócio) — serve para testar dados, extenso, parcelas e PDF sem custo.
> **IA do contrato aprende (2026-12-22):** `lib/contratoAprendizado.ts` + `sm_contrato_licoes` (só sócio; SYNC_KEYS,
> `chaveSoDeSocio`, ramo no `applyRemoteSync`). O contrato gerado pela IA guarda `original`; ao Salvar/Baixar com cláusulas
> mudadas, o `ContratoDialog` pergunta "Ensinar à IA?" — o texto vira aprendizado SEM dado de cliente (valores voltam a token,
> nome/CNPJ/CPF/endereço viram marcador, CPF/CNPJ/e-mail/telefone soltos são apagados). Ajuste novo da mesma cláusula substitui
> o antigo. "Aprendizados da IA" (aba Contratos, `clientes/AprendizadosDialog.tsx`) lista, edita, apaga e aceita regra escrita à mão.
> O `/api/contrato` recebe `licoes` (até 40, ~60 mil caracteres) e elas entram no pedido valendo MAIS que o modelo. O PDF tem o
> logotipo no topo (o "Digital" branco é pintado de grafite no papel) e `lerDocumento` reconhece "CLÁUSULA…" sem `## `.
> **Carteira ativa + finalidade (2026-12-16) — vale sobre as notas abaixo no que diverge.**
> - **Carteira ativa = única lista dos filtros do painel.** No App, `allClients` é a carteira do mês
>   (`clientesNaCarteira`) e `cadastro` é a lista completa (aba Clientes, contatos, nomes). Calendário e
>   Cronograma filtram pela carteira do mês VISTO. Cliente fora dela com conteúdo no mês não entra no filtro:
>   quem avisa é a Conferência de clientes.
> - **"Desativar cliente"** (sócio e Social) substitui "Remover": some dos filtros e do painel, nada é apagado.
>   **"Todos os clientes"** (`clientes/TodosClientesDialog.tsx`) lista todos, com tipo e situação, e reativa.
> - **Finalidade** (`lib/finalidade.ts`, `ItemState.apenasEntrega`): Postagem (padrão) × **Apenas entrega** — só
>   Produções, só data de entrega (o `dt` é derivado dela na leitura), aceita cliente avulso digitado sem
>   cadastro. Telas de postagem recebem `itensPostagem` (`soPostagem`); tela nova de postagem deve receber também.
> - **Abas removidas:** Radar (21), Entregas (23), Artes Jhones (26), Vídeos dos editores (27). "Entregas do time" (25)
>   fica. Artes Julio (28): sócios + Arthur (`VEEM_ARTES_JULIO` em `roles.ts`, por pessoa).
> **Planejamento estilo CC (2026-10-06) — vale sobre as notas abaixo no que diverge.**
> - **Tipo padrão do cliente:** `PadraoCliente.segundo` = `'Post'` (Design) | `'Feed'` — o cliente é Reel + Design
>   OU Reel + Feed (`segundoTipo`, deduz de dados antigos). A meta do plano vai para o segundo tipo (`metaDoMes`).
> - **Meta do mês = exceção explícita:** criar o mês (distribuir/mexer em vaga) NÃO copia mais a meta
>   (`garantirMes`); só "Preferências do mês" com meta preenchida vira exceção (`excecaoDeMeta`).
>   `metaEfetiva(exceção, padrão, plano)`. Restaurar padrão refaz as vagas e MANTÉM a exceção de meta.
>   Meses antigos de produção com meta copiada (ARCA, Aventur, Chalés em out/26) seguem como exceção — iguais ao padrão hoje.
> - **6+6 começa forte ou fraca:** `comecaFraca` + `semanaForte()`; alterna sozinho.
> - **Só Reel · Design · Feed na criação** (`TIPOS_CRIACAO`, `rotuloDoTipo`): Calendário, painel do conteúdo,
>   card novo da Produção e EditItemDialog. Story/Carrossel antigos seguem válidos e aparecem só no próprio card.
>   `CriarPublicacaoDialog` (Agendamento) ficou de fora — lá Carrossel/Story são formato de publicação.
> - **Novo conteúdo = janela própria** (`calendario/NovoConteudoDialog.tsx`): cliente, nome, tipo, postagem (dia
>   clicado), horário, ENTREGA manual (vazia = fila decide), responsável e STATUS INICIAL. `EscolherQuando` ganhou
>   `rotulo`/`titulo`/`semHora` (serve para a data de entrega).
> - **Painel do conteúdo** edita também entrega manual (`deliveryDate`; null = fila) e responsável (via `reatribuir`,
>   a mesma fonte da Produção: gaveta + `assignedEditor`; dono lido por `donoDoCard`). Entrega manual na mesma
>   edição que muda a postagem não é sobrescrita pela fila.
> - **Lista do dia:** status clicável (menu com `ETAPAS_CONTEUDO`, passa pelo `setStatus` do App — mesma regra
>   `podeMover`), responsável e etiquetas no card, botões Arquivar / Excluir.
> - **Arquivar = o `sm_deleted` de sempre** (soft delete, sai de todas as telas). **Arquivados** (botão no
>   Calendário, `calendario/ArquivadosDialog.tsx`) lista os cards criados à mão arquivados: Restaurar (tira do
>   `sm_deleted`) e Excluir de vez (só sócio: tira do `sm_custom` e MANTÉM o id no `sm_deleted`, para cópia velha
>   não ressuscitar). Arquivar segue a regra antiga do excluir: sócio tudo, Social só "A fazer".
> - **Etiquetas globais:** `lib/etiquetas.ts` + `sm_etiquetas` ([{nome, cor}], SYNC_KEYS + ramo no applyRemoteSync).
>   O card continua guardando o NOME em `state.tags`; renomear/excluir na base aplica nos cards. Etiqueta antiga
>   fora da base aparece com cor neutra. Paleta `CORES_ETIQUETA` no `theme.ts`.
> - **Esteira (Produções) — só visual:** `producao/useEsteira.ts` dá à esteira a altura que sobra na tela (cada
>   coluna rola sozinha; antes uma coluna de 99 cards esticava a página a 11.723 px) e arrastar o FUNDO move a
>   esteira para os lados. O arraste de card é do dnd-kit: o fundo ignora `[data-kanban-card]`, botões e campos.
>   Cards um pouco mais compactos. Workflow, filtros e regras intactos.
> - Duplicações registradas para depois: abas 26–28 (por pessoa) × "Entregas do time" (25); "Hoje" × "Meu Dia";
>   nomes "Entregas" (23) × "Entregas do time" (25).
> **Calendário — vagas por data + fila inteligente (2026-10-05) — vale sobre a nota abaixo no que diverge.**
> - **Tipos:** Reel · Design · Feed (`ROTULO_TIPO`; internamente o Design segue `Post`). Cores
>   por tipo em `COR_TIPO_CONTEUDO` (`theme.ts`, categoria como `BRAND`): Reel azul `#4C8DFF`,
>   Design amarelo `#FFD400`, Feed roxo `#A78BFA` — card, vaga, filtro, contador, padrão e distribuição
>   usam `COR_TIPO`/`corDoConteudo` (`lib/padraoEditorial.ts`). Exceção pedida pelo dono à regra sóbria.
> - **Preferências do mês = VAGAS por data** (`Vaga {dia, tipo}`), guardadas no MESMO `sm_pref_mes`
>   (`MesDoCliente.vagas`). Sem vagas gravadas, o mês usa `gerarVagas` (TODAS as ocorrências dos dias
>   do padrão, sem forçar 4/6/8). Clicar no dia abre "Preferências deste dia" (+ Reel/Design/Feed,
>   × tirar); arrastar a vaga muda o dia — só naquele mês (`comVagas`, `moverVaga`, `removerVaga`).
>   **Vaga ocupada** (conteúdo do tipo no dia) continua salva e some da tela (`vagasLivres`).
> - **Distribuir** (`distribuirNasVagas`): cada conteúdo vai para a próxima vaga LIVRE do tipo, em
>   ordem de data, de hoje em diante; o que não couber volta como "sobra" (aviso). Prefixos tipo
>   "VIDEO -" são tirados (`semPrefixo`). **Restaurar padrão** (`restaurarMes`) só substitui as vagas
>   do mês pelas do padrão atual — não move nem apaga conteúdo (saiu o `planejarRestauracao`).
> - **Fila de entrega sem "−12 dias"** (`lib/datasEntrega.ts`): prioridade = publicação mais próxima;
>   começa hoje (dia útil); capacidade POR FRENTE `{video, design}` (`sm_capacidade_entrega`, formato
>   antigo numérico vale para as duas). Automático (card novo / publicação mudada → `recolocar`) só
>   empurra em cascata; Programado não repõe vaga; etapa final não volta. Visão Entregas mostra "V n/cap · D n/cap".
> **Calendário = planejamento do mês (2026-10-01).** Em cima do Padrão Editorial:
> - **Planos** 4+4 / 6+6 / 8+8 / personalizado (`PLANOS`, `lib/padraoEditorial.ts`). No **6+6** o
>   mês alterna semana FORTE (2 dias de cada) e FRACA (1 dia), pela semana da grade (`semanaDoMes`,
>   `diasDaSemana`, `diasPreferidosNoMes`); a distribuição usa TODOS os dias preferidos do mês.
> - **Preferências do mês** (`sm_pref_mes`, `lib/planejamentoMes.ts`): criar o mês (1ª distribuição
>   ou editar "Preferências do mês") COPIA o padrão; depois são independentes — mudar o padrão não
>   reescreve meses criados. "Restaurar padrão" é o único que sobrescreve (e refaz as datas como antes).
> - **Carteira mensal** (`sm_carteira`): tipo mensal × freelancer, mês de entrada e de saída
>   (`ativoNoMes`). Fora da carteira o cliente some do filtro naquele mês (conteúdo antigo fica).
>   Freelancer: sem preferências, distribuição nem restauração.
> - **Distribuir conteúdos** (`calendario/DistribuirDialog.tsx`): marca Reel/Feed/Post, informa
>   nomes (um por linha; vazio = o que falta para a meta) e mostra a prévia dia a dia.
> - **Entrega = publicação − 12 dias** (`lib/datasEntrega.ts`). Card novo nasce com `entregaInicial`
>   (nunca no passado nem em fim de semana); mudar a data no calendário refaz a entrega. **Reordenar
>   datas**: capacidade diária do time (`sm_capacidade_entrega`, padrão 10), só dias úteis, só
>   A fazer/Produção/Ajuste de cards reais publicando de 30 dias atrás em diante. O automático (card
>   novo/data mudada) só EMPURRA quem já tem entrega — programar não puxa outro, e card antigo sem
>   entrega não ganha uma sozinho. Visão **Entregas** mostra a fila com a carga "n/10" por dia.
> - Indicadores do cliente contra a meta, filtro de **etiquetas** (`state.tags`), "+N conteúdos" e
>   **painel lateral** (`calendario/EditarConteudoPainel.tsx`) que edita o MESMO card (cliente só em
>   card criado à mão — `ItemEditPatch.c`). As três chaves novas estão em `SYNC_KEYS` com ramo no
>   `applyRemoteSync` (mesmo evento `ds:padraoEditorial`).
> **Cadastro de clientes (2026-10-01)** — aba Clientes em cima da MESMA carteira (`sm_carteira`):
> `components/clientes/CadastroCliente.tsx` (inicial num quadrado neutro — a paleta de cor por
> cliente saiu da lista; só o relatório ainda usa a cor), **Novo cliente** (nome, nicho, segmento,
> cidade, tipo, mês de entrada, plano 4+4/6+6/8+8; mensal segue para escolher os dias),
> **Editar** (nome de EXIBIÇÃO — o nome original segue sendo a chave dos conteúdos —, nicho,
> cidade, tipo, entrada/saída e histórico mês a mês), **Remover cliente** = escolhe o mês de saída,
> nunca apaga. **Ordem**: manual (↑↓ no menu, `sm_ordem_clientes`, sincronizada) / A→Z / Z→A.
> Quem aparece no mês é a carteira (`situacaoNoMes`); "mostrar ocultos" revela os de fora.
> ⚠️ A aba antiga guardava tipo, "removido a partir de", meses de freelancer e nome de exibição
> SÓ no navegador (`sm_client_types`, `sm_client_deleted_from`, `sm_freelancer_months`,
> `sm_client_display_names`) — `migrarCarteiraLegada` traz isso para a carteira na 1ª abertura,
> sem sobrescrever o que a carteira já tem. **Gravações**: o formulário escolhe Mensal/Freelancer e
> só lista clientes desse tipo ativos no mês da gravação.
> **Aba 34 "Painel de Tráfego" (2026-10-02)** — `PainelTrafegoTab.tsx` embute
> `https://relatorio.agenciadigitalscale.com/` (o site não proíbe moldura) + "Abrir em nova aba"
> (o navegador pode isolar o login dentro da moldura). Grupo "Tráfego" na barra. Só sócios e o
> gestor de tráfego: o Robson tem cargo Social, então a liberação é POR PESSOA
> (`GESTORES_DE_TRAFEGO` em `roles.ts`, dentro do `getUserPerms`). **Aba 35 "Proposta"** (grupo
> "Comercial", só sócios) embute `https://proposta-c1d.pages.dev/` com o mesmo `SiteEmbutido`.
> `TODAS_AS_ABAS` = 36.
> **Clientes = visão operacional (2026-10-02)** — tela padrão da aba: lista à esquerda (busca,
> "Carteira em" mês, ordem, selo por cliente, "+ Novo cliente") e à direita o cliente escolhido
> (`components/clientes/VisaoOperacional.tsx`): Meta de publicação (padrão/plano × publicados no
> mês; Post = Design+Carrossel+Feed), Entregas totais, Estoque (3/4/5/9), Alertas, Cobertura
> (até quando a pauta futura está pronta sem buraco), Pipeline, Principais alertas e Próximas datas
> (publicação, gravação de `sm_recordings`, última movimentação do histórico). Regras puras em
> `lib/visaoCliente.ts` (testadas): urgente = entrega vencida em produção ou publicação passada sem
> ir ao ar; risco = vai ao ar em até 3 dias ainda em produção. Cards e Tabela antigos seguem nos
> links do rodapé da lista; Portal/Briefing/WhatsApp/… nos botões do detalhe e em "Mais opções".
> **Aba 25 "Entregas do time" (2026-10-01, era "Designers")** — `DesignersTab.tsx`: vídeos do
> editor + artes dos designers, filtros de período, **Tipo** (Tudo/Vídeos/Artes), **Pessoa** e
> **Cliente**; totais, ranking, cartão por pessoa, calendário diário, por cliente e auditoria.
> Pessoas = `membrosDoCargo('editor')` + `('design')`; tipo pelo card (Reel = vídeo). Mesma conta
> da produção (`CONTA_POR_ENTREGA`). Só sócios. ⚠️ `contarEntre` contava registro manual pelo
> `itemId` (todos -1) e juntava todos num só — agora usa `chaveArte`, como o resto.
> **O anexo manda, não o tipo do card (2026-10-01):** card Reel em que o Social anexou só
> arte sai como post (1 imagem) ou carrossel (várias) — no Instagram e no Facebook; com vídeo,
> segue Reel. PNG vira JPG no navegador antes de subir (`paraJpeg` em `lib/anexos.ts`, fundo
> branco no lugar da transparência), porque pela integração o Instagram só aceita JPG.
> Nome com ".." era recusado nas partes do upload ("Parte inválida") — `nomeSeguro` colapsa.
> **Link do material (2026-09-30):** `ItemState.linkMaterial` — o editor/designer cola no card
> (Revisão → Ajuste, status 2–6; também no "Editar conteúdo") o link do vídeo/arte FINAL. Só em
> **Aprovado (3)** e só para **Social/sócio** (2026-10-01, pedido do dono) o card mostra
> **"Copiar mensagem p/ cliente"** — antes disso, "Link do material salvo": a mensagem padrão (`generateApprovalMessage`) com
> esse link, pronta para colar no WhatsApp (`producao/LinkMaterial.tsx` + `lib/linkMaterial.ts`).
> Campo próprio e não o `link`, porque a esteira/Inbox reescreve o `link` ao vincular arquivo.
> **Link único + envio único (2026-10-02) — vale sobre as duas notas abaixo.**
> - **Fonte única do link:** `linkDoMaterial(state)` (`lib/linkMaterial.ts`). Escrita SEMPRE em
>   `state.linkMaterial`; `linkMaterial` definido (até vazio) manda; card antigo sem ele cai no
>   `state.link` legado (link existente não some); só vale URL — nome de arquivo nunca vira link.
>   Usam: "Colar link do material" (card externo), "Link do criativo" do card aberto (campos +
>   diálogo) e da edição rápida (que tinha DOIS campos — virou um), Agendamento, lembrete e
>   mensagem. O `state.link` segue sendo o campo da esteira/Inbox (prévia/revisão), não da mensagem.
> - **Mensagem:** `mensagemDeAprovacao` (`lib/whatsapp.ts`) é a ÚNICA que monta o texto (um ou
>   vários conteúdos) e termina com `AVISO_24H`. O aviso é SÓ texto — não existe timer.
> - **Envio:** `enviarAoCliente` no `App.tsx` é a rotina única (cargo, link, mensagem, status 4,
>   copiar, WhatsApp/grupo, trava de 5s contra disparo duplo). `sendToClientNow` e
>   `handleBulkSendToClient` só delegam. No quadro, `pedirEnvio` (ProducaoTab) é a única porta:
>   botão "Copiar mensagem p/ cliente", arrastar/seta para "Enviado", card aberto e Inbox. Sem link
>   abre a edição do card ("Link do criativo") — o usuário salva e clica de novo. Saíram: a
>   confirmação própria do arraste no MiniKanban (duplicava), o portal do card aberto
>   (`/api/portal` + diálogo de link), `openWhatsAppApproval`, `generateApprovalUrl`,
>   `mensagemDoMaterial` e o `requestSendToClient`.
> **"Enviar ao cliente" também usa o link do material (2026-10-01):** o link do portal
> (`/c/token/id`) SAIU do envio — `sendToClientNow`, o envio em lote e o lembrete montam a
> mensagem padrão com `linkMaterial`, copiam (`copiarTexto`) e abrem o WhatsApp/grupo quando
> há contato. Card sem `linkMaterial` não envia (aviso ao editor); só Social/sócio envia. Sem
> portal, a aprovação NÃO volta sozinha: o Social marca "Cliente ok" (5) no card. A conferência
> de formato (`riskBeforeSending`), o `warmMirror` e o `warmCreativeSet` saíram desse caminho.
> No **Agendamento** (linha e revisão) aparece o link do material (`calendario/LinkDoMaterial.tsx`,
> reserva: o `link` do card) para o Social baixar e anexar. `/api/*` do planner lê a resposta com
> `lib/respostaApi.ts`: quando o Worker cai e a Cloudflare devolve HTML, a tela mostra o título
> da página em vez de só "Erro 500".
> (Histórico do mesmo dia:) **"Trocar mídia" na revisão**: o Social sobe o conteúdo final ali mesmo
> (`calendario/UploadMidia.tsx`, o mesmo do Criar publicação — arrastar, prévia, progresso,
> reordenar ‹ ›, remover); a prévia das redes é refeita com a mídia nova (`POST action:'previa'`
> com `anexos`) e o `schedule` recebe os `anexos` no corpo (o card pode não ter sincronizado).
> Programar grava `anexos` + `link` no card. ⚠️ **Saiu a regra antiga "Cliente ok + link colado → Publicado"** (`updateItem`):
> hoje o link do card é o CRIATIVO, e ela pulava o agendamento. Conectar clientes: em
> "Instagram e Facebook", **"Conectar todos de uma vez"** — o sócio cola o token do usuário do
> sistema, `action:'discover'` lista `/me/accounts` (Páginas + Instagram ligado) e
> `lib/vinculoContas.ts` SUGERE o cliente de cada (nome/@; empate ou nome < 3 letras = sem
> sugestão; nunca casa sozinho). Conectar = um `setup` por cliente. Badge na barra = tamanho da
> fila. O Calendário não lista mais a fila: só um aviso que leva à aba 33. Só sócio e Social
> (`roles.ts`, `TODAS_AS_ABAS` = 34).
> **Padrão Editorial (2026-09-29)** — `lib/padraoEditorial.ts` (funções puras, testadas) +
> `sm_padrao_editorial` (SYNC_KEYS + ramo no applyRemoteSync). Por cliente: dias da semana
> por tipo (Reel / Post Design / Post Feed) e meta do mês (vazio = plano do cliente). É
> BASE, não trava: o "+" de cada dia cria qualquer tipo em qualquer dia; no dia dá para
> trocar tipo, data e excluir (Social só exclui "A fazer"; sócio, tudo). "Distribuir mês"
> cria só o que falta para a meta, nos dias do padrão, de hoje em diante. "Restaurar
> padrão" (com confirmação) devolve os "A fazer" do mês aos dias do padrão e completa a
> meta — **não apaga pauta** (apagar levava pauta escrita junto; medido no teste). O
> `addItem` passou a garantir id único (`ultimoIdRef`): a distribuição cria vários cards
> no mesmo milissegundo.
> do `NAV_GROUPS` (os grupos Marketing, Inteligência e Administração sumiram junto),
> da busca ⌘K (`CommandBar`, `GlobalSearch`) e do "Ir direto ao trabalho" do Meu Dia.
> O alerta de mensalidade atrasada (`alerts.ts` §8) foi desligado: apontava para o
> Financeiro. **Trava central:** `tabBlocked` no `App.tsx` devolve ao Meu Dia qualquer
> caminho que ainda tente abrir uma aba escondida. A tabela abaixo é anterior à remoção.
>
> **Dashboard (7) = Resumo (2026-09-28):** `DashboardResumo` — 4 KPIs (atrasados, vencem hoje,
> com o cliente, publicados no mês) + um cartão por aba (Produções, Calendário, Clientes,
> Gravações, Onboarding, Equipe) com um número, um gráfico simples e "Abrir →". Números em
> `lib/resumo.ts` (testado), com a regra `isRealLate` — inclusive no risco do cliente. A
> visão completa antiga (`KaiqueTab`) segue no botão "Visão detalhada".
> Revisado no mesmo dia: os cartões seguem os grupos da barra lateral e cobrem SÓ abas ativas
> (Operação: Produções, Calendário, Gravações, Onboarding · Clientes: Clientes, Radar, Briefings,
> Entregas · Equipe: Equipe, Editor·Vídeo, Design). Resto das abas removidas também saiu de outras
> telas: Meu Dia sem "Receita recorrente" (Financeiro/Prospecção) e sem Tráfego (Arthur; Robson
> usa a GenericView); Radar com peso ZERO no Financeiro e sem "MRR previsto"; visão detalhada sem
> o link para Performance.

| Índice | Aba | Desktop | Mobile |
|---|---|---|---|
| 0 | Meu Dia | ✅ | ✅ barra |
| 1 | Hoje | ⚠️ fora da sidebar (só ⌘K / alerta) | ✅ "Mais" |
| 2 | Agenda | ✅ | ❌ (Meu Dia cobre) |
| 3 | Kanban | `hidden` | `hidden` |
| 4 | **Produções** ⭐ | ✅ | ✅ |
| 5 | Calendário | ✅ | ✅ |
| 6 | Clientes | ✅ | ✅ |
| 7 | Dashboard | ✅ | ❌ |
| 8 | Timeline | `hidden` | `hidden` (mobileOnly) |
| 9 | Gravações | ✅ | ✅ |
| 10 | Editor | ✅ | ❌ |
| 11 | Financeiro 🔒 | ✅ | ❌ |
| 12 | Equipe 🔒 | ✅ | ❌ |
| 13 | IA | ✅ | ❌ |
| 14 | Roteiros | `hidden` | `hidden` |
| 15 | Tráfego 🔒 | ✅ | ❌ |
| 16 | Design 🔒 | ✅ | ❌ |
| 17 | Prospecção 🔒 | ✅ | ✅ |
| 18 | Studio | ✅ | ❌ |
| 19 | Performance | ✅ | ❌ |
| 20 | Datas | ✅ | ❌ |
| 21 | Radar | ✅ | ❌ |
| 22 | Onboarding | ✅ | ❌ |
| 23 | Entregas | ✅ | ❌ |
| 24 | PESQ 🎣 | ✅ | ✅ "Mais" |

🔒 = ocultável por cargo via `hiddenTabs` em `roles.ts` · ⭐ `highlight: true`

### navItem flags
- `hidden: true` — não aparece em lugar nenhum (acessível só por código/atalho)
- `mobileHidden: true` — só no desktop sidebar
- `mobileOnly: true` — só faz sentido no mobile
- `highlight: true` — glow azul + dot pulsante mesmo sem seleção

---

## Persistência de Dados

### Dupla Camada (offline-first)

**localStorage** → imediato, sem latência  
**Cloudflare D1** → sync em background via `POST /api/sync`

| Chave localStorage | Conteúdo |
|---|---|
| `sm_states` | `Record<number, ItemState>` |
| `sm_custom` | `ContentItem[]` criados manualmente |
| `sm_deleted` | `number[]` IDs deletados |
| `sm_edits` | Edições sobre itens originais |
| `sm_roteiros` | Roteiros por cliente |
| `sm_client_folders` | Links Drive por cliente |
| `sm_financeiro` | Mensalidades |
| `sm_trafego` | Campanhas pagas |
| `sm_client_phones` | WhatsApp por cliente |
| `sm_client_colors` | Cor personalizada por cliente |

---

## IDs dos Dados

Regra: `(mêsIndex - 4) * 1000 + posição` — evita colisão de estados no D1.

| Mês | Range de IDs | Existe em `data.ts`? |
|---|---|---|
| Junho 2026 | 1001–1226 | ✅ `DATA` (226 itens) |
| Julho 2026 | 2001–2226 | ✅ `DATA_JULHO` (226 itens) |
| Agosto 2026 | 3001–3226 | ❌ |
| Setembro 2026 | 4001–4226 | ❌ |
| Outubro 2026 | 5001–5226 | ❌ |
| Novembro 2026 | 6001–6226 | ❌ |
| Dezembro 2026 | 7001–7226 | ❌ |
| Janeiro 2027 | 8001–8226 | ❌ |

> ⚠️ **Só existem DOIS meses semeados, e ambos já passaram** (conferido em 2026-08-14).
> `src/data.ts` exporta exatamente `DATA` e `DATA_JULHO` — 452 itens, não os 1.582 que
> este documento afirmava. Agosto→Janeiro chegaram a existir (commits `0514e1e`…`cfbf51d`)
> e foram **removidos de propósito** em `be8e50d` (30/05), junto com Maio.
>
> **Não existe mês "Maio 2026" nem a faixa 1–226.** O export chama-se `DATA` sem sufixo,
> o que fazia parecer o primeiro mês da série — mas os IDs dele são 1001–1226, ou seja,
> **junho**. Ao ler `DATA`, pense "junho".
>
> **Semear mês é decisão da equipe, não automação.** Quem monta o calendário é o social
> media, na mão. O `npm run gen-mes` existe e funciona, mas não é o fluxo — não rode por
> conta própria. Se um dia for usado, o novo export precisa ser **concatenado em três
> lugares** (`App.tsx:735`, `CreativeViewer.tsx:51`, `ReviewViewer.tsx:88`); esquecer os
> dois últimos faz o painel enxergar o mês e a página pública do cliente não, e o link do
> WhatsApp abre em "conteúdo não encontrado".

#### "452 atrasados": atraso é o que alguém começou (2026-08-14)

Como os meses semeados ficam no banco e a operação real roda em card criado à mão, junho
e julho viraram **452 itens permanentemente vencidos**. Medido: desses 452, **11 foram
tocados alguma vez**; a operação de verdade são 894 cards manuais, 679 já publicados.

O efeito era um alarme que nunca podia ficar verde, em todo lugar ao mesmo tempo:

- chip **"452 atrasados"** no topo de **toda** tela do painel (`App.tsx` `headerStats`)
- **badge vermelho** em todo item da sidebar e os 17 clientes em alerta (`navBadges`)
- **push das 7h** dizendo "⚠️ 452 atrasados" no celular de todo mundo, toda manhã
- alerta **crítico** de pipeline para sócios e Head (limiar é 12 — ver `alerts.ts`)
- KPIs do Meu Dia, do Dashboard, da lista de Clientes e da aba Hoje
- e o número ia no **contexto da Scale AI**, que passava a opinar sobre um incêndio inexistente

A regra está em **`src/lib/todaySignals.ts`** e vale para o painel inteiro:

| Função | Uso |
|---|---|
| `isRealWork(item, state)` | é trabalho de alguém? `custom === true` **ou** estado tocado |
| `isRealLate(item, state, now)` | aberto + data passada + `isRealWork` |
| `realLateItems` / `countRealLate` | a lista e o número, para as telas |
| `computeTodayBuckets` | os baldes do celular (`MobileToday`) |

Três detalhes que não são óbvios:

1. **`isOpenStatus`, nunca `status < 7`.** O 8 legado é numericamente maior que o 7, então
   `< 7` deixava passar card parado nele — e ainda há 8 gravado no D1 de quem não abriu o
   painel desde a migração 8→2.
2. **Comparação por DIA**, não por instante: senão um card de hoje às 12h conta como
   atrasado às 14h.
3. **`custom === true` basta**, sem olhar o estado. Card criado à mão é trabalho por
   definição, e sumir por excesso é pior que aparecer a mais — tiraria da tela um card que
   alguém digitou. Hoje o `addItem` grava `title` junto, então `hasBeenTouched` acertaria
   por consequência; a regra explícita fecha o buraco do título vazio.

> ⚠️ **Ao criar contagem de atraso nova, use estas funções.** O padrão
> `status !== 7 && dt < today` estava duplicado em ~20 pontos, cada um com uma variação
> sutil (`< 7`, `!== 7`, `statusBefore(…, 3)`, `isPreClientStatus`), e foi por isso que a
> correção precisou de doze edições. Sobrou cauda de propósito em telas locais
> (`KanbanTab` — oculta da navegação —, `ClientFocusModal`, `EquipeTab`, badge por card do
> `KaiqueTab`): ali o recorte é por cliente ou por responsável e o impacto é pequeno.

---

## API Cloudflare

| Endpoint | Método | Uso |
|---|---|---|
| `/api/sync` | GET/POST | Sync key-value geral |
| `/api/role-auth` | POST | Senhas por cargo (SHA-256) |
| `/api/portal` | POST | Portal do cliente |
| `/api/ai` | POST | Chat — **Anthropic Claude Haiku 4.5**, com Groq (Llama 3.3 70B) de reserva |
| `/api/stream` | GET | Streaming de vídeo Drive |

> Inventário completo dos **29** endpoints na seção G.

---

## Scripts npm

```bash
npm run dev        # Vite em :5173 (só o front — NÃO sobe wrangler junto)
npm run build      # tsc + vite build → dist/
npm run typecheck  # tsc --noEmit, sem gerar arquivo
npm run lint       # eslint (0 erros hoje; os avisos são do React Compiler)
npm run test       # vitest run — suíte completa
npm run deploy     # Build + deploy Cloudflare Pages (confere no fim)
npm run verify-deploy  # "subiu mesmo?" — compara o build local com o que está no ar
```

> ⚠️ **"Deployment Active" NÃO quer dizer que subiu (medido em 2026-09-02).** O
> Cloudflare Pages listou o commit `d20bca4` como **Active** e continuou servindo
> o pacote anterior. CI verde, push aceito, deploy Active — e o recurso não
> existia no navegador de quem abria o painel. Quem descobriu foi o dono do
> produto, clicando num botão que não estava lá.
>
> Não era cache de borda (`max-age=0, must-revalidate`, sem HIT) nem Service
> Worker: a origem entregava assets velhos. O build anterior (`affaf4f`) estava
> lá; só o último não chegou.
>
> **Conferir:** `npm run verify-deploy` compara os assets com hash do
> `dist/index.html` local com os que a URL de produção referencia — o hash é de
> conteúdo, então nome igual é conteúdo idêntico bit a bit. O `npm run deploy`
> já roda isso no fim.
>
> **Diagnosticar à mão**, quando "não aparece" e o commit está na `main`: pegue o
> nome do chunk que o `index-*.js` **de produção** referencia e procure uma
> string do recurso novo dentro dele. **Não procure no `index-*.js`** — o app é
> dividido em chunks, e recurso de aba vive no chunk da aba (`ProducaoTab-*.js`,
> `MeuDiaTab-*.js`, `EditorMode-*.js`). Procurar no lugar errado dá "não está lá"
> para código que está. Uma string que já existia antes serve de controle: se o
> menu de lote tem `"Tirar do painel"` e o novo também, o build velho traz 1 e o
> novo traz 2.
>
> **Resolver:** `npm run deploy` sobe o build local direto, com as Functions
> junto — o `wrangler.toml` declara os bindings do D1 e do R2, e o log tem que
> dizer "Compiled Worker successfully" e "Uploading Functions bundle".
>
> A conferência **não está no CI** de propósito: lá ela compararia o build do CI
> com o que o Cloudflare construiu, e ainda não se sabe se os dois ambientes
> geram o mesmo hash. Se não gerarem, vira alarme falso permanente — e alarme
> falso ensina a ignorar o alarme.

> As Pages Functions **não sobem com `npm run dev`**. Para exercitar `/api/*` local,
> rode `npx wrangler pages dev dist` num segundo terminal depois do build.

**Testes:** `vitest.config.ts` inclui `src/**/*.test.ts` **e** `functions/**/*.test.ts` —
a sessão e a auditoria são o cadeado do painel e precisam de teste como qualquer lógica.
Rodam em `node`; o `session.ts` só usa Web Crypto, que existe lá.
São **537 testes em 39 arquivos** (2026-09-01).

> ⚠️ **`npm run typecheck` cobre `src/` E `functions/` desde 2026-09-01.**
> Até então o `tsconfig.json` tinha `include: ["src"]`, e os 28 endpoints
> **nunca** foram verificados. O que estava escondido ali não era teoria — três
> defeitos reais, todos aprovados por typecheck, lint, 562 testes e CI:
>
> 1. **`sync.ts` chamava `protectMediaLinksValue(env.DB, valor)`** numa função
>    que recebe **um** argumento. O JavaScript ignora o extra, então a função
>    recebia o BANCO no lugar do valor, não reconhecia como objeto simples e
>    devolvia `'{}'`. **Toda gravação de `sm_media_links` era apagada.** É a
>    causa do `sm_media_links` vazio que este documento já registrava como
>    sintoma sem explicação — e que obrigou o `riskBeforeSending` a tirar o
>    `fileId` do link do card em vez do registro.
> 2. Um `return null` no `portal.ts`, numa função tipada para devolver objeto:
>    derrubaria a página do cliente.
> 3. Uma coluna lida sem estar no `SELECT` — sempre `undefined`, fazendo a
>    guarda nunca cortar.
>
> A configuração é separada (`tsconfig.functions.json`) de propósito: o Worker
> tem `D1Database`/`Request`/`Response` e **não** tem `window`. Misturar os dois
> deixaria o frontend enxergar API de Worker e vice-versa.
>
> Verificado por mutação: reintroduzir o bug do argumento faz o `typecheck` sair
> com código 2, e o CI fica vermelho.

**Lint:** `npm run lint` sai **0** hoje — e passou a valer alguma coisa em 2026-08-14.
Antes ele acusava 173 erros e falhava sempre, o que é o mesmo que não ter lint. Duas causas,
nenhuma delas defeito de código:

- **70 `no-undef` em `scripts/` e `tools/`** — o config só dava globais a `src/` e
  `functions/`, então `console`, `process` e `__dirname` apareciam como não declarados em
  script de Node que sempre funcionou. Resolvido com um bloco próprio para esses caminhos.
- **90 erros do React Compiler.** O `recommended` do `eslint-plugin-react-hooks` v7 passou
  a incluir as regras do compiler (`preserve-manual-memoization`, `set-state-in-effect`,
  `refs`, `purity`, `static-components`, `immutability`). O projeto **não usa o compiler** —
  elas dizem "isto impediria a otimização automática", não "isto está quebrado". Viraram
  **aviso**: continuam visíveis (103 hoje, boa pista de onde o estado é costurado à mão) sem
  enterrar defeito de verdade no ruído.

> `react-hooks/rules-of-hooks` continua **erro**, e hoje não há nenhuma violação. Essa é a
> que quebra o React de verdade — se ela acender, é bug, não estilo.

> No Windows o pool padrão do vitest às vezes derruba um worker (`tinypool`, erro de
> `ChildProcess`) sem nenhum teste falhar. Se acontecer, confirme com
> `npx vitest run --pool=forks --poolOptions.forks.singleFork` antes de sair caçando bug.

> ⚠️ **Dev server e o otimizador do Vite.** Depois de criar arquivos novos, o `:5173` pode
> passar a servir **duas cópias do React** (sintoma: `Cannot read properties of null
> (reading 'useState')` + aviso de `@emotion/react` duplicado + dois hashes `?v=` nos
> chunks). É cache do dep-optimizer, não o seu código — `rm -rf node_modules/.vite` e
> subir de novo. Na dúvida, `npm run build && npm run preview` é o teste honesto.

---

## Convenções de Código

- **Sem comentários** exceto quando o "porquê" não é óbvio
- **Alias `@/`** mapeia para `src/`
- **TypeScript strict** — sem `any` implícito
- **MUI v6** para todos os componentes — sem bibliotecas de UI paralelas
- **Estado global em App.tsx** — sem context/store externo
- **Breakpoints xl obrigatórios** em todo componente UI

---

## Próximos Passos

- [x] Portal do cliente: aprovação em batch + comentário livre
- [x] Relatório mensal automático por WhatsApp — botão "Enviar para todos" no MonthlyReportModal
- [x] Prospecção: 20 templates gastronômicos, funil de conversão, pitch IA especializado
- [x] Modo apresentação: slideshow fullscreen com auto-play, teclado, dot indicators
- [x] Redesign SaaS azul/ciano (2026-07-15) — 6 ondas, concluído
- [x] Revisão interna via grupo do WhatsApp (2026-07-16) — `/r/:token/:itemId` + `/api/review`
- [x] Fluxo enxuto de produção (2026-07-27) — coluna "Pronto" removida, esteira dispara em
      Produção, WhatsApp da revisão virou botão manual; migração 8→2 automática
- [x] Quebra do `ProducaoTab` (2026-07-27) — 5.563 → 2.459 linhas, em `components/producao/`
- [x] "Problemas para resolver" + painel "Saúde da automação"
- [x] Testes de sessão e auditoria (2026-07-28) — hoje são **537 testes em 39 arquivos**
- [x] **Guarda nos endpoints que gastam dinheiro (2026-08-14)** — `_lib/panel-guard.ts` em
      `/api/ai`, `/api/creative`, `/api/transcribe`, `/api/places`, `/api/apify`,
      `/api/meta-ads`, `/api/instagram` e no `GET /api/viewer-log`. Em **modo observação**:
      nada bloqueia até `PANEL_REQUIRE_AUTH=1`. 11 testes.
- [ ] **Virar a chave `PANEL_REQUIRE_AUTH`** — esperar a auditoria mostrar `auth` subindo e
      `lastAt` congelado nessas rotas, então `wrangler pages secret put PANEL_REQUIRE_AUTH`
      (valor `1`). É independente do `SYNC_REQUIRE_AUTH` e bem menos arriscado: derrubar o
      `/api/ai` por engano tira a aba IA, não o painel inteiro.
- [x] **Onda 2 da guarda (2026-09-22)** — `guardPanelRoute` (modo observação) em
      `/api/items`, `/api/drive`, `/api/drive-files`, `/api/drive-folders`,
      `/api/drive-videos`, `/api/fetch-doc` e o GET de `/api/notifications`. Ficaram
      **de fora de propósito**: `/api/mirror` (o `sweep` do cron chega com
      `Bearer CRON_SECRET`, que o panel-guard não conhece — fechá-lo mataria a faxina
      automática) e `/api/thumb` (é o poster/`og:image` das páginas públicas do
      cliente — 401 ali quebraria a tela do cliente quando a chave virar). Observação
      até `PANEL_REQUIRE_AUTH=1`.
- [ ] **Fechar o `/api/sync`** — `SESSION_SECRET` **já configurado** (passos 1–2 pagos).
      Falta o `lastAt` do **`GET`** congelar antes de ligar `SYNC_REQUIRE_AUTH`; o do
      `POST` já congelou. Ver "Fechando o /api/sync" — inclusive as duas armadilhas de
      leitura da auditoria (`count` é cumulativo; `curl` conta como anônimo).
- [x] **"452 atrasados" (2026-08-14)** — `isRealWork`/`isRealLate` em `todaySignals.ts`,
      adotados no chip do cabeçalho, badges da sidebar, push das 7h, alerta de pipeline,
      contexto da IA, Meu Dia, Dashboard, Clientes e Hoje. 16 testes novos.
- [ ] **Cauda da mesma regra** — `KanbanTab` (oculta), `ClientFocusModal`, `EquipeTab` e o
      badge por card do `KaiqueTab` ainda contam à mão. Recorte local, impacto pequeno.
- [x] **Central de Publicações PESQ (2026-08-26)** — aba 24, ambiente de marca verde com
      identidade própria (`lib/pesq/brand.ts`), fila de publicação manual, lembretes com
      contagem regressiva e prévia da mensagem do WhatsApp. 34 testes. Ver "Ambiente PESQ".
- [ ] **Envio automático do lembrete PESQ** — hoje é assistido (abre o WhatsApp com o texto
      pronto). Precisa de um provedor de API (`/api/whatsapp`); o modo `automatico` já está
      previsto em `PESQ_ENVIO_MODO`. Enquanto não existir, **não** dizer "conectado" na tela.
- [x] **Baixar o original (2026-08-20)** — `?dl=1` no `/api/stream` + botão no viewer +
      linha na mensagem do WhatsApp. Encerra o pedido de "manda aberto".
- [ ] **Bitrate adaptativo — a correção do travamento.** O peso é a causa: mediana de
      **91 MB** (≈16 Mbps num Reel de 45s) contra um 4G que sustenta bem menos; o vídeo
      não baixa na velocidade em que toca. E **24 dos 113 vídeos são `.mov`**, que o
      Android recusa antes de decodificar (~21% que simplesmente não abrem em metade da
      base) — invisível para quem só testa no iPhone, porque o Safari toca.
      Cloudflare Stream resolve os dois: em conexão ruim cai de rendição e **continua
      tocando** em vez de travar, e normaliza tudo para HLS. Encoding é grátis;
      armazenamento US$ 5/1.000 min, entrega US$ 1/1.000 min — na escala da agência,
      ~US$ 2/mês. Encaixe: o `mirror.ts` já copia para o R2, e o Stream ingere por URL;
      guardar o UID em `drive_videos` e o `CreativeViewer` usa o player quando existir,
      caindo no `<video>` atual enquanto codifica. **Precisa de `STREAM_API_TOKEN`.**
      O `/api/viewer-log` já dá a linha de base para provar que melhorou.
- [ ] **Cron 401** — `lastCronAt` nunca aparece em `_drive_scan_health`, enquanto o scan
      manual funciona. `CRON_SECRET` ausente/divergente entre o worker e o Pages.
- [x] **Entrega do vídeo vai direto para o Social (2026-09-01)** — botão "Finalizei" sem
      checklist obrigatório e sem WhatsApp automático; Reel vai para "Pronto p/ enviar" (3).
      Regra única em `lib/entrega.ts`, usada pelo botão e pela esteira. Ver "A esteira".
- [x] **Contagem de entregas por editor (2026-09-01)** — `lib/producaoEditor.ts` deduz a
      entrega dos carimbos que o card já tem, credita por gaveta/`assignedEditor`/
      `responsible` e conta um vídeo uma vez só. Tela: `MinhaProducaoPanel` no Meu Dia.
      35 testes. Ver "Quantos vídeos eu fiz?".
- [x] **Quem edita, visível no card + escolha na criação (2026-09-01)** — pílula com o nome
      na cor da gaveta; `painelDoCard` passou a ler `assignedEditor`; o diálogo de novo
      card tem "Quem vai editar/criar", opcional. 6 testes.
- [x] **Tela de acesso: azul petróleo (2026-09-01)** — fundo em camadas, painel em vidro
      azul-marinho, laranja reservado ao CTA. Paleta em `components/splash/palette.ts`.
      Ver "Tela de acesso".
- [x] **CI antes do deploy (2026-09-16)** — `.github/workflows/ci.yml`. O job
      `verificar` (typecheck · lint · testes · build) roda a cada push desde 2026-09-10.
      O **portão** foi armado em 2026-09-16: o auto-deploy do Git no Cloudflare foi
      desligado e o job `deploy` (dormente até `vars.CI_DEPLOY == 'true'`) passou a
      publicar via `wrangler pages deploy` **só depois** do `verificar` verde. Secrets
      `CLOUDFLARE_API_TOKEN` + `CLOUDFLARE_ACCOUNT_ID` no repositório. Reverter = religar
      o Git no Cloudflare e apagar a variável `CI_DEPLOY`, sem tocar em código.
- [ ] **Sem estado de "perfil selecionado" na tela de acesso** — o pedido de 2026-09-01
      previa um, mas o fluxo real troca de passo (`select` → `password`) ou entra
      direto, então não há momento em que o card fique selecionado na tela. Se o login
      ganhar confirmação, o estado passa a fazer sentido.
- [ ] **`MobileKanban` não conhece painéis nem o selo do editor** — a `PaineisBar` e a
      pílula de quem edita são desktop. No celular o board é outro componente.
- [ ] **Paridade mobile do Kanban** — long-press ~500ms, auto-scroll, drop-zone destacada.
      O `MobileKanban` tem motor de arraste próprio; o desktop já foi.
- [ ] Meta Ads API: dados reais no TrafegoTab
- [ ] **a11y**: estender `clickable()` de `shared/a11y.ts` aos `Box onClick` restantes —
      os caminhos primários já estão cobertos; faltam cards de conteúdo e chips
      (`ProducaoTab` ~116 onClick, `EditorMode` ~58, `ClientsTab` ~57)
- [ ] **Consistência**: `PageHero` está em 7 de 19 abas — avaliar as scrolláveis restantes
      (não usar em board/ferramenta full-height)
- [x] **Tokenização fechada (2026-07-29)** — 333 hex viraram `DS.*`; tokens novos
      (`purpleSoft`, `pink`, `redSoft`) e grupo `BRAND` para marcas externas;
      `@keyframes pulse` locais unificados no `glowPulse`. Ver a nota de aviso abaixo.
- [ ] **Limpeza**: renomear as chaves legadas de `DS` (`orange`→`accent`, `violet`→`purple`)
- [x] **Login em UMA tela só (2026-09-01)** — o `LoginGate.tsx` foi REMOVIDO. Ele era um
      segundo portão na frente do painel: quem entrava pelo Google via duas telas de
      login para o mesmo acesso. Agora o clique no card do perfil abre a escolha do
      método (Google **ou** senha/entrada direta), dentro da própria tela de acesso.
      A mecânica do Google mora em `components/splash/googleAuth.ts`.
- [ ] ~~**`LoginGate.tsx` é laranja de propósito**~~ (`BRAND_ORANGE` + `BRAND_YELLOW`):
      são as cores do logotipo da Digital Scale (foguete laranja, rastro amarelo). É a **capa**
      da agência, não o produto — dentro do painel a regra segue valendo (azul é a marca,
      laranja só sinaliza atraso). **Não "corrigir" para azul achando que é resíduo do
      redesign.** Hoje a tela é inalcançável: o componente retorna cedo quando
      `VITE_GOOGLE_CLIENT_ID` não existe, e nenhum `.env` define. Ao ligar o login Google,
      conferir se a capa laranja ainda é a intenção.

> ⚠️ **Nunca tokenizar cor com replace cego de `"#hex"` → `DS.token`.** Foi tentado em
> 2026-07-29 (commit `f8f6e32`) e derrubou o painel: o `DS` passou a referenciar a si mesmo
> na própria definição (TDZ, tela branca), atributos JSX viraram `color=DS.accent` sem chaves,
> 72 arquivos usaram `DS` sem importar, e — o mais traiçoeiro — **163 hex dentro de strings CSS**
> viraram texto morto (`'linear-gradient(135deg, DS.accent, DS.cyan)'`), que não falha em
> typecheck nem em teste e some da tela em silêncio. Hex dentro de string precisa virar template
> literal com `${}`. Sempre conferir no navegador que gradiente e sombra ainda renderizam.
>
> O script que fez isso — `tools/replace-colors.cjs` — **foi apagado em 2026-08-14**. Ele
> continuava no repositório, sem ser referenciado por nada, esperando alguém rodá-lo de novo.
> Aviso escrito num documento não desarma uma arma que segue carregada na gaveta; se
> precisar do histórico, ele está em `git show f8f6e32`.

---

## ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
## ARQUITETURA FUNCIONAL — FLUXOS DE NEGÓCIO
## ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

> **Seção COMPLEMENTAR** (adicionada em 2026-06-23, verificada no código). Não substitui nada acima —
> apenas detalha o que faltava para tarefas complexas: aprovação, financeiro, produtividade, portal e persistência.
> Onde divergir do texto antigo, **vale o que está aqui** (o resto pode ter ficado defasado).

### 0. Correções de fatos desatualizados

| Tópico | O que o doc antigo diz | Realidade no código |
|---|---|---|
| Roteamento | "React Router DOM v6 (3 rotas)" | `main.tsx` **não usa React Router** — match manual de `window.location.pathname` por regex, **7 rotas** (ver seção F). O pacote foi **desinstalado** em 2026-08-14: zero imports em `src/`, e trazia 3 CVEs de open redirect para produção. |
| IA | "/api/ai — Proxy Gemini 2.0 Flash" | **Não é Gemini.** `/api/ai` chama a **Anthropic** (`claude-haiku-4-5-20251001`) e cai no **Groq** (`llama-3.3-70b-versatile`) se só houver chave Groq. Imagem é outro endpoint: `/api/creative` (OpenAI/Together/HuggingFace, via `CreativeStudio`). |
| Autenticação | só login por avatar/cargo | há também `functions/api/auth.ts` (sessão com `SESSION_SECRET`). O wrapper `<LoginGate>` **não existe mais** (2026-09-01): a escolha entre Google e senha virou um passo dentro da própria tela de acesso |
| Inventário | ~25 componentes, 5 funções, 4 libs | **111 componentes** (`src/components/**`), **29 endpoints** (`functions/api/*.ts`), **41 libs** em `src/lib/*.ts` + **4** em `src/lib/pesq/` — conferido em 2026-09-01 |
| Testes | "179 testes no total" | **537 testes em 39 arquivos** (2026-09-01) |
| Dados semeados | "7 meses, 1.582 itens" | **2 meses, 452 itens** — só junho e julho. Ver "IDs dos Dados". |

---

### A. Persistência — a regra mais importante

**Modelo:** `localStorage`-first com **fila de sync offline** que envia pro Cloudflare D1.

```
componente → escreve localStorage → syncToCloud(key, value) → fila sm_sync_queue
   → flush (paralelo, dedup por chave, último valor vence) → POST /api/sync → D1 tabela app_data
```

- **D1 só tem 7 tabelas reais:** `items`, `app_data`, `role_passwords`, `ig_tokens`, `ig_scheduled`, `drive_folders`, `drive_videos`.
- **TODO o resto** (financeiro, comentários, histórico, handoffs, feedback, tokens de portal, produtividade) é **JSON dentro de `app_data`**, numa linha por chave `sm_*`. `app_data` é um key-value: `{ key, value(JSON), updated }`.
- `src/lib/storage.ts` é o coração: `syncToCloud()`, fila, status (`getSyncStatus`/`onSyncStatus` → `SyncIndicator`), `flushQueueBeforeUnload()` via `sendBeacon`, flush automático em `online`/`focus`, e migração v1→v2 (`sm_v2_migrated`).

#### Escrita concorrente (2026-07-23) — leia antes de mexer no `storage.ts`

Sete pessoas, um poll de 20s e um `POST /api/sync` que **substituía** o valor
inteiro: quem salvasse com cópia velha apagava trabalho alheio em silêncio.
Medido em produção — `sm_custom` tem 111 KB e é uma LISTA, então dois cards
criados no mesmo minuto faziam um deles **sumir**, não voltar ao estado antigo.

Duas defesas, e cada uma resolve um caso:

1. **Patch por entrada** (`sm_states`, em `PATCHABLE_KEYS`): manda só o que mudou
   e o servidor mescla. Vale **apenas** para chave que nunca perde entrada —
   exclusão de conteúdo vive em `sm_deleted`. Mesclar chave que perde entrada
   ressuscitaria o que foi apagado.
2. **Versão + reconciliação de três vias** (todo o resto): `app_data.rev` sobe a
   cada gravação; o cliente manda o `baseRev` que leu e o servidor responde
   **409** com o valor atual se alguém gravou no meio. Aí `src/lib/reconcile.ts`
   reaplica **só a intenção deste navegador** (o que mudei/criei/apaguei em
   relação à base) sobre o dado fresco, e tenta de novo.

> `rev` existe porque o único carimbo anterior era `updated`, com resolução de
> **um segundo** — duas pessoas salvando no mesmo segundo pareciam a mesma
> versão, que é exatamente o caso a pegar.

**Regra da reconciliação:** parte-se do servidor e aplica-se a minha intenção; o
que eu não toquei fica como está lá. Quando os dois mexeram no mesmo item, a
edição do outro vence a minha remoção — perder um `delete` é recuperável, perder
o trabalho não é.

**Falha aberta de propósito:** se não convergir em 2 tentativas, grava sem
checagem e loga. O pior caso volta a ser o comportamento antigo — travar o painel
na cara de quem está trabalhando seria pior que o problema original.

`flushQueue` devolve a promessa do envio em curso (antes retornava vazio quando
já havia um rodando, e `forceSync`/`beforeunload` achavam ter terminado sem ter).

> ⚠️ **TODO poll que aplica `sm_states` do servidor tem de filtrar
> `getPendingKeys()` primeiro (2026-09-10).** Existem DOIS polls no `App.tsx`: o
> de 20s (delta por `since`) já filtrava; o de **8s** (que detecta
> aprovação/reprovação do cliente) aplicava `res.data` cru. Efeito medido pelo
> relato: arrastar um card de coluna, o patch do novo status entra na fila, e
> **antes de subir** o poll de 8s trazia o `sm_states` velho e chamava
> `applyRemoteSync` — revertendo o card para a coluna de origem, a cada 8s. O
> `applyRemoteSync` do `sm_states` faz `setStates(() => parsed)` (substitui o
> mapa inteiro), então qualquer descida não-filtrada desfaz gravação local
> pendente. A detecção de reprovação também pula `sm_states` quando ele está
> pendente: comparar o servidor (sem o meu drag) com o estado local dispararia
> alerta falso. Isto é a mesma classe de bug que `seedSnapshotsFromDisk` já
> tratava na SUBIDA — o "card volta para a coluna de origem" tem as duas pontas.

> ⚠️ **"Movi o card e ele voltou sozinho minutos depois" — corrigido em 2026-10-08.**
> Reproduzido no painel local: um 2º aparelho/aba com a cópia VELHA do card editava
> QUALQUER campo (a observação bastava) e o servidor trocava o card INTEIRO — o status
> antigo voltava; a tela de quem moveu só segurava por 90s (`MANUAL_MOVE_TTL_MS`) e depois
> aceitava o servidor. Quatro defesas, todas testadas (`syncRollback.test.ts`,
> `functions/api/_lib/__tests__/mergeStates.test.ts`):
> 1. **Campo a campo:** `diffCampos` (storage.ts) manda só os campos que mudaram de cada
>    card (`null` = removido), com `campos: true` no corpo; o servidor mescla por campo.
> 2. **Versão do status (`ItemState.statusAt`):** carimbada no `updateItem` (e no envio,
>    se faltar). O servidor (`_lib/mergeStates.ts`, no `/api/sync` e na mescla do
>    isolado) **recusa status mais velho** que o gravado — inclusive de painel com código
>    antigo mandando o card inteiro sem versão. Card sem versão dos dois lados (dado antigo)
>    aceita como antes. Relógio adiantado > 5 min vira "agora". Quem muda status no
>    servidor carimba `statusAt` também: `patchItemStatus`, `markStudioDelivery`,
>    `patchItemFields`, `review.ts`. **Novo escritor de status no servidor tem de carimbar.**
> 3. **Gravação condicional no servidor:** o patch do `/api/sync` lê → mescla → grava só se
>    o `rev` não mudou (senão relê). Antes duas gravações simultâneas se apagavam.
> 4. **Fila por aba:** a fila (`sm_sync_queue`) é compartilhada pelo localStorage, mas a base
>    da diferença é de cada aba — uma aba enviava a cópia velha da outra. Cada entrada leva a
>    aba dona (`tab`); a aba só envia as próprias e herda as de aba fechada (sem batimento em
>    `sm_sync_tabs` há 3 min). Gravar o MESMO valor não enfileira (fim do "Salvando…" sozinho).
> Na tela, `reconcileRemoteStates(remoto, carimbos, agora, local)` não aceita do servidor um
> status mais velho que o da tela (sem prazo). **Diagnóstico:** `localStorage.ds_debug_sync='1'`
> + F5 → console mostra `[STATUS]`, `[QUEUE]` (com a origem), `[SAVE START/OK]`,
> `[REMOTE/SYNC]`, e expõe `window.__ds` para testes. Limites: `review.ts` ainda grava o mapa
> inteiro (raro, com versão) e a mescla do isolado não é condicional.

**Para adicionar dado novo persistente:**
1. Grave em `localStorage` (fonte imediata) **e** chame `syncToCloud('sm_minha_chave', valor)`.
2. Se precisar que ele **volte do servidor entre sessões/aparelhos**, adicione a chave em `SYNC_KEYS` (`storage.ts`). Chaves dinâmicas (ex.: financeiro por mês) sincronizam direto via `syncToCloud`, sem estar em `SYNC_KEYS`.

**Chaves `sm_*` conhecidas** (não exaustivo): `sm_states`, `sm_custom`, `sm_deleted`, `sm_edits`, `sm_roteiros`, `sm_extra_clients`, `sm_hidden_clients`, `sm_client_folders`, `sm_client_colors`, `sm_client_hashtags`, `sm_caption_templates`, `sm_publish_folders`, `sm_client_phones`, `sm_client_groups`, `sm_trafego`, `sm_handoffs`, `sm_pending_assignments`, `sm_activity_log`, `sm_financeiro2_${ANO-MÊS}`, `sm_caixa_empresa`, `sm_pesq_publicacoes`, `sm_pesq_config`,
`sm_paineis`, `sm_card_painel`, `sm_producao_manual`, `sm_sidebar_collapsed` (UI, só local). No D1 ainda existem (gravados pelas Functions): `sm_portal_tokens`, `sm_feedback`, `sm_client_feedback`, `sm_review_tokens`, `sm_review_feedback`, `briefing_tokens`, `briefing_${token}`.

---

### B. Controle de acesso por cargo (`src/lib/roles.ts`) — **não documentado antes**

> 🔐 **REFEITO em 2026-09-28 — vale mais que o resto desta seção.** O cargo mora em
> **`src/lib/access.ts`** (`CARGO_DO_USUARIO`), importado pelo painel E pelo servidor:
>
> | Cargo | Quem | Vê |
> |---|---|---|
> | `socio` | pradox, testa | tudo; únicos com Radar, Equipe, Fechamento, produção individual e comparação |
> | `social` | arthur, robson | conteúdo de todos os clientes + Produções, **sem** carga/quantidade/desempenho de ninguém |
> | `copy` | kerges | esteira de Roteiros, legendas, dashboard próprio (NÃO isolada por card) |
> | `editor` | kaique | **só** os cards atribuídos a ele (isolado) |
> | `design` | jhones, julio | **só** os cards atribuídos a cada um (isolado) |
>
> - **Dono do card** = `donoDoCard` (gaveta → `assignedEditor` → `responsible`), a mesma
>   ordem do `autorDoCard`. Atribuir = gaveta na criação, no card ou em lote.
> - **Abas por cargo:** allowlist em `ABAS_DO_CARGO` (`roles.ts`); a trava `tabBlocked`
>   do App bloqueia atalho/alerta/busca. Aba **31 "Minha esteira"** = `ProducaoTab` com
>   `boardFixo` (Vídeo/Design/Roteiros). Dashboard: sócio → Resumo; social → Resumo
>   `semVisaoEquipe`; demais → `MeuDashboard` (só números próprios, nunca comparação).
> - **Camada de dados:** `functions/api/_lib/access-policy.ts` no `/api/sync`. Isolado
>   recebe só as entradas dos cards dele; chaves de sócio (financeiro, fechamento, saúde,
>   auditoria) somem para os demais. **Gravação de isolado é sempre MESCLA** — o navegador
>   dele só conhece os cards dele, e substituir apagaria o trabalho da equipe (vale também
>   para a "última tentativa sem baseRev" do cliente). Posse conferida pelo BANCO, não
>   pelo que ele manda. Emergência: `ISOLAMENTO_DESLIGADO=1` desliga sem deploy.
> - **Admin de senhas = só sócio** (`ADMIN_USERS` no servidor, `adminUsers` no AccessManager).
> - Limites conhecidos: cards SEMEADOS vêm no código do app (títulos de jun/jul são
>   públicos no bundle); `/api/items`, `/api/drive*` e notificações não filtram por cargo.
>
> O texto abaixo descreve o modelo anterior e fica como histórico.

Fonte de verdade das permissões (separado do `NAME_MAP` em `users.ts`, que é só visual).

- **7 cargos:** `socio`, `head`, `social`, `design`, `copy`, `trafego`, `guest`.
- **Mapa `USER_ROLES`:** `pradox`/`testa` = socio · `kaique` = head · `jhones` = design · `kerges` = copy · `arthur` = social · `robson` = trafego. Quem não estiver no mapa cai em **`guest`**.
  - **Nota (jun/2026):** `geovana` saiu da equipe; o `arthur` assumiu "Social media + Tráfego". Já removida do `NAME_MAP`, `USER_ROLES`, da whitelist `VALID_USERS` e do código morto (`GeovanaView` em `MeuDiaTab`).
- **`Permissions`:** `canDelete`, `canBulkDelete`, `canViewFinanceiro`, `canViewEquipe`, `canManageClients`, `canManagePasswords`, `canEditAnyCard`, `canSendToClient`, `canAddItems`, `hiddenTabs[]`.
- **Helpers:** `getUserRole(user)`, `getUserPerms(user)`, `isAdminRole(user)` (= socio ou head).
- **Índices de aba ocultáveis** (de `hiddenTabs`): `11`=Financeiro, `12`=Equipe, `14`=Roteiros, `15`=Tráfego, `16`=Design, `17`=Prospecção. (O mapa completo de abas/índices vive no `App.tsx` — conferir lá ao mexer em navegação.)

> Ao criar qualquer ação destrutiva ou tela sensível, **cheque `getUserPerms(currentUser)` antes de renderizar/permitir**.

---

### C. Fluxo de aprovação (ciclo de vida do status)

**Estados** (`STATUS_CONFIG` em `types.ts`): grupo `internal` (0 Pendente → 1 Em edição → 2 Aprovação interna → 3 Aprovado interno) → grupo `client` (4 Enviado → 5 Aprovado / 6 Reprovado) → `done` (7 Publicado).

**Quem dispara o quê:**
- Transições internas (0→3): equipe, dentro do app (`StatusChip`, `ContentCard`, boards de `ProducaoTab`).
- Ao mudar de status, o app: registra em `activity.ts` (`logActivity`), e **gera um `HandoffNotif`** avisando o próximo responsável (som + sininho + popover; sincroniza via `sm_handoffs`).
- **4 Enviado ao cliente:** gera/usa o token do cliente e o link público de aprovação.
- **5/6 (decisão do cliente):** **vem de fora**, pelo `functions/api/portal.ts` (ver seção F) — não do app.

**Token de aprovação:** **1 token por cliente**, em `sm_portal_tokens = { [clientName]: uuid }` (no D1). O mesmo token serve para todos os itens daquele cliente. `whatsapp.ts → generateApprovalUrl(token, itemId)` monta `${origin}/c/${token}/${itemId}`; `generateApprovalMessage()` monta a mensagem de WhatsApp.

**Campos de `ItemState` ligados à aprovação:** `sentToClientAt`, `approvedByClientAt`, `publishedAt`, `rejectionText`, `approvalToken`, `comments[]` (com `authorType: 'internal' | 'client'`), `history[]`.

**Componentes do fluxo:** `StatusChip` (menu de status), `ContentCard` (histórico/comentários/links), `ApprovalGallery`, `PublishChecklist`, `AssignmentNotification`, `NotificationCenter`.

#### Do Drive ao grupo de revisão (fluxo do vídeo pronto)

```
editor exporta como "2007 - Unboxing.mp4"  ← nome vem do card (botão 📄 no hover)
  → pasta "Publicar" do cliente (Clientes → 📂; vira drive_folders no sync)
  → /api/drive-scan acha o arquivo → drive_videos (status inbox)
       + reconcilia a PRESENÇA na pasta (app_data `_drive_presence`)
  → toast discreto "Novo arquivo recebido na Inbox." (uma vez por arquivo) + contador
  → o usuário abre a Inbox (board 5 ou painel lateral) e clica "Vincular"
  → LinkVideoDialog: escolha explícita do card (o ID no nome só DESTACA o sugerido)
  → handleLinkVideo grava link + footageLink + upsertMediaLink(itemId, fileId, cliente, etapa)
  → revisor abre /r/:token/:itemId → ReviewViewer lê sm_states[id].link → prévia embutida
```

> Este é o caminho da **Inbox** (arquivo que chegou sem card declarado no nome). Quando o
> nome traz o selo, quem resolve é a esteira e o card sobe sozinho de Produção para
> Revisão — ver "A esteira" abaixo. Em nenhum dos dois o WhatsApp sai sozinho.

#### O selo é seguido em 6% das vezes (medido 2026-08-08)

Levantamento sobre os 200 arquivos rastreados:

| | vinculados | com selo | **sem vínculo** | com selo |
|---|---|---|---|---|
| Vídeo | 65 | **34 (52%)** | 53 | 6 (11%) |
| Imagem | 3 | 0 | **35** | **0 (0%)** |

São **98 arquivos parados**, acumulando desde 20/07 — entre 3 e 13 por dia, e a pilha nunca
zera. A leitura é direta: **onde o selo é usado, a esteira resolve; onde não é, o arquivo
senta na Inbox.** No Design o fluxo praticamente não existe (3 imagens vinculadas em todo o
histórico contra 35 paradas).

**As duas listas de cliente discordam.** `drive_folders` tem **24 pastas**; o calendário tem
**17 clientes** (`CLIENTS` + `sm_extra_clients`). Nove nomes de pasta não existem como
cliente — `ARCA DE NOÉ`, `LZ ARENA`, `Lambari`, `MARINA FENIX`, `PADARIA LUANDA`,
`HOPESTEEL`, `Pesq`, `Alto da Represa`, `Fazendinha Frango D'agua` — e respondem por **28 dos
98 arquivos parados**. Uma lista manda no calendário/financeiro/relatório; a outra manda na
Inbox e na esteira. Nada comparava as duas.

`src/lib/clientFolders.ts` (`clientVerdict`, `findSimilarClient`) separa três situações que
pedem ações opostas, e o `findSimilarClient` pega o caso que o `normalizeClientName` não pega:
nome de pasta que é **substring** do cliente (`Alto da Represa` → `Chalés Alto da Represa`;
`Fazendinha Frango D'agua` → `Frango d'Água`) — 11 arquivos parados só por isso. Ele
**sugere e nunca decide**: casar sozinho aqui seria vincular criativo de um cliente em card de
outro. Nome com menos de 4 caracteres não sugere nada (`RA` acharia `Padaria R.A` e
`Casa de Ração`).

Duas coisas que faziam o vínculo manual custar caro, corrigidas:

- **O diálogo ignorava o tipo.** `acceptForContentType` (Reel/Story = só vídeo) era usado pela
  esteira automática e **não** pelo `LinkVideoDialog` — vincular um `.jpg` oferecia Reels.
  Agora usa `cardAcceptsMime()`, a mesma regra dos dois lados; divergir faria o card sumir de
  um caminho e aparecer no outro sem explicação. Mime ausente **passa**: a coluna nasceu
  depois de parte dos registros, e esconder card por falta de dado é pior que oferecer um a
  mais — quem decide é o clique.
- **A miniatura nunca aparecia.** A cadeia começava em `drive.google.com/thumbnail`, que só
  responde a arquivo **público**, e a pasta Publicar é privada: tudo caía no emoji e a Inbox
  virava lista de nomes. Reconhecer `Trincha Média Profissional Tigre.jpg` pelo nome é
  impossível. Agora sai pelo `/api/thumb` (conta de serviço), com `loading="lazy"` — são
  ~96 arquivos na lista.

**Princípio (2026-07-21):** *nada de vínculo por palpite, nada de modal que abre sozinho.*
Até esta data o `checkAutoLink` vinculava quando havia "só um Reel pendente do cliente" e
abria o dialog sozinho quando não sabia — em todo fetch, polling e mudança de `states`. Os
dois efeitos colaterais eram os bugs relatados: vídeo de um conteúdo carimbado em card de
outro (inclusive em "A fazer") e o modal reaparecendo por cima do trabalho. Quem vincula
agora é sempre um clique humano.

**Prévia do card — regra única (`src/lib/mediaLinks.ts`, `getCardPreview`):**
só aparece thumbnail quando existe vínculo explícito **para aquele item**, do **mesmo
cliente**, **confirmado**, com o arquivo **presente na pasta Publicar** e o card **em
Revisão interna ou adiante** (`statusAllowsPreview`). Qualquer outro estado vira um selo
discreto ("aguardando publicação" / "vínculo a confirmar"). `state.link` sozinho não gera
mais prévia — ele continua sendo o campo de link do card, nada mais.
Registro persistido em `sm_media_links` (localStorage + `syncToCloud`); estado por arquivo da
Inbox (`seenAt`/`dismissedAt`/`ignoredAt`/`linkedAt`/`remindAt`) em `sm_drive_inbox_state`.

#### A esteira: de Produção para a fila do Social (2026-07-27, destino revisto em 2026-09-01)

> Substitui a "Coluna Pronto" (2026-07-21). O gatilho deixou de ser um gesto e o
> WhatsApp saiu do caminho automático — os dois motivos estão no fim desta seção.

> ⚠️ **O destino mudou em 2026-09-01 e a regra está em `src/lib/entrega.ts`
> (`destinoDaEntrega`).** Um **Reel** finalizado vai direto para **"Pronto p/ enviar"
> (3)**, que é a fila do board Social, e **desaparece do board Vídeo** (cujas colunas
> param em Ajuste). Antes ele parava em "Revisão interna" (2) — uma aprovação da
> agência que, para vídeo, ninguém usava: o card sentava ali esperando um gesto.
>
> **A regra olha o TIPO, e isso não é detalhe:** os boards Design e Feed **não têm
> coluna 3** (`[0,1,2,6,4,5,7]`). Mandar uma arte para o status 3 a faria sumir do
> quadro de quem a produziu, sem aviso nenhum. Só o Reel tem para onde ir, porque o
> `socialFilter` não filtra por tipo.
>
> O botão "Finalizei" do Editor e a esteira usam a **mesma função**. Destinos
> diferentes fariam o mesmo vídeo parar em lugares distintos dependendo de quem
> chegou primeiro.

```
card em Produção (status 1) — sem arrastar nada
  → revarredura a cada 90s (App.tsx, com qualquer aba aberta) + ao voltar para a aba
  → GET /api/drive-files?client=X — listagem AO VIVO só da pasta registrada do cliente
  → matchCardToFile (src/lib/videoMatch.ts):
      1. card declarado no nome: selo [05NX] (fileDeclaresCard), ou os formatos
         antigos DSHUB-5821_… / "5821 - …" (este só no começo)
      2. título normalizado EXATO, com resultado ÚNICO
      3. qualquer dúvida → 'ambiguous' → o humano escolhe (ReadyPickerDialog)
  → validação real da prévia: <video preload=metadata src=/api/stream?id=… → loadedmetadata
  → só então: mediaLink + destinoDaEntrega(tp) + histórico
     Reel  → status 3 (Pronto p/ enviar) — sai do board Vídeo, entra na fila do Social
     resto → status 2 (Revisão interna), como sempre foi
  → NENHUM WhatsApp. Quem avisa o grupo é o botão manual no card, com confirmação.
```

- Serviço: `src/lib/readyAutomation.ts` (fases, lock, idempotência, auditoria no histórico).
  Estado por card em `sm_ready_automation`; `whatsappOpenedAt` e
  `reviewAutomationCompletedAt` ficam no `ItemState` (sincronizado, sobrevive a F5).
- **Boards Vídeo, Design e Feed.** `acceptForContentType`: Reel/Story só casam
  `video/*`; Post/Carrossel/Feed casam `image/*` **ou** `video/*`. A validação segue o
  mime — `<video preload=metadata>` para vídeo, `Image()` para criativo estático.
  Carrossel com várias imagens do mesmo ID cai em `ambiguous` de propósito: quem
  escolhe a capa é o humano. O **Social não entra na esteira** — começa na Revisão.
- **Dois modos** (`mode` em `runReadyAutomation`) — hoje diferem só na tela:
  - `background` (a revarredura): acha, vincula, valida, move para Revisão. Não abre
    modal por cima do trabalho de ninguém.
  - `interactive` ("Tentar novamente", "Procurar arquivo"): mesmo fim, e ainda abre a
    prévia na tela, porque veio de um clique.
  - A fase `awaiting_send` continua no tipo mas **não é mais alcançada** pelo fluxo
    normal: era o ponto onde o modo background parava esperando clique, quando mover
    o card implicava mandar WhatsApp.
- Falhou em qualquer etapa? O card **fica em Produção**, e o problema aparece em
  "Problemas para resolver" (topo do board) com a ação certa — vincular arquivo,
  escolher entre vários, tentar de novo. Nunca meio-caminho.
- **Envio ao grupo de revisão é sempre manual.** O card em Revisão interna mostra o
  botão "Enviar para revisão" (desabilitado enquanto não há prévia válida, com o
  motivo: "Aguardando processamento da prévia do vídeo"). Depois de enviado ele vira
  "Enviado p/ revisão · reenviar", em verde, com a data no tooltip — antes não dava
  para saber se o link já tinha ido, e o mesmo vídeo era mandado duas vezes.
- O WhatsApp da revisão é sempre o grupo/telefone do cliente **`Digital Scale`**
  (`REVIEW_CLIENT`), nunca o do cliente final — a página `/r/` tem os botões internos
  de aprovar e pedir ajuste.

> **Por que a coluna "Pronto" saiu.** Ela existia para o editor declarar "exportei" e
> disparar a busca. Na prática virava fila parada: o card sentava lá esperando um gesto
> que ninguém dava, e o fluxo tinha duas etapas dizendo quase a mesma coisa ("Pronto" e
> "Revisão interna"). Hoje a busca acontece enquanto o card está em Produção, que é onde
> ele já estava — o editor exporta e o card sobe sozinho.

> **Por que o WhatsApp saiu do arraste.** Mover um card é organizar o quadro; mandar
> mensagem para o grupo é comunicação. Juntar os dois fazia toda arrumação de board
> virar notificação, e um arraste errado não tinha desfazer. Agora a detecção **libera**
> a revisão; um humano **avisa** o grupo.
- **Nome de exportação (botão 📄 no card):** `Cliente - Título [SELO]`, ex.:
  `Lorenzeti - Vídeo Chuveiro [05NX]`. Vai **sem extensão** — o campo de nome do CapCut
  põe a dele, e colar ".mp4" ali gera "arquivo.mp4.mp4". O selo é o ID em base32
  Crockford (sem I, L, O, U), 4 caracteres: `exportCodeFor(id) = id mod 32⁴`. Os 7.226
  IDs do calendário cabem nos 1.048.576 códigos, então card semeado nunca colide; card
  criado à mão usa `Date.now()` como ID (13 dígitos) e o resto da divisão o encolhe.
  Colisão possível → `ambiguous` → o humano escolhe, que é a saída segura de sempre.
  Os formatos antigos (`DSHUB-5821_…`, `5821 - Título.mp4`) continuam reconhecidos, e
  o selo, quando existe, manda sobre eles.

> Por que não bastava um nome bonito sem selo: dois cards com o mesmo título ("Reel
> institucional" todo mês) cairiam em `ambiguous` toda vez, e alguém teria que escolher
> na mão. O selo é o que mantém a esteira automática.

> ⚠️ **Nunca automatizar o envio ao cliente.** Até 2026-07-17 havia **dois** caminhos que
> mandavam sozinho: um countdown de 5s na detecção, e o checkbox "Enviar direto para aprovação
> do cliente" (ligado por padrão) no dialog de vínculo — que dizia, literalmente, "pula revisão
> interna". Ambos nasceram antes da revisão interna existir. O envio ao cliente é sempre
> deliberado (`handleSendToClient`, status 3→4).

**Por que o ID só é lido no COMEÇO do nome:** os IDs de julho vão de 2001 a 2226 e o **ano 2026
cai no meio dessa faixa** — procurar o número em qualquer posição faria `reel 2026.mp4` casar
com o item 2026 por acidente. `parseLeadingItemId` ancora em `^` por isso. Não relaxar essa
regex.

**Detecção global (2026-07-22):** a busca do Drive (`useDriveInbox`) e a revarredura da
esteira (`useReadyEsteira`, `enableSweep`) rodam no **`App.tsx`**, uma vez só, com
**qualquer aba aberta** — desktop e celular. Antes moravam no `ProducaoTab`: quem estivesse
em outra aba não recebia arquivo nenhum. Regras para não duplicar trabalho:
- O poller do `useDriveInbox` é um **singleton com refcount** no módulo — montar o hook de
  novo (board, painel lateral) **não** cria timer nem requisição; só assina o estado.
- Só o App passa `onNewFiles`; o aviso de chegada é o toast global (`setSnack`, agora
  renderizado também no mobile) com ação "Abrir Inbox" → Produções, board 5.
- Os boards montam `useReadyEsteira` com **`enableSweep: false`** — lá o motor serve só aos
  gestos ("Tentar novamente", seleção manual).
- **`waitingIds` filtra por status 1 (Produção)** — era status 8 enquanto a coluna Pronto
  existia. Cards em `ambiguous`/`invalid` saem da fila automática: precisam de humano, e
  aparecem em "Problemas para resolver". `error` fica, porque costuma ser rede.
- O intervalo da revarredura é ancorado só em `waitingIds`; `startReadyAutomation` entra por
  ref. Sem isso o timer reiniciava a cada mudança de `states` e, no App, nunca chegaria aos 90s.

**Cron (`cron/`) — a esteira sem ninguém olhando:** o poller do painel só existe com alguém
logado. O worker `ds-hub-cron` chama `POST /api/drive-scan` a cada 5 min com
`Authorization: Bearer ${CRON_SECRET}`, e o endpoint dispara **Web Push** para a equipe quando
acha arquivo novo. Mora fora do projeto do painel porque **Pages Functions não aceitam cron
trigger**. Deploy: `npm run deploy:cron`; teste local: `npm run cron:test`.
O `CRON_SECRET` precisa do **mesmo valor nos dois lados** (`wrangler secret put` no worker e
`wrangler pages secret put` no Pages) — sem ele o scan responde 401.

> ⚠️ Até 2026-07-22 o `drive-scan` chamava `writeNotification(env.DB, …)`, um atalho que
> passava só o D1: **sem as chaves VAPID o push nunca saía**, o aviso morria na fila e só
> aparecia para quem abrisse o painel. Agora é `dispatchNotification(env, …)`. Ao criar
> notificação em qualquer Function, **passe o `env` inteiro**.

**Criativo estático na varredura (2026-07-22):** o `drive-scan` aceita `video/*` **e**
`image/*` (constante `MEDIA_FILTER`, usada nas DUAS consultas) e grava `drive_videos.mime_type`.
A tabela mantém o nome histórico "videos" — renomear custaria uma migração por nada.
A coluna nasce sozinha: `ensureColumn` (`functions/api/_lib/schema-guard.ts`) confere o
`PRAGMA` uma vez por isolate e roda o `ALTER TABLE` se faltar — deploy do Pages e migração do
D1 são atos separados, e no intervalo um INSERT com coluna inexistente congelaria a Inbox
inteira. O SQL equivalente fica em `functions/api/migrations/` como registro e caminho manual.
**Só vale para coluna opcional**; mudança que precise de backfill continua sendo migração de verdade.

> ⚠️ Antes disso a **presença** também só listava vídeo — e presença é a prova de que o
> arquivo continua na pasta. Imagem vinculada pela esteira (Design/Feed) era lida como
> "sumiu da pasta" na varredura seguinte e o card trocava a prévia pelo selo "aguardando
> publicação", com o arquivo intacto no Drive. Ao mexer no filtro de mime, **mexa nos dois
> lugares**: detectar sem enxergar na presença apaga prévia.

**Limites conhecidos:** a checagem de Drive público roda no envio à revisão e é o **único** motivo de
interromper: arquivo privado quebra a prévia do `ReviewViewer` pra quem abre pelo WhatsApp.
A presença na pasta só é conhecida depois de um `/api/drive-scan` — sem ela o registro
mantém a etapa conhecida em vez de apagar prévias (ausência de dado não é prova de remoção).

---

### D. Financeiro (`FinanceiroTab.tsx` + `RentabilidadePanel.tsx`)

**Modelo de dados (`types.ts`, "Financial Module"):**
- `FinanceiroMes = { recorrencia, entradas, saidas, custosFixos }` — o pacote de **um mês**.
- `RecorrenciaEntry` — mensalidade por cliente (`diaCobranca`, `status`, `meioPagamento`; `isTemplate` replica todo mês).
- `CaixaEntrada` / `CaixaSaida` — fluxo de caixa avulso (categoria + meio de pagamento + status).
- `CustoFixo` — custo fixo mensal (`vencimento` = dia do mês; `isTemplate`).
- `CaixaEmpresaEntry` — **caixa da empresa, separado** do operacional (lucro, aporte, investimento, rendimento, retirada…).
- Uniões: `PayStatus` (pago/pendente/atrasado), `MeioPagamento`, `CategoriaEntrada/Saida/Fixo`, `CaixaEmpresaCategoria/Tipo`.

**Persistência (IMPORTANTE — não é uma chave só):**
- Cada mês → **`sm_financeiro2_${ANO-MÊS}`** (ex.: `sm_financeiro2_2026-06`), via `getMonthKey(date)`. Salva em `localStorage` + `sessionStorage` (backup anti-F5) + `syncToCloud`.
- Caixa da empresa → **`sm_caixa_empresa`** (chave única).
- A chave `sm_financeiro` que aparece em `SYNC_KEYS` é **legado** — o módulo atual usa `sm_financeiro2_*`.

**Organização da aba (preservar):** navegação por mês (setas ‹ ›), seções de **recorrência / entradas / saídas / custos fixos**, `auto-overdue` (pendente vira atrasado ao passar o vencimento), e o `RentabilidadePanel` (rentabilidade por cliente). Acesso restrito: `canViewFinanceiro` (só socio/head), aba índice **11**.

**Para adicionar campo/categoria:** estenda a `interface`/união em `types.ts`, trate no `FinanceiroTab.tsx`, e mantenha o save por `saveFinanceiro2(monthKey, data)` (que já faz localStorage+session+sync).

---

### E. Produtividade por colaborador

**`EquipeTab.tsx`** é a tela principal — 2 visões, calculadas a partir de `items` + `states`, atribuindo trabalho por **`states[i].responsible === chaveDoMembro`**:
- **Overview:** por membro → `totalItems`, `done` (status 7), `inProgress` (1–6), `pending` (0), `late` (status<7 e `dt` no passado), `pct`. Agrupa em sócios / operação / tráfego.
- **Performance:** `published`, `late`, `rejected` (6), `onTime` (`publishedAt ≤ dt`), `workload` (status 1–4), `avgSla` (média de dias `sentToClientAt → approvedByClientAt`), e um **`score`** = `publishedPct − late*8 − rejected*12 + onTime*2` (clamp 0–100).

**Fontes de atribuição/medição** (use estas ao criar relatórios de produtividade):
- `ItemState.responsible` (dono do card) e `assignedEditor` (editor do vídeo).
- `ItemState.history[]` (`HistoryEntry { user, action, ts }`).
- `src/lib/activity.ts` — **log de ações** (`ActivityEntry`, `logActivity()`, máx. 500 LIFO em `sm_activity_log`; `ActionType`, `ACTION_LABEL`, `ACTION_EMOJI`) → tela `ActivityLog`.
- `src/lib/assignments.ts` — **fila de atribuições** por usuário (`PendingAssignment`, `sm_pending_assignments`) → `AssignmentNotification`.
- `HandoffNotif` (`sm_handoffs`) — passagens de bastão entre responsáveis.

> ⚠️ **Não confundir:** `PerformanceTab.tsx` é **outra coisa** — métricas de **engajamento pós-publicação** (curtidas/comentários/alcance/saves, **ER%**), edição inline tipo planilha, alimenta o `MonthlyReportModal`. É sobre *resultado do conteúdo*, não sobre produtividade da equipe.

Acesso: `canViewEquipe`, aba índice **12**.

#### "Quantos vídeos eu fiz?" — a contagem de entregas (2026-09-01)

O painel media tudo que está **parado** (atrasados, fila, workload) e nada do que foi
**feito**. Existia um registro, `sm_editor_sessions`, com três defeitos que juntos
explicam o relato "não está contabilizando":

| Problema | Consequência |
|---|---|
| não estava em `SYNC_KEYS` | morria no navegador; trocou de máquina, a produção sumia |
| `EditorSession` não guardava autor | com mais de um editor, não dava para dizer o que era de quem |
| só era gravado no botão "Entregar" do Editor | vídeo aprovado pelo cliente, arrastado no board ou detectado na pasta Publicar **não gerava linha nenhuma** |

**A regra vive em `src/lib/producaoEditor.ts`** (45 testes). Ela **não cria registro
novo**: a entrega é **deduzida dos carimbos que o card já tem** — e isso é de propósito,
porque significa que o histórico existente conta desde já, em vez de o mês nascer zerado
esperando alguém clicar no lugar novo.

| Função | Uso |
|---|---|
| `autorDoCard(id, state, atrib, paineis)` | de quem é o card — gaveta → `assignedEditor` → `responsible` |
| `momentoDaEntrega(state)` | o **primeiro** carimbo que prova que saiu da produção, ou `null` |
| `entregasDoAutor(...)` | a lista creditada a alguém, mais o `semData` |
| `resumoDoDia` / `resumoDoMes` / `serieDiaria` / `melhorDia` / `mediaPorDiaTrabalhado` | os números da tela |

**Um vídeo conta UMA vez.** Detectar o export, finalizar e o cliente aprovar são três
momentos do mesmo vídeo; contar os três daria três. Vale o carimbo mais **antigo**, que
é o dia em que o trabalho de fato terminou. Card que volta em "Ajuste solicitado" e é
reentregue também não conta de novo — a pergunta é "quantos vídeos fiz", e o vídeo
continua sendo um.

Quatro detalhes que não são óbvios:

1. **A autoria aceita as três marcas.** Medido em 2026-08-31: **260 de 263** cards
   abertos não têm `responsible`. Exigir um campo só zeraria o relatório de quase todo
   mundo.
2. **As ações do histórico são derivadas de `STATUS_CONFIG`**, não repetidas como
   string — é o que impede a conta de parar em silêncio no dia em que alguém renomear
   um status.
3. **As chaves de data são LOCAIS, não UTC.** No Brasil (UTC−3) um vídeo fechado às 22h
   apareceria no relatório do dia seguinte.
4. **Sem carimbo devolve `null`, e o card entra em `semData`** em vez de sumir ou
   ganhar a data de hoje. Chutar jogaria trabalho antigo no relatório de hoje.

O status **6 (Ajuste solicitado)** fica fora de `STATUS_ENTREGUE` de propósito: é o
caminho de **volta**. O **8** aposentado fica **dentro** — está gravado no D1 de quem não
abriu o painel desde a migração, e ignorá-lo apagaria entregas reais do histórico.

##### Registro à mão (2026-09-01)

A dedução é cega para o que aconteceu FORA do painel: vídeo feito sem card, card
de outra pessoa que na verdade você editou, trabalho anterior ao registro
existir. Isso não é defeito da regra — é o limite dela. Em vez de afrouxar a
dedução (o que encheria a conta de palpite), a pessoa acrescenta o que faltou,
pelo botão **Registrar** no cabeçalho do painel.

Persistência em `sm_producao_manual` (localStorage + `syncToCloud`, já em
`SYNC_KEYS`).

> ⚠️ **Estar em `SYNC_KEYS` só resolve a SUBIDA.** A descida precisa de um ramo
> próprio no `applyRemoteSync` do `App.tsx`: o `default` de lá só grava as
> chaves dinâmicas (`sm_financeiro2_*`, `sm_trafego_*`, `sm_leads*`,
> `sm_prospect*`, `sm_workspace`) e **descarta o resto em silêncio**. Sem o ramo,
> o registro feito no celular subia, ficava no D1 e nunca aparecia no desktop —
> a produção do mês ficava menor num aparelho que no outro, sem explicação.
> O ramo grava e dispara `ds:producaoManual`, que o `MinhaProducaoPanel` ouve
> para reler sem esperar um F5. **Ao acrescentar chave nova em `SYNC_KEYS`,
> acrescente o ramo junto.** Funções em `producaoEditor.ts`: `carregarManuais`,
`salvarManuais`, `adicionarManual`, `removerManual`. O `entregasDoAutor`
recebe a lista como último argumento e mescla.

> ⚠️ **O card SEMPRE vence o registro manual.** O formulário tem um campo
> opcional "card correspondente"; quando ele está preenchido e aquele card já
> entrou pela dedução, o registro manual é **ignorado**. Sem essa guarda,
> carimbar um card que alguém já tinha lançado à mão faria o mês crescer
> sozinho, e ninguém entenderia por quê. Verificado por mutação: remover a
> guarda derruba exatamente o teste que cobre isso.

Só o que foi lançado à mão pode ser apagado na tela. O que vem do card se
corrige **no card** — apagar a dedução daria um número que não bate com o board.

O painel **não some mais** quando não há entrega nenhuma: vira uma faixa fina
com o botão de registrar. Sumir de vez tirava justamente a porta de entrada de
quem ainda não tem nada contado.

**A tela:** `MinhaProducaoPanel`, no topo do **Meu Dia** — hoje, mês, melhor dia, média
por dia trabalhado, barras dos últimos 14 dias, top clientes e a lista expansível. Ela
**some inteira** quando não há entrega nem `semData`: quatro zeros no topo do Meu Dia
seriam pior que nada. Usa o keyframe global `countUp`, que até então tinha zero uso.

---

### F. Portal do cliente e rotas públicas

**Roteamento real (`main.tsx`, sem login):**

| Rota | Componente | Função/backend | Uso |
|---|---|---|---|
| `/r/:token/:itemId` | `ReviewViewer` | `/api/review` | **Revisão/aprovação INTERNA** (grupo da equipe no WhatsApp) — casado primeiro, antes de `/c/` |
| `/c/:token/:itemId` | `CreativeViewer` | `functions/c/[token]/[itemId].ts` + `/api/portal` | Aprovar **um** criativo (cliente) |
| `/c/:token` | `ClientPortal` | `/api/portal` | Portal do cliente (todos os itens) |
| `/relatorio/:token` | `ReportPage` | `/api/report` | Relatório mensal público |
| `/briefing/:token` | `BriefingForm` | `/api/briefing` | Cliente preenche briefing |
| `/landing` | `LandingPage` | — | Página de apresentação |
| (qualquer outra) | `<App/>` | `/api/auth`, `/api/role-auth` | O painel interno |

**Quatro sistemas de token INDEPENDENTES** (atenção ao mexer):
- **Portal/aprovação do cliente** (`portal.ts`): `sm_portal_tokens = { [clientName]: uuid }` — **1 token por CLIENTE**, serve todos os itens dele. Ações: `generate` (cria/retorna), `feedback` (cliente aprova/reprova), `revoke` (regera).
- **Revisão interna** (`review.ts`): `sm_review_tokens = { [itemId]: uuid }` — ⚠️ **1 token por ITEM**, granularidade diferente do portal. Decisões em `sm_review_feedback`. Ações: `generate` / `decide`; `GET /api/review?token=&itemId=` valida o link e devolve a decisão já tomada. Alimenta o grupo de aprovação interna no WhatsApp.
- **Briefing** (`briefing.ts`): `briefing_tokens = { [token]: clientName }` (**mapeamento invertido!**), token = 20 hex. Ações: `generate` / `submit` / `list`. Respostas em `briefing_${token}`.
- **Relatório** (`report.ts`): token próprio para `/relatorio/:token`.

**Como o feedback do cliente volta pro painel** (`portal.ts`, ação `feedback`): grava em `sm_feedback[token][itemId]` **e** `sm_client_feedback[clientName][itemId]`, **muda `sm_states[itemId].status` para 5 (aprovado) ou 6 (reprovado)** + `rejectionText`, e chama `dispatchNotification` (`notifications.ts`) → alerta em tempo real + Web Push (VAPID) pra equipe.

**Segurança:** rotas públicas, sem login; o **token UUID é a única credencial**. `revoke` invalida o link antigo. Nunca expor dado além do cliente daquele token.

#### Fechando o `/api/sync` (em andamento — 2026-07-23)

Medido em produção: `GET /api/sync` devolvia **858 KB do banco inteiro** e `POST /api/sync`
gravava, **os dois sem credencial nenhuma**. O `LoginGate` não protegia: ele começa com
`if (!CLIENT_ID) return <>{children}</>` e `VITE_GOOGLE_CLIENT_ID` nunca foi configurado.
A senha da splash é conferência no navegador — não guarda dado.

Plano em duas etapas, para não trancar a equipe fora:
1. **Observar (agora).** `verifySession` (`_lib/session.ts`) roda no `/api/sync`; quem chega
   sem sessão é contado em `sm_auth_audit` (`_lib/audit.ts`) e **passa**. Ler com
   `GET /api/sync?key=sm_auth_audit`.
2. **Fechar.** Com a auditoria limpa, `SYNC_REQUIRE_AUTH=1` no Pages faz o endpoint responder
   401 sem sessão. A variável é a chave — dá para voltar atrás sem deploy.

**Onde isto está (2026-07-30) — leia antes de virar a chave.** Auditoria lida em produção
às 17:30:

| Rota | Sem sessão | Com sessão | Último SEM sessão |
|---|---|---|---|
| `POST /api/sync` | 9.313 | 20.799 | **30/07 01:43** (~16h antes da leitura) |
| `GET /api/sync` | 2.987 | 13.786 | **30/07 14:49** (~2h40 antes) |

**`SESSION_SECRET` já está configurado** — os passos 1 e 2 da sequência abaixo estão pagos.
São 34.585 acessos autenticados, o último de minutos antes da leitura.

**Ainda falta um sinal.** O `POST` anônimo está congelado há 16h — o caminho de **escrita**
está limpo. O `GET` anônimo **não** congelou, e a amostra de User-Agent é Chrome no Windows
(navegador da equipe, não robô). Causa provável: sessão de 8h (`SESSION_MS`) expirando em
aba deixada aberta — o poll de leitura continua, agora anônimo. Virar a chave com isso vivo
faz essas abas tomarem 401 na leitura.

Falta: equipe faz logout/login uma vez (mata aba velha), esperar ~24h e reler. Sinal verde
é o `lastAt` do **`GET`** parado, como o do `POST` já está.

> ⚠️ **Duas armadilhas ao ler a auditoria.** (1) `count` é **cumulativo e nunca zera** — os
> totais incluem a era pré-segredo, então o sinal real é o **`lastAt`**, não o total.
> (2) Ler a auditoria por `curl` **conta como acesso anônimo** e empurra o `lastAt` do `GET`.
> Leia pelo navegador logado, ou desconte a própria leitura.

**Onde ler isso hoje (2026-08-07):** dentro do painel, em **Gerenciar Senhas** (`AccessManager`,
ícone de admin na sidebar — Sócio/Head). O `SyncAuditPanel` lê `GET /api/auth-audit` e traduz o
número num veredito. Duas regras definem esse endpoint, e as duas são o motivo de ele existir:
**não chama `noteAccess`** (ler a auditoria não pode alterar a auditoria) e **exige sessão** (o
conteúdo é mapa de rotas abertas com User-Agent).

O veredito está em `auditVerdict()` (`src/lib/authAudit.ts`), puro e testado — inclusive o caso
que mais engana: **anônimo parado + autenticado parado NÃO é sinal verde**, porque não distingue
"todo mundo entra com sessão" de "ninguém está usando o painel". Janela de silêncio: 24h.

**Custo real do 401, se algo escapar** (conferido no cliente, 2026-07-30): escrita
(`storage.ts:412`) trata 401 com `notifySessionExpired()` e **preserva a fila** — teste em
`syncUnauthorized.test.ts`. O poll de 20s (`App.tsx:578`) trata 401 com
`handleSessionExpired()`. O fetch de mount e o poll de 8s não tratam — voltam em silêncio —
mas o poll de 20s pega em no máximo 20s. Pior caso é "pediram login de novo", não perda de
trabalho.

Corrigido em 2026-07-28, quando a auditoria ainda marcava 1.439 GET / 5.126 POST sem sessão
e ninguém nunca tinha tido sessão (o resto era armadilha para o dia do fechamento):
- **Login sem senha não tocava na API.** A splash chamava `doLogin` direto — a pessoa
  ficava sem sessão em silêncio. Hoje ela pede a sessão nesse caminho também, **sem
  `await`**: o painel precisa continuar entrando offline.
- `role-auth` emite sessão no caminho sem senha. A senha passou a ser exigida **depois**
  da consulta ao banco — antes ela barrava a requisição antes de sabermos se o cargo
  tem senha.
- A auditoria conta **os dois lados** (`auth`/`lastAuthAt`). Contador parado não
  distinguia "todo mundo autenticado" de "ninguém usando o painel".

**Sequência para fechar:**
```
1. [FEITO] wrangler pages secret put SESSION_SECRET --project-name social-media-painel
2. [FEITO] equipe faz login de novo (sessão dura 8h — SESSION_MS)
3. [FALTA] GET /api/sync?key=sm_auth_audit → esperar `auth` subindo e `lastAt` CONGELADO
           nas DUAS rotas. Hoje: POST congelado, GET ainda não.
4. [FALTA] só então: wrangler pages secret put SYNC_REQUIRE_AUTH (valor 1)
```
O `sync.ts:67` já trava o caso perigoso: `SYNC_REQUIRE_AUTH=1` sem `SESSION_SECRET`
responde 500 com a explicação, em vez de trancar a equipe fora em silêncio.
O sinal do passo 3 é o ponto todo: `lastAt` só avança quando chega alguém **sem** sessão
(testado em `functions/api/_lib/__tests__/audit.test.ts`).

> Credencial órfã: **`geovana` tinha senha ativa** em `role_passwords` mesmo tendo saído
> da equipe. **Removida em 2026-07-30** — a tabela tem exatamente os 7 membros. O `DELETE`
> não toca em mais nada: `schema.sql` não tem FK, trigger nem cascade, e o card dela
> ("ENTRVISTA COM A ROBERTA", status 7) e as 9 tarefas em `sm_upload_tasks` **continuam
> lá de propósito** — registro histórico não é acesso.

#### O `/api/role-auth` emitia sessão para qualquer um (corrigido 2026-07-30)

Achado ao preparar o fechamento do `/api/sync`, e **pré-requisito dele**: sem isto, ligar
`SYNC_REQUIRE_AUTH` seria decorativo. Medido em produção antes da correção:

```
POST /api/role-auth {"action":"verify","role":"nao-existe"}
→ 200 + Set-Cookie: ds_session=…   (8h, sem senha nenhuma)
```

A única checagem era `if (!role)`. Cargo inventado não achava linha em `role_passwords`,
caía no ramo "cargo sem senha entra direto" e **saía com sessão assinada**.

Na mesma leitura, uma segunda falha do mesmo tipo: `verifyAdmin` conferia a senha contra
`role = 'Sócio'` — linha que **nunca existiu** (os cargos são gravados por nome de usuário).
Sem ela, `getSocioHash` devolvia `null` e a função caía num `return true`: `set` e `remove`
ficavam **sem conferência no servidor**, e a única barreira era o formulário do
AccessManager. Qualquer um trocava a senha de qualquer cargo por requisição direta.

Correção — `functions/api/_lib/users.ts`, fronteira de identidade do lado do servidor
(o `NAME_MAP` de `src/lib/users.ts` é visual, não serve de credencial):
- `VALID_USERS` (7 membros) + `ADMIN_USERS` (kaique, pradox, testa). O `push-subscribe.ts`
  tinha a mesma lista duplicada e agora importa daqui.
- `verify` recusa cargo fora da lista **antes** de consultar o banco.
- `set` idem — não se cria credencial órfã. **`remove` de propósito NÃO valida**: é assim
  que se limpa uma sobra de quem já saiu.
- `verifyAdmin` confere contra o hash de um admin de verdade (salgado por cargo, daí testar
  um a um). Falha fechada, com uma exceção de bootstrap: banco sem nenhum admin com senha
  ainda deixa definir a primeira, senão o painel nasce sem como se configurar.

11 testes em `_lib/__tests__/role-auth.test.ts`. Verificados removendo a guarda: sem ela,
os dois casos de sessão indevida falham — teste que não pega a regressão não vale nada.

Duas falhas-abertas corrigidas junto, ambas no `auth.ts`:
- `SESSION_SECRET` caía num `?? 'ds-hub-change-this-secret'` — string escrita neste repositório.
  Quem a conhecesse **forjava cookie válido**. Agora sem segredo não se emite sessão (503).
- `ALLOWED_EMAILS` vazio liberava **qualquer conta Google do mundo** (`allowed.length > 0 &&`).
  Agora lista vazia bloqueia o login inteiro.

> Pré-requisito que já foi pago: até 2026-07-22 as páginas do cliente dependiam do `/api/sync`.
> Fechar o endpoint teria quebrado o link de todo mundo. Hoje só o painel o consome.

#### Carrossel é uma PASTA — e por isso não abria (2026-08-31)

Varredura do `/api/viewer-log` (300 eventos, 26/08–31/08): **47 falhas na tela do
cliente e 40 eram a mesma** — `imagem: 1 fontes falharam — link direto não carregou`.
Nenhuma era rede, nenhuma era `.mov`.

A causa é de modelo: carrossel, na prática da agência, é uma **pasta do Drive com
várias artes**, e o link que vai para o cliente é o link da pasta. Os três extratores
de link do projeto (`CreativeViewer`, `ReviewViewer`, `whatsapp.ts`) só sabiam ler
`/file/d/ID` — então o viewer usava a URL da pasta como `src` de uma `<img>`, que
falha sempre. São **344 cards com link de pasta, 61 já enviados ao cliente**; dois
carrosséis da MARINA FENIX responderam sozinhos por 27 das 47 falhas.

- **`src/lib/creativeLink.ts`** passa a ser a classificação única do link (arquivo ·
  pasta · streamable · externo · nada), a ordem natural das lâminas (`_2` antes de
  `_10`) e o filtro do que abre em navegador (reusa `checkFormat` — o Drive reporta
  Photoshop como `image/vnd.adobe.photoshop`, que passa em qualquer teste ingênuo).
- **`/api/creative-set?token&itemId`** resolve a pasta com a conta de serviço (Apps
  Script como plano B, porque as duas contas não enxergam as mesmas pastas). Aceita
  os DOIS tokens: o do portal (por cliente, confere dono) e o da revisão interna (por
  item, o casamento já é a prova). Lê só o campo `link` por JSON1 — a regra do Error
  1102 vale aqui como em qualquer rota pública.
- **`src/shared/ui/CreativeMedia.tsx`**: `CreativeImage` + `CreativeCarousel`, agora
  compartilhados pelo cliente e pela revisão. Eram duas cadeias de fontes diferentes,
  e a da revisão (`lh3.googleusercontent`) falhava em pasta privada — arquivo que abria
  para um e não para o outro é a pior forma de descobrir problema de entrega.

> ⚠️ **A arte chegava em 400px.** A cadeia começava no `/api/thumb`, que limita o lado
> maior em 400 **de propósito** (ele serve poster de vídeo: acima disso o Drive devolve
> o quadro cheio, 871 KB). Como respondia 200, a cadeia parava ali e o cliente aprovava
> um JPG borrado de uma arte de 1080. Agora o `/api/stream` vem primeiro no carrossel e
> na imagem única; o thumb continua sendo o poster do vídeo.

> ⚠️ **A conferência de envio estava morta.** O `riskBeforeSending` só lia
> `sm_media_links`, que em produção está **vazio** (`{}`) — então não disparava para
> arquivo nenhum, nem para os 24 `.mov`. Agora o `fileId` sai do link do próprio card, e
> o caso mais bobo virou bloqueio: **enviar card sem criativo** (451 itens já foram
> assim; 4 falhas registradas de cliente abrindo tela vazia).

##### Duas coisas que só apareceram ao conferir em produção

**1. A pasta esvazia — a equipe arquiva depois de publicar.** HOPESTEEL (7 lâminas) e
Kátia (5 e 7) abriram na primeira tentativa; os dois carrosséis da MARINA FENIX, que
sozinhos deram 27 das 47 falhas, voltaram **vazios**. Não era permissão: entre 12h50 e
13h35 daquele dia os arquivos saíram da pasta para `1 - Postados/9 - SETEMBRO`. A pasta
continua existindo, o card continua apontando para ela, e os arquivos seguem legíveis
**pelo id** (`/api/thumb` responde 200 para eles).

Daí a memória: **`sm_creative_sets`** guarda o que cada pasta tinha na última resolução
bem-sucedida (teto de 300, poda por antiguidade, gravação em `waitUntil`) e só é usada
quando a listagem ao vivo vem vazia ou falha — pasta com conteúdo sempre vence, senão
uma arte trocada nunca chegaria ao cliente. É a mesma ideia do espelho no R2: o link
entregue não pode depender de o arquivo continuar onde estava.

> Lista vazia **não** é sucesso: o Apps Script é tentado também nesse caso, não só
> quando a conta de serviço erra. Sem isso o segundo caminho nunca rodava.

**2. 17 cards apontam para a pasta de OUTRO cliente** — 5 da Casa de Ração para a do
Frango d'Água, 12 da LuzioPan para a da Kátia, 16 deles já enviados. Link colado errado.
Antes do resolvedor isso só quebrava a imagem; com ele, o mesmo erro **entregaria o
criativo de um cliente para outro**, com token válido. Hoje essas pastas respondem
vazias e nada vazou — sorte, não desenho.

A guarda compara a pasta com `drive_folders` e responde **403 `folder_outro_cliente`**.
Vale só para o token do portal: na revisão interna quem abre é a agência, e barrar ali
esconderia o problema de quem precisa corrigi-lo. **Pasta avulsa e subpasta (42 cards)
seguem fora do alcance** — pegá-las custaria uma volta extra no Drive por abertura.
Os 17 links trocados precisam de correção manual.

#### O criativo chegando na tela do cliente (2026-07-22)

```
link do WhatsApp → /c/:token/:itemId
  → functions/c/[token]/[itemId].ts injeta og:image = /api/thumb?id=… (nosso domínio)
  → CreativeViewer pede /api/portal?token&itemId — UM item, ~1 KB
  → <video src="/api/stream?id=…&kind=video" poster="/api/thumb?id=…">
  → falhou? painel honesto (tentar de novo / abrir no Drive) + /api/viewer-log
```

- **`/api/stream` nunca redireciona.** Havia um "caminho rápido" que devolvia 302 para
  `drive.usercontent.google.com` quando o pedido chegava **sem `Range`** (ou em `HEAD`).
  Aquela URL é de download: volta com `Cross-Origin-Resource-Policy: same-site`,
  `Content-Disposition: attachment` e `CSP: sandbox`, e um `<video>` apontado para ela morre
  com `MEDIA_ERR_SRC_NOT_SUPPORTED` (verificado no navegador). Quem manda `Range` (iPhone
  sempre manda) escapava; quem não manda — WebView do WhatsApp em parte dos Androids, player
  que sonda com `HEAD` — via tela preta. **Era o "alguns clientes não conseguem visualizar".**
  Hoje: service account primeiro, download público como plano B, sempre em proxy, com
  `Accept-Ranges`, `Content-Disposition: inline` e mime saneado (`?kind=video|image` resolve
  `application/octet-stream`, que o Safari recusa sem tentar).
- **Nada de `/api/sync` em página pública.** `CreativeViewer` e `ClientPortal` baixavam o
  banco inteiro (**748 KB**: `sm_states` de todos os clientes, `sm_financeiro2_*`,
  `push_subscriptions`) e filtravam no navegador — lento no 4G e vazando o resto. Agora:
  `?itemId=` (um item) e `?list=1` (o mês daquele cliente).
- **Quem é dono do quê é decidido no servidor** (`functions/api/_lib/catalog.ts`, que importa
  `src/data.ts`). Sem isso um token válido pediria qualquer `itemId` e leria conteúdo de outro
  cliente. Ao criar endpoint público novo, **valide o dono ali** — o filtro no cliente protege
  a tela, não o dado.
- **Espelho no R2 (2026-07-22).** Balde `ds-hub-criativos`, binding `CRIATIVOS`. A esteira
  chama `POST /api/mirror` ao vincular um arquivo e o `/api/stream` passa a servir de lá
  (`X-DS-Source: r2`), com o Drive de plano B. Ganho duplo: o Google sai do caminho de cada
  exibição e **o link do cliente deixa de depender de o arquivo continuar na pasta Publicar** —
  antes, mover ou apagar o vídeo no Drive matava o link sem aviso. `/api/mirror` só copia
  arquivo que já existe em `drive_videos`: sem essa trava, um endpoint público mandaria a
  agência pagar armazenamento de qualquer arquivo que a service account enxergue.
- **`/api/thumb`** serve a miniatura pela service account: `drive.google.com/thumbnail` só
  responde para arquivo público, e pasta Publicar é privada — a prévia do link no WhatsApp
  chegava vazia, com cara de golpe.
- **Link vazio era silencioso** (corrigido 2026-08-07). O `PostImage` só reportava falha
  quando havia **alguma** fonte para tentar (`candidates.length > 0`). Card enviado ao cliente
  **sem criativo anexado** mostrava "o criativo ainda não foi anexado" na tela dele e **não
  gerava evento nenhum** — pior que imagem quebrada, porque foi mandado vazio e ninguém ficava
  sabendo. Hoje reporta, e o `detail` distingue os três casos: nada anexado · link não
  reconhecido · fontes falharam com o fileId (arquivo do Drive que a nossa conta de serviço
  não lê — o caso do HOPESTEEL, link colado de outro Drive sem compartilhar). O
  `describeDetail` **não achata** essas mensagens: cada uma pede uma ação diferente.
- **`/api/viewer-log`** guarda os últimos 300 eventos (`opened`/`playing`/`error`/`fallback`)
  em `sm_viewer_events`, com plataforma e código do erro. É o que permite responder "quem não
  conseguiu ver e em qual aparelho" com dado, em vez de palpite. Quem **lê** isso é a aba
  **Entregas** (índice 23, `EntregasTab.tsx`) — até 2026-08-06 o registro era escrito e nunca
  lido: o dado existia e ninguém conseguia olhar. A tela traduz o `detail` (`video code=4`
  vira "o aparelho recusou o arquivo sem tentar"), quebra por aparelho — que é a pergunta
  real, iPhone ou Android — e lista as falhas com cliente e conteúdo. Falha ao **ler** o
  registro é dita na cara ("não deu para olhar"), nunca disfarçada de "nenhuma falha".
- Falha no player **não** cai mais em iframe do Drive: em pasta privada isso entregava ao
  cliente a tela de login do Google, um beco sem saída com cara de erro nosso.

#### Aprovar e publicar são trabalhos diferentes (2026-08-20)

O link do cliente servia a dois trabalhos com um arquivo só, e servia mal aos dois:

| | Aprovar | Publicar |
|---|---|---|
| precisa | abrir em 2s, não travar | qualidade cheia |
| hoje | recebe 91 MB e trava | pede "manda aberto" no WhatsApp |

O resultado era o pedido diário de *"manda em documento"* / *"manda o vídeo aberto"* —
que chegava **depois** de o cliente já ter aberto o link, com alguém da equipe indo buscar
o arquivo no Drive à mão.

**`/api/stream?…&dl=1`** resolve o segundo trabalho: mesma origem, mesmo arquivo,
`Content-Disposition: attachment`. No iPhone abre a folha de compartilhamento (onde o
cliente escolhe "Salvar em Fotos"), no Android baixa direto. O botão fica **abaixo** do
player de propósito: quem só vai aprovar não decide nada, quem quer o arquivo acha sem
perguntar. A mensagem do WhatsApp passou a dizer que dá para baixar ali.

Três detalhes que não são óbvios:

1. **`inline` continua sendo o padrão.** `attachment` faz o navegador largar o player —
   é exatamente o bug de tela preta que o caminho público do Drive causava. Só o `dl=1`
   inverte, e só a pedido de um clique.
2. **O nome do arquivo vem do banco, nunca da URL.** Aceitar `?name=` deixaria qualquer
   um escolher o texto de um cabeçalho de resposta nosso. `contentDisposition()` remove
   aspas, barra e caractere de controle (CR/LF injetariam outro cabeçalho) e mantém
   espaço e hífen — `Lorenzeti - Vídeo Chuveiro.mp4` é o formato que a equipe usa, e
   mutilar o nome tira o sentido de baixar com nome bom. Acento sobrevive no
   `filename*=UTF-8''` (RFC 5987), com fallback ASCII. 8 testes.
3. **O evento `download` entrou no `/api/viewer-log`** e **não** conta como problema (não
   dispara push). É o que permite ver se o pedido de "manda aberto" parou de chegar.

> ⚠️ Isto **não** conserta o travamento — ele é aritmética: mediana de 91 MB ≈ 16 Mbps num
> Reel de 45s, mais do que o 4G do cliente sustenta. O download é a válvula para quem quer
> o arquivo; quem só quer aprovar continua esperando o mesmo tanto. A correção do
> travamento é bitrate adaptativo (Cloudflare Stream) — ver "Próximos Passos".

#### A oferta de baixar, no momento em que ele quer (2026-08-20)

O botão de download nasceu sempre visível abaixo do player. Faltava o **momento**:
quem chegou ao fim do vídeo decidiu que gostou, e é aí que ele quer o arquivo para
publicar. Antes disso a oferta disputa atenção com a avaliação, que é o trabalho
principal da tela.

O `onEnded` do `<video>` agora acende a faixa: ela ganha fundo, uma linha (*"Quer
publicar esse criativo?"*) e o botão vira o CTA azul→ciano. **A posição não muda** —
o botão continua onde estava, só deixa de ser discreto. Nada de modal por cima dos
botões de aprovar/pedir ajuste.

Junto entrou o evento **`ended`** no `/api/viewer-log`, e ele vale mais que todos os
outros para responder "o cliente viu?":

- **`playing` engana.** Ele dispara de novo cada vez que o vídeo destrava — oito
  `playing` em dez segundos é engasgo, não audiência (foi o caso da Lareiras Grill).
- **`ended` não engana.** Chegou ao fim é chegou ao fim.
- No `summarize()` ele marca `played` e **nunca** vira `struggle`: assistir duas vezes
  seguidas é interesse, e tratar como engasgo pintaria o card de vermelho justamente
  quando o cliente mais gostou.
- `download` **não** marca `played` — baixar não é assistir.

> O `ended` também não apaga falha anterior sozinho. Quem decide se o card sai do
> alarme é o `reachState`, pela janela de tempo — a mesma regra de sempre.

#### A conferência antes de mandar (2026-08-20)

O `checkFormat` existe desde 2026-08-07 e acerta o diagnóstico. Só que era mostrado em
**dois lugares**, `DriveInboxDrawer` e `DriveVideoInbox` — os dois na **Inbox**, ou seja no
instante em que o arquivo *chega*. O `handleSendToClient` não olhava formato nenhum.

O aviso estava onde não se decide nada, e faltava onde se decide tudo. Entre um momento e
o outro passa um dia e costuma passar outra pessoa; o aviso não viajava junto com o arquivo.

**`riskBeforeSending()`** (`lib/exportWeight.ts`) roda no envio e interrompe com o que
importa: o que vai acontecer com o cliente, e o que fazer em vez disso.

| Caso | Nível | Por quê |
|---|---|---|
| `.psd`/`.ai`/`.prproj`… | `blocking` | não abre em navegador nenhum |
| `.mov` / `video/quicktime` | `blocking` | **falha total no Android**, não lentidão |
| `.heic`/`.heif` | `blocking` | não abre em boa parte dos Android |
| > 600 MB | `blocking` | fica fora do espelho — o link morre se moverem a pasta |
| > 70 MB | `warning` | trava na conexão do cliente |

Três decisões:

1. **Avisa, não proíbe.** "Enviar mesmo assim" existe e fica **sem destaque**. A regra do
   painel é que envio ao cliente é sempre deliberado; travar de vez prenderia a equipe num
   dia de correria, e quem insiste costuma saber algo que o painel não sabe. O que não pode
   é mandar sem saber.
2. **Formato vence peso.** Um `.mov` de 30 MB precisa ser reexportado de qualquer jeito —
   mostrar os dois avisos juntos dilui o que importa.
3. **Silêncio quando não sabe.** Sem mime, sem nome e sem tamanho não há aviso. Chutar
   treinaria a equipe a ignorar.

> O dado vem de `getMediaLinks()[itemId]` (mime + nome, já no cliente) e de `drive_videos`
> via `driveVideosRef` (tamanho). Nenhuma requisição nova.

> ⚠️ Isto é a **defesa enquanto o Cloudflare Stream não existe** — e continua valendo
> depois: barrar na origem é mais barato que transcodificar um master ruim.

#### `Error 1102` na cara do cliente — nada de `JSON.parse` em linha grande (2026-08-06)

Cliente abriu o link do criativo pelo celular e recebeu a **página de erro da Cloudflare**:
`Error 1102 — Worker exceeded resource limits`, com Ray ID. Não é "erro ao carregar o
criativo": é o Worker morto antes de a página existir, então nem o nosso texto de falha
aparece.

**Causa.** `app_data` é key-value e `sm_states` é **uma linha** com o estado de todos os
itens de todos os clientes (o banco inteiro dá 858 KB; `sm_custom` sozinho, 111 KB). A rota
`functions/c/[token]/[itemId].ts` lia essa linha inteira e fazia `JSON.parse` **para pegar um
título e um link**. O `/api/portal?itemId=` fazia o mesmo com quatro linhas, por abertura. O
orçamento de CPU do Worker acabava antes do fim.

**Regra que fica:** rota pública **não** parseia linha inteira do `app_data`. SQLite tem JSON1
e o D1 expõe — `json_extract`/`json_each` rodam em C dentro do banco e devolvem só o campo.
Os helpers estão em **`functions/api/_lib/appdata.ts`** (`itemFields`, `projectItems`,
`clientForToken`, `customItem`, `isItemDeleted`, `jsonAt`, `patchItemStatus`). Todos falham
para "não sei" em vez de propagar exceção.

> ⚠️ `appdata.ts` só serve para **ler** e para o patch pontual do veredito. Escrita geral
> continua sendo ler-mesclar-gravar no `sync.ts`, que tem a reconciliação de três vias —
> `json_set` por fora passaria por cima do `rev` e reabriria a perda de trabalho de 2026-07-23.

Corrigido junto, no mesmo caminho:
- **A rota `/c/` não derruba mais a página por causa de enfeite.** As meta tags do WhatsApp
  são opcionais: se o D1 falhar, sai o `index.html` puro e o SPA busca os próprios dados.
  Cacheada na borda por 120s (`s-maxage`) — o robô do WhatsApp e o toque do cliente são duas
  visitas, e link repassado em grupo é uma rajada.
- **O `setKey` do portal não subia o `rev`.** O painel de quem estava com a aba aberta
  regravava por cima da decisão do cliente na sincronização seguinte, em silêncio.
- **O clique de "Aprovar" era o trecho mais pesado de todos** (parse + stringify de
  `sm_states`). Virou `patchItemStatus`, com o caminho antigo de reserva.

> ⚠️ `ctx.waitUntil` **não pode ser desestruturado** — perde o `this` e estoura em runtime.
> O `sync.ts` já resolvia isso com `.bind(ctx)`; use `ctx.waitUntil(...)` direto.

#### O espelho R2 se preenchendo sozinho (2026-08-06)

O espelho existe desde 2026-07-22, mas só era preenchido no instante em que a esteira
vinculava o arquivo. Tudo que foi vinculado antes disso — ou onde a chamada ao `/api/mirror`
falhou — continuava saindo do Drive: cada exibição no celular do cliente atravessa o Google, e
o link morre se alguém mexer na pasta Publicar.

Agora, quando o `/api/stream` não acha o arquivo no R2, ele serve do Drive e agenda a cópia em
`waitUntil`. A primeira exibição paga; as seguintes saem da Cloudflare (`X-DS-Source: r2`).
Limitado de propósito: só arquivo já rastreado em `drive_videos` (mesma trava do `/api/mirror`),
só na **primeira** requisição da sessão de playback (`Range` ausente ou `bytes=0-`) — sem isso
cada busca do player agendaria outra cópia do mesmo arquivo — e respeitando o teto de 600 MB.

#### O tamanho dos exports manda no que o cliente sente (2026-08-06)

Medido em produção sobre os 100 vídeos rastreados em `drive_videos`:

| | mediana | p75 | p90 | maior |
|---|---|---|---|---|
| Vídeos | **91,2 MB** | 118,6 MB | 142,3 MB | 1.539 MB |
| Imagens | 1,2 MB | 1,3 MB | 1,6 MB | 74 MB |

Três consequências que vale ter na cabeça antes de mexer no viewer:

- **`preload` do `<video>` é `metadata`, não `auto`.** Com `auto`, o celular do cliente
  começava a baixar ~91 MB no instante em que a página abria — antes de tocar em play, e
  sem ele ter pedido. O ganho prometido era menor do que parecia: o vídeo é servido com
  Range e toca progressivamente de qualquer jeito, e **o iOS ignora `preload` em rede
  celular** — quem pagava a conta era só o cliente de Android. O poster vem do `/api/thumb`,
  então a tela não fica preta esperando.
- **O teto de 600 MB do espelho deixa os gigantes de fora.** Arquivo acima disso sempre sai
  do Drive. São raros (1 em 100), mas existem.
- **O espelho ocupa espaço de verdade.** ~91 MB por criativo vezes a fila ativa passa dos
  10 GB do plano gratuito do R2 com facilidade — a faxina dos 30 dias pós-publicação
  (`/api/mirror` action `sweep`) é o que segura a conta, não um detalhe.

> A raiz continua de pé: 91 MB é export de edição, não de entrega. Resolver isso de verdade
> é transcodificar (Cloudflare Stream) ou o editor exportar uma versão web — decisão de
> custo/processo, não de código.

#### O porteiro do peso (2026-08-07)

**O 91 MB não compra qualidade nenhuma.** O arquivo que o cliente aprova é o mesmo que vai
para o Instagram, e o Instagram **recomprime tudo**: um export de 91 MB e um de 25 MB chegam
praticamente idênticos no feed. Quem paga a diferença é o cliente, na franquia dele, no
momento de aprovar — e o arquivo grande ainda fica fora do espelho.

Preset alvo (`EXPORT_PRESET` em `src/lib/exportWeight.ts`): **1080×1920 · H.264 · 30 fps ·
~8 Mbps**. Um Reel de 30s nisso dá ~30 MB.

Preset em documento ninguém segue por muito tempo, então o painel virou porteiro:

- `weighExport()` classifica em `ok` / `heavy` (>70 MB) / `huge` (>600 MB, nem espelha).
- `checkFormat()` classifica o **contêiner**: `.mov`/`video/quicktime` e `.heic` são `risky`;
  `.psd`/`.ai`/`.tiff` são `unplayable`.
- `DeliveryChips` (`shared/ui`) substituiu o tamanho solto na **Inbox** e na gaveta —
  "118 MB" não dizia nada; "⚠ formato .mov · ⚠ export pesado · 118 MB" diz o que fazer.
- Linha de tendência no painel do espelho: **peso mediano dos exports no ar**. É o que
  permite ver a mediana caindo depois da mudança — senão "mudamos o export" fica sendo
  afirmação sem prova.

> ⚠️ O limite é 70 MB, não 40: um Reel de 60s **no preset correto** dá ~60 MB, e acusar quem
> já está fazendo certo destruiria o aviso. Aviso que dispara em tudo vira aviso que ninguém
> lê. Pelo mesmo motivo, `ok` é texto discreto e só `heavy`/`huge` ganham moldura.
>
> Imagem nunca é pesada (mediana medida: 1,2 MB) e tamanho ausente é silêncio — chutar
> "pesado" sobre dado que não existe treinaria a equipe a ignorar.

#### O caso Kátia — "nunca carrega o vídeo por esse aplicativo" (2026-08-07)

Cliente reclamou por WhatsApp e a equipe teve que mandar o vídeo direto no aplicativo. O
registro do `/api/viewer-log` respondeu o que aconteceu, e **não era nada da infraestrutura**:

```
13:45:17 opened · 13:45:26 playing · 13:47:02 opened · 13:47:07 playing   (iPhone)
```

Nenhum `error`, nenhum `fallback`, e o `/api/stream` respondeu `X-DS-Source: r2` — o arquivo
já saía da Cloudflare. O arquivo: `ACADEMIA NAZARÉ [CG17].mov`, **83,6 MB para 46 s ≈ 15 Mbps**.
Mais do que a conexão móvel dela sustenta: o vídeo começava, travava por falta de dados, ela
recarregava, travava de novo. Do lado dela, isso é "nunca carrega".

**Duas leituras que só o registro dá:**
- `playing` dispara também quando o vídeo **retoma depois de travar**. Oito `playing` em dez
  segundos (Lareiras Grill, 06/08 20:34) não é "assistiu bem" — é engasgo contínuo. Contar
  `playing` como sucesso esconde exatamente o problema que ele denuncia.
- Ausência de `error` **não** é sinal de que o cliente conseguiu ver.

**O que isso corrigiu no painel (mesmo dia).** A faixa do card e a aba Entregas tinham sido
escritas contando `playing` como sucesso — então o card da Kátia estava **verde** enquanto ela
reclamava, e ninguém investiga card verde. Três mudanças:

- **Evento `stalled`**: o `<video>` emite `waiting` a cada travada e o viewer agora registra.
  Duas travas obrigatórias: só depois do primeiro `playing` (senão o buffer inicial vira
  engasgo) e **no máximo 3 por sessão, a cada 10s** — a fila é de 300 eventos para TODOS os
  clientes, e um vídeo travando de segundo em segundo apagaria o histórico de todo mundo.
- **Inferência para o histórico**: `stalled` só existe a partir de agora, então `summarize()`
  também deduz — `playing` repetido em <30s é retomada, `opened` repetido em <10min é o
  cliente desistindo e tentando de novo. Sem isso os casos que motivaram a correção
  continuariam verdes.
- **`reachState` ganhou `struggled`**, entre `failed` e `opened`: *"o cliente abriu, mas o
  vídeo travou"*. Mesma regra de convivência da falha — se ele voltou numa sessão nova e
  limpa, o card sai do alarme em vez de ficar preso.

> ⚠️ O KPI "Reproduziram" contava **eventos** `playing`; um vídeo engasgando oito vezes
> aparecia como oito reproduções bem-sucedidas. Virou **"Rodaram"** (criativos distintos) +
> **"Travaram"**. E o texto "todo mundo que abriu conseguiu ver" só aparece quando `stuck === 0`
> — era exatamente o tipo de tranquilização falsa que fez a reclamação chegar por WhatsApp.

Na mesma investigação apareceu a bomba-relógio: **24 dos 113 vídeos rastreados são
`video/quicktime`**. O Safari toca `.mov`, então isso ficou invisível enquanto quem abria
vídeo era de iPhone — mas o Android **recusa antes de tentar decodificar**, e a falha chega
como `code=4`, com cara de "problema do aparelho do cliente".

#### O cliente chegou a ver? (2026-08-06)

O `/api/viewer-log` registrava desde 2026-07-22, mas a informação não chegava onde muda o
trabalho: **no card**. Mandar o criativo e não saber se o cliente abriu transformava toda
cobrança num chute — "enviado há 2 dias e nunca aberto" e "abriu três vezes e não respondeu"
pedem mensagens diferentes.

- `src/lib/viewerEvents.ts` — poller **único no app** com refcount (o `ContentCard` é
  montado às centenas; cada um assinando não pode virar centenas de requisições). Payload
  igual ao anterior não re-renderiza ninguém. A aba **Entregas** e a faixa do card leem
  daqui, então nunca discordam.
- `ClientReachStrip` — a faixa no card aberto, a partir do status 4. A decisão fica em
  `reachState()`, função pura e testada.
- **A faixa se cala quando não sabe.** O registro guarda 300 eventos por 30 dias: criativo
  antigo sai da janela, e afirmar "não abriu" sobre ausência de dado mandaria alguém cobrar
  um cliente que já tinha aprovado.
- **Falha vence abertura da mesma sessão** (janela de 1 min) — o `opened` e o `error` chegam
  quase juntos e o erro vem depois; dizer "cliente abriu" seria tecnicamente verdade e
  praticamente mentira. Mas se ele **voltou depois** e conseguiu ver, volta a verde: sem
  isso um card resolvido ficaria preso no vermelho para sempre.

#### Cobertura do espelho — a prova de que ele funciona (2026-08-06)

Havia duas formas de espelhar (preguiçosa no `/api/stream`, e no envio pelo `warmMirror`) e
**nenhuma prova de que funcionam**. As três falhas possíveis são todas silenciosas: arquivo
acima do teto de 600 MB, quota do R2 estourada, ou o `POST` do envio que não pegou.

`GET /api/mirror` responde quantos criativos **que estão com o cliente agora** (status 4 e 5)
estão no espelho, com a lista do que falta. O painel fica no topo da aba **Entregas**, com
"Espelhar agora" para os pendentes.

- O universo é `drive_videos` — o mesmo que o `POST /api/mirror` aceita copiar.
- Teto de 80 arquivos por checagem: cada um custa um `head` no R2.
- **Arquivo grande demais fica separado, não escondido.** Ele nunca vai passar; botá-lo na
  fila faria o botão falhar toda vez e treinaria a equipe a ignorar o aviso.
- **`head` que estoura conta como "não espelhado".** Falhar para o lado seguro: marcar como
  espelhado esconderia o problema exatamente quando ele importa.
- **"0 de 0" não é sucesso, é silêncio** (`coverageTone` → `empty`) — pintar de verde uma
  tela sem dado faria a equipe confiar em nada.
- O `mirrorPending` copia **em série**: cada cópia arrasta ~91 MB do Drive, e quinze em
  paralelo estouram subrequest do Worker e cota do Drive ao mesmo tempo.

> O que este número protege não é velocidade, é o link não morrer: enquanto um criativo não
> está espelhado, ele depende de o arquivo continuar na pasta Publicar — alguém mover a pasta
> e o link do cliente morre sem aviso.

#### O espelho aquecido antes de o cliente tocar (2026-08-06)

`warmMirror()` no `App.tsx` chama `POST /api/mirror` no envio ao cliente (avulso e em lote).
O `/api/stream` já espelhava sozinho, mas só na PRIMEIRA exibição — e quem pagava o caminho
pelo Google era o primeiro cliente a abrir, justamente o que reclama. Dispara e esquece:
falhar aqui só recai no espelho preguiçoso, que é o comportamento anterior.

#### Assistir o criativo dentro do painel

A moldura de reprodução virou primitivo: **`src/shared/ui/MediaPreview.tsx`**, usada pelo
`ReviewModal` e pelo `ContentCard` expandido. Resolve o que um `<video src>` solto não
resolve: proporção (Reel/Story é vertical — em moldura 16:9 fixa o vídeo virava tarja),
poster pelo `/api/thumb` (pasta privada não gera miniatura no Google), dica de mime pelo
`streamUrlFor` (sem ela o Safari recusa sem tentar) e descarregar o buffer ao sair.

> ⚠️ No card, o player só monta com o card **aberto** (`{open && …}`). O `Collapse` do MUI
> mantém os filhos montados: sem a guarda, cada card da lista pediria poster e metadados de
> uma vez. Quem decide se pode mostrar continua sendo o `getCardPreview` — a mesma regra
> única da miniatura no board.

---

#### O `/api/sync` nunca foi a única porta aberta (2026-08-14)

O trabalho de 2026-07-23 mirou a porta mais larga — ela entregava o banco inteiro. Mas ao
varrer os 28 endpoints atrás de `verifySession`, **sete outros respondiam a qualquer um na
internet**, todos com `Access-Control-Allow-Origin: *` e nenhuma credencial:

| Endpoint | O que estava aberto |
|---|---|
| `/api/ai` | `ANTHROPIC_API_KEY` / `GROQ_API_KEY` da agência |
| `/api/creative` | `OPENAI_API_KEY` / `TOGETHER_API_KEY` / `HF_API_KEY` |
| `/api/transcribe` | `OPENAI_API_KEY` |
| `/api/places` | `GOOGLE_PLACES_API_KEY` |
| `/api/apify` | `APIFY_API_TOKEN` (cobrado por lead raspado) |
| `/api/meta-ads` | token do Meta guardado no D1 — lê campanha e **grava credencial** |
| `/api/instagram` | token do IG guardado no D1 — e **publica no perfil do cliente** |

Os cinco primeiros são **relé aberto para API paga**: quem descobrisse a URL gastava o
crédito da Digital Scale sem limite e sem rastro. O do Instagram é o pior: um `POST`
publicava.

Junto veio o `GET /api/viewer-log`, que devolvia 300 eventos com **nome de todo cliente da
agência**, o que cada um recebeu e de que aparelho abriu. O `POST` dele continua público
de propósito — quem chama é a página do cliente, que não tem sessão; o que a protege é o
token do portal. A guarda entra **só no ramo de leitura**.

**`functions/api/_lib/panel-guard.ts`** — mesma mecânica já provada no `sync.ts`, e de
propósito: fechar de uma vez tranca a equipe fora se algum caminho legítimo não carregar o
cookie. Então observa-se primeiro (quem chega sem sessão é contado em `sm_auth_audit` e
**passa**) e a chave vira depois, por variável, sem deploy e com volta atrás:

```
PANEL_REQUIRE_AUTH=1   → sem sessão, 401
(ausente)              → comportamento idêntico ao de antes: ninguém é bloqueado
```

Ligar a chave **sem** `SESSION_SECRET` responde 500 explicando, em vez de trancar em
silêncio — mesma decisão do `sync.ts:67`. 11 testes em `_lib/__tests__/panel-guard.test.ts`.

> A leitura do sinal é a mesma do `/api/sync`, e as duas armadilhas continuam valendo:
> `count` é cumulativo e **nunca zera** (o sinal é o `lastAt`), e ler por `curl` conta
> como acesso anônimo. Leia pelo painel, em **Gerenciar Senhas**.
>
> `PANEL_REQUIRE_AUTH` e `SYNC_REQUIRE_AUTH` são **variáveis separadas** de propósito: o
> `/api/sync` é o caminho de trabalho da equipe inteira e o risco de trancar alguém fora é
> muito maior que no `/api/ai`. Dá para fechar estes sete primeiro e o sync depois.

---

### G. Inventário de APIs (`functions/`)

🔐 = protegido pelo `panel-guard` (observando hoje; fecha com `PANEL_REQUIRE_AUTH=1`)
🌐 = público de propósito — a credencial é o token na URL

| Endpoint | Arquivo | Uso |
|---|---|---|
| `/api/sync` | `sync.ts` | Key-value geral (app_data) ⭐ base de tudo — `SYNC_REQUIRE_AUTH` |
| `/api/auth` | `auth.ts` | Sessão (SESSION_SECRET) |
| `/api/role-auth` | `role-auth.ts` | Senha por cargo (SHA-256, `role_passwords`) |
| `/api/auth-audit` | `auth-audit.ts` | Lê `sm_auth_audit` — **exige sessão**, não conta acesso |
| `/api/portal` | `portal.ts` | Token + feedback do cliente 🌐 |
| `/api/review` | `review.ts` | **Revisão interna** — rota `/r/:token/:itemId` (`ReviewViewer`) 🌐 |
| `/api/briefing` | `briefing.ts` | Briefing do cliente 🌐 |
| `/api/report` | `report.ts` | Relatório público 🌐 |
| `/api/items` | `items.ts` | Itens (tabela `items`) |
| `/api/notifications` | `notifications.ts` | `dispatchNotification` (tempo real) |
| `/api/push-subscribe` | `push-subscribe.ts` | Inscrição Web Push (VAPID) — valida contra `_lib/users.ts` |
| `/api/ai` | `ai.ts` | Texto — Anthropic Claude Haiku 4.5, Groq de reserva 🔐 |
| `/api/creative` | `creative.ts` | Imagem (OpenAI/Together/HF) → `CreativeStudio` 🔐 |
| `/api/transcribe` | `transcribe.ts` | Transcrição de áudio (OpenAI) 🔐 |
| `/api/instagram` | `instagram.ts` | Publicação IG (`ig_tokens`, `ig_scheduled`) 🔐 |
| `/api/meta-ads` | `meta-ads.ts` | Campanhas Meta (TrafegoTab) 🔐 |
| `/api/places` `/api/apify` | `places.ts` `apify.ts` | Prospecção (leads Maps) 🔐 |
| `/api/drive*` | `drive.ts`, `drive-files.ts`, `drive-folders.ts`, `drive-scan.ts`, `drive-videos.ts` | Monitor de Drive (`drive_folders`, `drive_videos`); o `drive-scan` exige `CRON_SECRET` |
| `/api/mirror` | `mirror.ts` | Espelho R2 — `POST` copia, `GET` mede cobertura, `sweep` faz a faxina |
| `/api/thumb` | `thumb.ts` | Miniatura pela service account (pasta Publicar é privada) — teto de 400px |
| `/api/creative-set` | `creative-set.ts` | Resolve pasta do Drive → lâminas do carrossel 🌐 (token do portal **ou** da revisão) |
| `/api/viewer-log` | `viewer-log.ts` | `POST` grava evento do cliente 🌐 · `GET` lê o registro 🔐 |
| `/api/fetch-doc` | `fetch-doc.ts` | Lê Google Docs (roteiros) |
| `/api/stream` `/v/:id` | `stream.ts`, `v/[id].ts` | Streaming de vídeo (R2 primeiro, Drive de reserva) |
| (lib interna) | `_lib/google-auth.ts`, `_lib/webpush.ts`, `_lib/panel-guard.ts`, `_lib/session.ts`, `_lib/audit.ts`, `_lib/appdata.ts`, `_lib/catalog.ts`, `_lib/users.ts`, `_lib/schema-guard.ts` | Auth Google, Web Push, guarda de sessão, auditoria, leitura JSON1 do `app_data`, dono do item, whitelist de usuários, `ensureColumn` |

> **Onda 2 fechada (2026-09-22):** `guardPanelRoute` (observação) entrou em
> `/api/items`, `/api/drive-files`, `/api/drive-folders`, `/api/drive-videos`,
> `/api/drive`, `/api/fetch-doc` e o GET de `/api/notifications`. **Continuam sem
> guarda de propósito:** `/api/mirror` (o `sweep` do cron autentica por
> `Bearer CRON_SECRET`, não por sessão — o panel-guard barraria a faxina) e
> `/api/thumb` (poster/`og:image` das páginas públicas do cliente — guardá-lo
> derrubaria a tela do cliente quando `PANEL_REQUIRE_AUTH` virar). Esses dois só
> entram com uma exceção própria (aceitar `CRON_SECRET`/token, como o studio-queue).
