# Plano: Espaço Zen no life-os (`apps/web`)

> Plano de execução para um agente de código. Leia tudo antes de começar.
> Trabalhe fase por fase, nesta ordem. Ao fim de cada fase o app tem que compilar,
> passar no lint e funcionar. Faça um commit por fase.

## Objetivo

Criar uma rota nova, `/zen`: uma tela calma, sem sidebar, com uma grade de cards
pequenos ("widgets") centralizada sobre um fundo ilustrado e claro. Cada widget mostra
uma feature que o life-os **já tem** (hábitos, vault, estudo, wishlist) de forma
resumida, com um link discreto para a página completa que já existe em `/dashboard/...`.

Referência visual: grade 3×3 de cards brancos, cantos bem arredondados, borda de 1px
bem suave, muito espaço em branco, tipografia leve. Ícones finos. Nada de gráficos
pesados. A sensação tem que ser de "mesa de trabalho tranquila", não de painel de BI.

## Fora do escopo (não faça)

- Não altere nem remova `/dashboard` ou as páginas dele. O zen é uma rota a mais.
- Não altere `apps/api`. Se faltar algum dado, use o que já existe ou deixe um `TODO` comentado.
- Não instale bibliotecas novas. Tudo o que precisa já está no `package.json`
  (React 19, TanStack Router/Query, Tailwind v4, shadcn/base-ui, Phosphor, motion, date-fns, i18next).
- Não use Lucide nem outra lib de ícones. **Só Phosphor** (`@phosphor-icons/react`), como manda o `DESIGN.md`.
- Não mexa nos tokens `.dark` existentes do `styles.css`.

## Convenções do repo (siga)

- Import alias: `#/...` (ou `@/...`, que também já aparece no código) apontam para `src/`.
- Rotas são file-based do TanStack Router em `src/routes/`. Depois de criar uma rota,
  rode `pnpm --filter web generate-routes` (ou deixe o plugin do vite regenerar
  `routeTree.gen.ts`). Nunca edite `routeTree.gen.ts` na mão.
- Features ficam em `src/features/<nome>/{api,components,lib}`.
- Todo texto visível passa pelo i18n: adicione as chaves em `src/i18n/locales/pt-br.ts`
  **e** em `src/i18n/locales/en-us.ts` (o tipo é checado por `src/i18n/i18next.d.ts`).
- Formatação: Prettier do projeto. Rode `pnpm --filter web format` no fim de cada fase.

## Regra de arquitetura principal

`src/features/zen/` **só consome**. Ele importa hooks de `src/features/*/api` e
componentes/utilitários de `src/components` e `src/hooks`. Nenhum arquivo fora de
`features/zen` pode importar de `features/zen`. Se um widget precisar de lógica
derivada que faria sentido na feature de origem (ex.: "hábitos feitos hoje"),
reaproveite o que já existe em `features/<x>/lib` antes de criar algo novo.

Hooks já disponíveis e relevantes:

| Uso | Hook | Arquivo |
|---|---|---|
| Hábitos de hoje | `useHabitsToday` | `features/habits/api/get-habits-today.ts` |
| Lista de hábitos | `useHabits` | `features/habits/api/get-habits.ts` |
| Marcar hábito | `useCheckInHabit(habitId)` → `{ checkIn, todayEntry, isLoading, isSaving }` | `features/habits/api/use-check-in-habit.ts` |
| "Feito hoje?" | `isDoneToday(habit, todayEntry)` | `features/habits/lib/habit-progress.ts` |
| Progresso geral | `useHabitsProgressSummary` | `features/habits/api/get-habits-progress-summary.ts` |
| Obras do vault | `useWorks` (`Work.status: WorkStatus`) | `features/works/api/get-works.ts` |
| Tópicos de estudo | `useTopics` (`TopicStatus`) | `features/study/api/get-topics.ts` |
| Wishlist pendente | `usePendingWishlistSummary` | `features/purchase-wishlist/api/get-pending-wishlist-summary.ts` |
| Espera média wishlist | `useWorkAvgWishlistWait` | `features/works/api/get-work-avg-wishlist-wait.ts` |
| Tema claro/escuro | `useTheme()` → `setTheme('light'|'dark'|'system')` | `components/theme-provider.tsx` |
| localStorage | `useLocalStorage` | `hooks/use-local-storage.ts` |

Enums em `src/types/api.ts`: `HabitType`, `WorkType` (book, movie, article, course, video),
`WorkStatus` (to_consume, in_progress, completed, abandoned), `TopicStatus`.

Leia a assinatura real de cada hook antes de usar. A tabela é um mapa, não um contrato.
Use `src/routes/dashboard/index.tsx` (`CurrentStreakCard`) e
`features/habits/components/habits-missing-today.tsx` como exemplos de check-in de hábito.

---

## Fase 0: Proteção de sessão compartilhada

Hoje o `beforeLoad` de `src/routes/dashboard.tsx` garante a sessão. Extraia isso:

1. Crie `src/lib/require-session.ts` exportando `async function requireSession()`, com
   exatamente a lógica atual (`queryClient.ensureQueryData({ queryKey: ['session'], ... })`,
   `redirect` para `/login` se não houver sessão, retorna `{ session }`). Mantenha o comentário
   explicando o cache.
2. Faça `dashboard.tsx` usar `beforeLoad: requireSession`.

**Pronto quando:** `/dashboard` funciona igual a antes, e deslogado ainda redireciona para `/login`.

## Fase 1: Rota, layout e casca dos widgets

Estrutura a criar:

```
src/routes/zen.tsx
src/features/zen/
  components/
    zen-layout.tsx
    widget-shell.tsx
    zen-grid.tsx
  widgets/
    index.ts
    placeholder-widget.tsx   (temporário, remova na Fase 9)
  hooks/
  lib/
```

- `routes/zen.tsx`: `createFileRoute('/zen')` com `beforeLoad: requireSession`, renderiza
  `<ZenLayout><ZenGrid /></ZenLayout>`. Sem sidebar, sem `DashboardHeader`.
- `zen-layout.tsx`: `min-h-svh`, conteúdo centralizado vertical e horizontalmente.
  Camada de fundo `fixed inset-0 -z-10` com um gradiente suave (ex.: radial do branco para
  um azul-acinzentado bem claro, com um toque pêssego num canto). Deixe uma prop/constante
  para trocar por uma imagem depois (`/zen-bg.webp` em `public/`, **não** inclua imagem
  nenhuma, o dono vai colocar a dele). No canto superior esquerdo, um link pequeno e
  discreto "← Dashboard" para `/dashboard`.
- `widget-shell.tsx`: o card padrão. Props: `children`, `className?`, `href?` (rota interna),
  `label?` (nome acessível). Estilo: fundo `bg-card/90` + `backdrop-blur-sm`, `rounded-2xl`,
  borda de 1px bem fraca, sem sombra (ou sombra quase invisível), padding de ~16px, conteúdo
  centralizado por padrão. Se tiver `href`, mostre um ícone `ArrowUpRightIcon` pequeno no
  canto superior direito, que fica mais visível no hover/focus, usando `<Link>` do TanStack Router.
  Use `<section aria-label={label}>`.
- `widgets/index.ts`: registro tipado
  ```ts
  type ZenWidget = { id: string; Component: React.ComponentType; colSpan?: 1 | 2 | 3; rowSpan?: 1 | 2 }
  export const zenWidgets: ZenWidget[] = [...]
  ```
- `zen-grid.tsx`: `grid gap-2 grid-cols-1 sm:grid-cols-3`, `auto-rows-[9rem]` (ajuste se
  precisar), `max-w-[760px] w-full`. Aplica `col-span`/`row-span` pelo registro, com
  classes estáticas mapeadas (Tailwind não gera classes montadas em tempo de execução).
  No mobile, tudo vira `col-span-1`.
- Comece com 9 `placeholder-widget`s para validar o layout.

**Pronto quando:** `/zen` mostra uma grade 3×3 centralizada e calma, que vira 1 coluna
no mobile; deslogado redireciona.

## Fase 2: Tema "zen"

- Em `src/themes.css`, adicione `[data-color-theme="zen"]` (claro) e
  `.dark[data-color-theme="zen"]` seguindo o padrão dos temas existentes (ex.: `notion`).
  Paleta clara: fundo quase branco e quente, cards brancos, texto grafite (não preto),
  muted cinza-azulado, primary verde-azulado suave (algo como `oklch(63% 0.09 186)`),
  bordas bem fracas. O dark: azul-noite suave, não preto puro.
- Registre `'zen'` em `COLOR_THEMES` e `COLOR_THEME_LABELS` (`components/theme-provider.tsx`).
- A rota `/zen` **não** força o tema globalmente. Aplique `data-color-theme="zen"` só no
  wrapper do `ZenLayout`, para os tokens valerem dentro dele sem mudar a preferência do
  usuário no resto do app. Confira se as variáveis cascateiam dentro do wrapper; se o tema
  depender de seletor no `<html>`, escope os seletores do zen para funcionar num ancestral qualquer.
- Acrescente uma seção "Zen space" no `DESIGN.md` com tokens, raio, espaçamento e a
  regra "só consome" deste plano.

**Pronto quando:** `/zen` tem a cara clara e suave nos modos light e dark; as outras
rotas não mudaram.

## Fase 3: Widget Relógio (`clock-widget.tsx`)

- Hook `hooks/use-clock.ts`: devolve um `Date` atualizado a cada segundo via `setInterval`,
  com cleanup. Alinhe o primeiro tick ao início do próximo segundo para não "pular".
- UI: ícone `ClockIcon` fino no topo, hora grande (`text-5xl`, peso leve/médio,
  `tabular-nums`), data por extenso pequena e em muted embaixo ("segunda-feira, 15 de dez.").
  Formate com `date-fns` + locale de acordo com o idioma do i18n (`ptBR` / `enUS`).
  Respeite 24h para pt-BR e 12h para en-US.
- `colSpan: 1, rowSpan: 1`, posição central da grade.

## Fase 4: Widget Tema (`theme-widget.tsx`)

- Três botões-ícone (`SunIcon`, `MoonIcon`, `MonitorIcon`) como um `ToggleGroup` (já existe
  em `components/ui/toggle-group.tsx`), chamando `setTheme`. O atual fica destacado.
- `aria-label` traduzido em cada botão.

## Fase 5: Widget Hábitos de hoje (`habits-today-widget.tsx`)

Equivalente à "lista de tarefas" da referência.

- Dados: `useHabitsToday` (veja o formato real da resposta) e `useCheckInHabit` por linha.
- Uma linha por hábito pendente hoje: checkbox (`components/ui/checkbox.tsx`) + ícone/emoji
  do hábito + nome. Marcar chama `checkIn.checkIn({ value_boolean: true })`.
- Hábitos **numéricos** (`HabitType` diferente de BOOLEAN) não viram checkbox: mostre o
  nome com um link para `/dashboard/habits/$habitId` (o check-in numérico fica na página completa).
- Rodapé recolhível (`Collapsible`): "Concluídos (N)", listando os já feitos hoje, que podem
  ser desmarcados.
- Scroll interno (`ScrollArea`) se passar da altura.
- Estados: skeleton no carregamento; vazio → frase curta e calma ("Nada pendente hoje.");
  erro → texto discreto.
- `href="/dashboard/habits"`, `colSpan: 1, rowSpan: 2` (coluna da esquerda, ocupando as linhas 2–3)
  ou `rowSpan: 1` se ficar melhor. Escolha e justifique num comentário.

## Fase 6: Widget Humor do dia (`mood-widget.tsx`)

Equivalente à carinha sorridente.

- Calcule `ratio = feitosHoje / totalHoje` com os mesmos dados da Fase 5 (mesma query key,
  sem chamada extra). Coloque a função pura em `features/zen/lib/mood.ts`:
  `getMood(ratio): 'sad' | 'neutral' | 'content' | 'happy'` (limites 0, <0.5, <1, 1).
  Sem hábitos hoje → `'neutral'`.
- Um SVG inline simples (círculo + 2 olhos + boca), com stroke na cor `primary`.
  A boca é um `path` cuja curvatura depende do humor; anime a troca com `motion`
  (`motion.path` com `d` animado). Respeite `prefers-reduced-motion`.
- Abaixo, em muted e pequeno: "3 de 5 hábitos".
- `aria-label` descrevendo o estado.

## Fase 7: Widgets do vault

### 7a. Consumindo agora (`now-consuming-widget.tsx`)
- `useWorks`, filtre `status === WorkStatus.IN_PROGRESS`, ordene por `started_at` mais recente.
- Mostre o primeiro: ícone por `WorkType` (`BookOpenIcon`, `FilmSlateIcon`, `ArticleIcon`,
  `GraduationCapIcon`, `PlayCircleIcon`), título (até 2 linhas, `line-clamp-2`) e criador em
  muted. Se a obra tiver imagem de capa (veja o tipo `Work`), mostre pequena à esquerda.
  Se houver mais de uma, "+N" discreto.
- Vazio → "Nada em andamento."
- `href="/dashboard/vault"`.

### 7b. Decida por mim (`backlog-picker-widget.tsx`)
Equivalente ao "Decide For Me".
- `useWorks`, filtre `status === WorkStatus.TO_CONSUME`.
- Filtro opcional por tipo (`NativeSelect` ou `ToggleGroup` compacto: Todos / Livros / Filmes / …).
- Botão "Decidir por mim" sorteia um item (evite repetir o último sorteado) e mostra o
  título com uma transição curta (`motion`, fade/slide).
- Botão secundário "Começar" chama `useUpdateWork` com `status: IN_PROGRESS` e
  `started_at` = agora (confira no schema `features/works/lib/work-schema.ts` quais campos
  a atualização aceita). Depois de começar, o widget 7a atualiza pela invalidação de query
  que o hook já faz (confira).
- Backlog vazio → "Backlog vazio."

## Fase 8: Pomodoro de estudo (`pomodoro-widget.tsx`)

- `hooks/use-pomodoro.ts` com `useReducer`. Estados: `idle | running | paused`, modo
  `focus | break`. Ações: `START`, `PAUSE`, `RESET`, `SWITCH_MODE`, `TICK`. Durações padrão:
  25 min de foco / 5 min de pausa (constantes em `features/zen/lib/pomodoro.ts`).
- Conte o tempo com **timestamp de término** (`endsAt = Date.now() + restante`), não decrementando
  um contador, para não acumular atraso nem quebrar com a aba em segundo plano. O `TICK` só
  recalcula `restante = endsAt - now`.
- Ao chegar a zero: troca de modo automaticamente, fica em `idle`, e toca um som curto gerado
  com Web Audio (oscilador simples, sem arquivo) + `document.title` piscando "⏰ Pausa!" até a aba
  ganhar foco. Sem `alert()`.
- Persista modo/estado/`endsAt` com `useLocalStorage` para sobreviver a reload.
- UI: tabs Foco/Pausa no topo (ToggleGroup), `25:00` grande com `tabular-nums`, botões
  Iniciar/Pausar (`PlayIcon`/`PauseIcon`) e Reiniciar (`ArrowCounterClockwiseIcon`).
- Extra: um select compacto opcional com `useTopics` (só tópicos não concluídos, veja `TopicStatus`)
  para "estudando: X". Só exibição por enquanto; deixe `// TODO: registrar sessão na API`.
- `href="/dashboard/study"`.

## Fase 9: Notas e Wishlist

### 9a. Notas (`notes-widget.tsx`)
- `Textarea` sem borda, fundo `muted` suave, ocupando o card todo, placeholder "Escreva suas notas aqui…".
- Persistência com `useLocalStorage('zen:notes', '')`, com debounce de ~400 ms na escrita.
- Indicador sutil "salvo" que aparece e some.

### 9b. Wishlist (`wishlist-widget.tsx`)
- `usePendingWishlistSummary` (+ `useWorkAvgWishlistWait` se fizer sentido).
- Um tile simples: número grande de itens pendentes, legenda "na wishlist", e "espera média
  de X dias" em muted. Reaproveite `components/stat-tile.tsx` se encaixar no visual; senão,
  faça o seu.
- `href="/dashboard/purchase-wishlist"`.

Remova `placeholder-widget.tsx`.

## Fase 10: Layout final da grade

Disposição sugerida (desktop, 3 colunas). Ajuste se ficar melhor visualmente, mantendo
o relógio no centro:

```
┌──────────────┬──────────────┬──────────────┐
│ Consumindo   │  Pomodoro    │  Tema        │
│ agora        │              │  + Wishlist* │
├──────────────┼──────────────┼──────────────┤
│ Hábitos      │  Relógio     │ Decida por   │
│ de hoje      │              │ mim          │
├──────────────┼──────────────┼──────────────┤
│ Humor        │  Notas       │ Wishlist     │
└──────────────┴──────────────┴──────────────┘
```
*O widget de tema é pequeno. Se sobrar espaço, divida a célula ou dê à wishlist a última célula.

Mobile (1 coluna), nesta ordem: Relógio, Hábitos, Humor, Pomodoro, Consumindo agora,
Decida por mim, Notas, Wishlist, Tema. Use `order-*` ou uma ordem separada no registro.

Adicione um link para `/zen` no app: um item na `navSecondary` de `src/hooks/use-nav-routes.tsx`
com ícone `LeafIcon` e a chave i18n `routes.zen`.

## Fase 11: Acabamento

- Entrada dos widgets com `motion`: fade + leve translate-y, escalonado (~40 ms entre eles).
  Desligue com `prefers-reduced-motion`.
- Acessibilidade: foco visível em todos os controles, `aria-label` em botões só com ícone,
  contraste AA no tema zen claro e escuro, tudo navegável por teclado.
- Nenhum widget pode quebrar a grade: textos longos usam `truncate`/`line-clamp`, listas usam scroll interno.
- Cada widget isolado por um error boundary simples (`components/widget-error-boundary.tsx`
  dentro de `features/zen`), para um widget com erro não derrubar a página.

## Verificação (faça antes de declarar pronto)

1. `pnpm install` e `pnpm --filter web build`: sem erros de TypeScript.
2. `pnpm --filter web lint` e `pnpm --filter web check`: limpos.
3. Suba a API e o web (`docker-compose.yml` / `pnpm dev`, veja `README.md`), faça login e confira em `/zen`:
   - marcar/desmarcar hábito reflete no Humor e em `/dashboard/habits`;
   - "Decidir por mim" → "Começar" move a obra para "Consumindo agora";
   - pomodoro conta certo, sobrevive a reload, toca o som no fim;
   - notas persistem após reload;
   - troca de tema funciona e `/dashboard` continua com o tema do usuário;
   - layout em 375px, 768px e 1280px;
   - pt-BR e en-US sem chave de tradução faltando.
4. `/dashboard` e todas as páginas antigas estão intactas.
5. Escreva um resumo curto no PR: o que foi feito, decisões tomadas e `TODO`s deixados.
