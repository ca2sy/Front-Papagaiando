# Papagaiando — Frontend

Aplicação web de **Comunicação Aumentativa e Alternativa (CAA)**. O Papagaiando ajuda pessoas com dificuldade de fala a se comunicar tocando em botões com imagens e áudio. Os botões são organizados em categorias, como alimentação, emoções e rotina.

Este repositório contém a interface web: login, seleção de perfis, navegação pelas categorias e botões, gerenciamento do conteúdo e reprodução de áudio. Os dados e as regras de negócio são fornecidos pela [API do Papagaiando](https://github.com/ca2sy/Back-Node-Papagaiando); imagens e áudios enviados pelo usuário são armazenados no Supabase Storage.

## O que o aplicativo oferece

- Cadastro, login e gerenciamento da conta.
- Criação e edição de perfis para diferentes pessoas que usam o aplicativo.
- Navegação por categorias e botões de comunicação, com reprodução de áudio ao tocar em um botão.
- Gravação de áudio pelo microfone ou envio de um arquivo de áudio.
- Envio de imagens para os botões e categorias.
- Favoritos para acesso rápido aos botões mais usados.
- Criação, edição, restauração e remoção de categorias e botões, conforme as permissões e regras da API.
- Tutoriais guiados nas telas principais e nos formulários de edição.

## Conceitos do sistema

- **Conta:** autentica o responsável e reúne os perfis.
- **Perfil:** representa uma pessoa que usa o aplicativo e mantém seu próprio conteúdo e favoritos.
- **Categoria:** organiza os botões por assunto.
- **Botão:** uma mensagem de comunicação com nome, imagem e áudio.
- **Conteúdo padrão e personalizado:** a API determina quais itens são compartilhados e quais pertencem a um perfil. Alterações em conteúdo padrão são específicas do perfil.

## Tecnologias

| Tecnologia | Uso |
| --- | --- |
| React 19 | Interface e componentes |
| Vite 7 | Servidor de desenvolvimento e build |
| React Router | Navegação entre as telas |
| Tailwind CSS 4 | Estilos |
| Supabase Storage | Armazenamento de imagens e áudios |
| Vitest, Testing Library e jsdom | Testes automatizados da interface |
| ESLint | Análise estática do código |

## Estrutura do projeto

```text
.
├── .github/workflows/  automação de lint, testes e build no GitHub Actions
├── public/             arquivos públicos servidos pelo Vite
├── src/
│   ├── assets/          imagens incluídas no frontend
│   ├── components/      componentes reutilizáveis e seus testes
│   ├── hooks/           hooks, incluindo controle de reprodução de áudio
│   ├── pages/           telas de conta, perfil, categorias e botões
│   ├── services/        integração com API, Supabase, cache e favoritos
│   ├── App.jsx          componente raiz
│   ├── main.jsx         montagem da aplicação e rotas
│   └── setupTests.js    configuração do ambiente de testes
├── index.html           documento HTML de entrada
├── vite.config.js       configuração do Vite e do Vitest
└── package.json         dependências e comandos do projeto
```

## Requisitos

- Node.js 20.19 ou superior, ou 22.12 ou superior (requisito do Vite 7).
- npm, incluído na instalação do Node.js.
- Navegador moderno. Para gravar áudio, permita o acesso ao microfone.

## Como rodar localmente

Instale as dependências:

```bash
npm ci
```

Inicie o servidor de desenvolvimento:

```bash
npm run dev
```

Abra no navegador o endereço exibido pelo Vite, normalmente `http://localhost:5173`.

O frontend precisa que a API esteja rodando e acessível. Por padrão, usa `http://localhost:3000`. Para apontar para outra instância, crie `.env.local` na raiz:

```env
VITE_API_URL=http://localhost:3000
```

Troque o valor pelo endereço-base da API e reinicie o Vite depois de alterar o arquivo. Consulte o README do [backend](https://github.com/ca2sy/Back-Node-Papagaiando) para instruções sobre banco, variáveis de ambiente e inicialização da API.

### Supabase Storage

O frontend envia imagens e áudios para os buckets `papagaiando-imagens` e `papagaiando-audios`. A integração está em `src/services/supabase.js`; o projeto Supabase e os buckets precisam estar disponíveis e configurados para upload e leitura pública dos arquivos. A variável `VITE_API_URL` configura somente a API e não altera essa integração.

## Comandos

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Inicia o servidor de desenvolvimento com atualização automática. |
| `npm run build` | Gera a versão de produção em `dist/`. |
| `npm run preview` | Serve localmente a versão gerada em `dist/`. |
| `npm run lint` | Executa o ESLint no projeto. |
| `npm test` | Executa a suíte automatizada uma vez. |
| `npm run test:watch` | Executa os testes em modo de observação. |

## Testes e integração contínua

Os testes usam **Vitest**, **React Testing Library** e **jsdom**. Eles exercitam comportamentos do frontend sem exigir uma API ou um banco reais:

- **Cache (`src/services/cache.test.js`):** leitura e gravação no `localStorage`, prefixo das chaves, limpeza seletiva e tratamento de conteúdo inválido.
- **Reprodução de áudio (`src/hooks/useAudioPlayback.test.js` e `src/components/BotaoFala.test.jsx`):** pré-carregamento, prevenção de reproduções simultâneas e estados de carregamento/reprodução.
- **Tutorial, menu e proteção por senha (`src/components/TutorialGuiado.test.jsx`, `src/components/HeaderPerfil.test.jsx` e `src/pages/Perfil/MeusPerfis.test.jsx`):** abertura, conclusão e retomada do tutorial; menu; pedido de senha para trocar de perfil, sair da conta, gerenciar perfis e editar um perfil.
- **Componentes de navegação e conteúdo (`src/components/BotaoVoltar.test.jsx` e `src/components/TituloSecao.test.jsx`):** texto, interação e estado desabilitado do botão voltar; título, subtítulo e nível do cabeçalho.

Para executar localmente:

```bash
npm run lint
npm test
npm run build
```

O workflow `.github/workflows/ci.yml` executa lint, testes e build em cada push e pull request direcionado à branch `main`, usando Node.js 22. Os resultados podem ser acompanhados na aba **Actions** do GitHub. A suíte atual é focada no frontend; ela não substitui testes de integração com a API ou com o Supabase.

## Guia de uso

### Primeiro acesso

1. Entre com sua conta. Se ainda não tiver uma, escolha **Criar conta**.
2. Na tela de perfis, escolha um perfil existente ou crie um novo com nome e imagem.
3. Abra o perfil para ver as categorias. Use o menu lateral para criar uma categoria ou um botão.
4. Abra uma categoria e escolha **Novo botão** para criar uma mensagem nela. O formulário permite informar nome, categoria, imagem e áudio.
5. Para gravar um áudio, escolha **Iniciar gravação**, permita o acesso ao microfone e, ao terminar, selecione **Parar gravação**. Também é possível enviar um arquivo de áudio.
6. Salve o botão e toque nele na categoria para reproduzir a mensagem.

### Uso e gerenciamento

- Toque no coração ao lado de um botão para adicioná-lo ou removê-lo dos favoritos. Os favoritos aparecem na tela de categorias.
- Enquanto um áudio carrega ou toca, a interface indica o estado e bloqueia temporariamente os outros botões para evitar sobreposição.
- Para editar ou remover itens, escolha **Editar categorias** ou **Editar botões** no menu e selecione o item desejado.
- O menu também permite criar categorias e botões, editar o perfil atual ou trocar de perfil.
- O tutorial guiado aparece na primeira visita às telas principais e aos formulários de edição. Use **Próximo** e **Anterior** para navegar, **Pular tutorial** para fechar ou **Tutorial** no menu para revê-lo. O progresso é guardado por perfil e tela neste navegador.
