# Architecture and Rendering Review

## Executive summary

The project has a solid domain foundation: card data is separated by set, game rules are mostly isolated in engine modules, and the `UiAdapter` keeps many effects independent from React. The main long-term risks are the mutable game state, global ability registries, large UI components, and a responsive layout built from many fixed/absolute positioning exceptions.

Before a major mobile redesign, stabilize the state/prompt architecture and create a clearer board view-model layer.

## Strengths

- Card data is organized by expansion and card type.
- The engine is separated from the visual layer through `UiAdapter`.
- Special mechanics are already split into focused modules such as `charge`, `patrol`, `kungFu`, `fatefulResurrection`, and `tacticReturn`.
- `CardInstance` is separate from `CardData`, allowing copies, ascension, and `instanceOverrides`.
- Setup is configurable through `GameSetup` and setup rules.
- Card zoom, keyword tooltips, reveal prompts, capture/rescue prompts, and card-choice prompts are already reusable concepts.

## Architectural risks

### Mutable `GameState`

`useGame.ts` stores one mutable `GameState` object and forces React renders with a version counter. Engine functions mutate the object directly. This works, but makes undo, replay, deterministic testing, concurrent actions, and React consistency harder.

Recommended direction:

- introduce domain commands and state transitions,
- gradually move toward a reducer or dedicated game store,
- keep selectors separate from mutations,
- add an action lock so the player cannot start two async actions at once.

### Prompt handling

`useGame` keeps one resolver per prompt type (`resolveCardRef`, `resolveOptionRef`, etc.). A nested or overlapping prompt can overwrite an active resolver.

Recommended direction: use a prompt queue with one active prompt and an explicit continuation/resolution mechanism.

### Global ability registries

Set imports register abilities into global `Map` instances. This is convenient, but registry lifetime and import order are global. It can create test leakage, hot-reload surprises, and ambiguity about which rules belong to the active game.

Recommended direction: build a rule registry per game from the active sets.

### Large components

`GameScreen.tsx` is roughly 737 lines and currently combines layout, selectors, action wiring, prompts, piles, stats, debug tools, and game-over UI. `SetupMenu.tsx` is also large.

Recommended board split:

```text
GameScreen
├── GameShell
│   ├── TopBar
│   ├── BoardLayout
│   │   ├── MastermindArea
│   │   ├── CityArea
│   │   ├── VillainDeckArea
│   │   ├── HQArea
│   │   └── PlayerArea
│   ├── HandDock
│   ├── ResourceDock
│   └── PromptLayer
```

## Rendering review

### Current strengths

- `CardView` is reused across board cards, piles, prompts, and zoom views.
- Touch long-press behavior exists for card zoom.
- Modal prompts are centralized enough to be reused by engine effects.
- The UI already distinguishes desktop, coarse pointer, mobile, and short landscape layouts.

### Current risks

- The main board uses a mixture of fixed card widths, flex wrapping, fixed panels, and absolute positioning.
- Additional Masterminds use an absolute rail outside the main layout. Six cards, zooming, or narrow screens can cause overlap and clipping.
- The hand, stats panel, piles panel, and several controls are fixed to the viewport and can compete for space on mobile.
- Cards use fixed widths (`120px` desktop and `80px` mobile) instead of a shared responsive sizing system.
- Hover is still important for some interactions, although hover does not exist on touch devices.
- `App.tsx` attempts fullscreen and landscape locking on mobile. The layout should remain usable when either operation is denied.
- `GameScreen` re-renders broadly after every action because the whole mutable state is exposed through one component.
- `src/engine/CardView.tsx` appears to be a separate/legacy card renderer while the active UI uses `src/components/CardView.tsx`; this should be confirmed and either unified or removed.

## Recommended rendering foundation

Create a small layout token system:

```css
:root {
  --card-width: 120px;
  --card-gap: 12px;
  --board-gap: 24px;
}
```

All card, pile, city, HQ, and rail components should use those tokens. The board should have explicit layout modes rather than accumulating breakpoint exceptions:

- wide desktop,
- compact desktop/tablet,
- phone landscape,
- phone portrait.

The additional Mastermind area should become a normal `MastermindRail` component. On mobile it should use horizontal scrolling rather than positioning cards outside the parent layout.

## Domain model improvements

The current state has many parallel arrays and special-purpose fields (`escaped`, `escapedBystanders`, `captives`, `attachedCards`, `mastermindTactics`, and others). This is workable but makes rendering and rules increasingly conditional.

Long term, introduce typed zone/pile selectors and view models:

```text
engine/selectors/
├── boardSelectors.ts
├── mastermindSelectors.ts
├── citySelectors.ts
├── pileSelectors.ts
└── playerSelectors.ts
```

Components should consume view models instead of interpreting the entire `GameState` directly.

## Tooling and quality

- `npx tsc --noEmit` passes.
- There is no mature automated test suite in the project; the current headless checks are useful smoke tests but should grow into scenario tests.
- ESLint currently reports 35 errors and 1 warning. Main categories are unused imports, React hook purity/immutability warnings, impure calls in setup code, and unnecessary escapes in the keyword glossary.

## Priorities

### P0 — before major mobile work

1. Add an action lock for async player actions.
2. Replace single prompt resolvers with a prompt queue.
3. Create selectors/view models for board rendering.
4. Split `GameScreen.tsx` into board-area components.
5. Introduce shared card/layout sizing tokens.
6. Make the game usable without fullscreen or forced orientation.

### P1 — after the foundation

1. Move ability registration into a per-game registry.
2. Unify pile/zone representation and selectors.
3. Replace important string IDs with typed constants or discriminated types.
4. Remove or consolidate the legacy `engine/CardView.tsx` if unused.
5. Expand headless smoke tests into deterministic scenario tests.
6. Bring ESLint to zero errors before larger refactors.

## Final recommendation

Do not start the mobile redesign by changing card sizes and media queries alone. First stabilize action/prompt flow and extract a board view-model layer. Then the mobile UI can be redesigned around a predictable set of zones and rails instead of reproducing the current collection of fixed-position exceptions.
