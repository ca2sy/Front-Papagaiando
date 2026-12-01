# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

## Testes

```bash
npm run lint   # eslint
npm test       # vitest + testing-library
npm run build  # confere se o build de produção fecha sem erro
```

Os testes ficam ao lado do que testam (`Componente.test.jsx`, `servico.test.js`). O workflow `.github/workflows/ci.yml` roda os três passos acima a cada push/PR na `main` — dá pra acompanhar na aba **Actions** do repositório.
