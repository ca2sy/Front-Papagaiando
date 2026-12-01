# Papagaiando — Frontend

Aplicação web de comunicação com perfis personalizados, categorias e botões com imagens e áudios. O frontend permite criar e editar esses conteúdos e usa uma API para autenticação e dados, além do Supabase Storage para arquivos.

## Requisitos

- [Node.js](https://nodejs.org/) 20.19 ou superior, ou 22.12 ou superior (requisito do Vite 7).
- npm, incluído na instalação do Node.js.
- Navegador moderno. Para gravar áudio, permita o acesso ao microfone.

Não é necessário instalar React, Vite ou outras dependências globalmente: elas são instaladas pelo npm a partir do projeto.

## Instalação e execução

No terminal, entre na pasta do projeto e instale as dependências:

```bash
npm ci
```

Inicie o servidor local:

```bash
npm run dev
```

Abra no navegador o endereço exibido pelo Vite (normalmente `http://localhost:5173`).

## Configuração da API

O frontend usa `VITE_API_URL` como endereço-base da API. Se a variável não estiver definida, o padrão é `http://localhost:3000`. Para usar outra instância local ou remota, crie um arquivo `.env.local` na raiz:

```env
VITE_API_URL=http://localhost:3000
```

Substitua o valor pelo endereço da API desejada. Reinicie o servidor Vite após alterar essa configuração. Este repositório contém apenas o frontend; para login, cadastro e gerenciamento de perfis, a API precisa estar disponível no endereço configurado.

## Supabase e arquivos

O projeto também usa o Supabase Storage para imagens e áudios. A conexão está configurada em `src/services/supabase.js`; os buckets usados pelo código são `papagaiando-imagens` e `papagaiando-audios`. A API do Supabase deve estar acessível e esses buckets precisam estar configurados no projeto Supabase. Configurar `VITE_API_URL` não substitui essa dependência.

## Comandos

| Comando | Descrição |
| --- | --- |
| `npm run dev` | Inicia o servidor de desenvolvimento com atualização automática. |
| `npm run build` | Gera a versão de produção em `dist/`. |
| `npm run preview` | Serve localmente a versão gerada em `dist/`. |
| `npm run lint` | Executa o ESLint. |

## Tecnologias

React 19, Vite 7, React Router, Tailwind CSS 4, Supabase e Axios.

## Testes

```bash
npm run lint   # eslint
npm test       # vitest + testing-library
npm run build  # confere se o build de produção fecha sem erro
```

Os testes ficam ao lado do que testam (`Componente.test.jsx`, `servico.test.js`). O workflow `.github/workflows/ci.yml` roda os três passos acima a cada push/PR na `main` - dá pra acompanhar na aba **Actions** do repositório.
