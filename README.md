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

## Tutorial de uso

### O que cada parte faz

- **Conta:** permite entrar ou criar uma conta. A conta guarda os perfis e protege as ações de gerenciamento.
- **Perfis:** representam as pessoas que vão se comunicar. Cada perfil tem suas próprias categorias e botões.
- **Categorias:** organizam os assuntos, como “Alimentação”, “Animais” ou “Rotina”.
- **Botões:** cada botão tem uma imagem e pode ter um áudio gravado ou enviado. Toque nele para reproduzir a mensagem.
- **Favoritos:** o coração adiciona ou remove um botão dos favoritos, que aparecem no alto da tela de categorias.
- **Menu:** reúne as opções de criação e edição, edição do perfil e troca de perfil.

### Primeiro acesso

1. Na tela inicial, entre com sua conta. Se ainda não tiver uma, escolha **Criar conta** e preencha o formulário.
2. Na tela **Quem vai se comunicar?**, escolha um perfil existente ou selecione **Criar perfil**. Informe o nome e escolha uma imagem.
3. Abra o perfil para ver as categorias. Para começar uma coleção nova, use o menu e escolha **Criar categoria**; informe um nome e selecione uma imagem.
4. Abra a categoria e escolha **Novo botão**. Preencha o nome, selecione a categoria, escolha uma imagem e adicione um áudio.
5. Para gravar, escolha **Iniciar gravação**, permita o acesso ao microfone e, ao terminar, selecione **Parar gravação**. Para usar um áudio pronto, escolha **Enviar arquivo de áudio**. Salve o botão.
6. Volte à categoria e toque no botão para ouvir a mensagem. Enquanto o áudio carrega ou toca, o botão mostra o estado atual e os outros ficam temporariamente desabilitados para evitar reproduções sobrepostas.

### Gerenciar o conteúdo

- Toque no coração ao lado de um botão para adicioná-lo aos favoritos. Na tela de categorias, toque em um favorito para reproduzi-lo.
- No menu, escolha **Editar categorias** ou **Editar botões**. Confirme a senha da conta se solicitado e selecione o item que deseja alterar.
- Use **Novo botão** ou **Criar categoria** para adicionar conteúdo. Para editar seu próprio perfil, escolha **Editar perfil** no menu.
- Na tela de perfis, **Gerenciar perfis** permite editar ou excluir perfis. A exclusão de um perfil também remove os dados associados e não pode ser desfeita.
- Use **Trocar de perfil** no menu para voltar à lista de perfis, ou **Sair da conta** para encerrar a sessão.

### Guia interativo

Na primeira visita às telas de categorias, botões e formulários de edição de cada perfil, o app abre um guia com foco circular nos controles importantes. O guia abre o menu para explicar as opções e acompanha os formulários de edição de perfil, categoria e botão. Use **Próximo** e **Anterior** para navegar, ou **Pular tutorial** para fechar. O botão **Tutorial** permite rever o guia depois. O progresso é guardado separadamente por perfil e por tela neste navegador.
