# LifeQuest

App pessoal de tracker: humor do dia, hábitos com sequência, diário e planos.
Stack: Vite + React (JSX, sem TypeScript) + Tailwind CSS v4. Dados em localStorage — sem backend ainda.

## Comandos

- `npm run dev` — dev server (porta 5173+)
- `npm run build` — build de produção em `dist/`
- `npm run lint` — oxlint

## Estrutura

- `src/App.jsx` — shell do app: header + navegação por abas (Hoje, Hábitos, Diário, Planos)
- `src/pages/` — uma página por aba
- `src/lib/store.jsx` — estado global + persistência em `localStorage` (chave `lifequest:v1`)
- `src/lib/journal.js` — helpers de data (ISO, semana seg–dom, streaks, labels pt-BR)

## Convenções

- Textos de UI em pt-BR
- Datas sempre em ISO `YYYY-MM-DD` (funções em `src/lib/journal.js`)
- Ao adicionar backend depois, a camada certa é `src/lib/store.jsx` — o resto do app não deve saber onde os dados moram
