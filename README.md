# MiraFriends SITE

Frontend React + Vite, separado do backend e preparado para publicar como **Render Static Site**.

## Configuração do frontend

Copie `.env.example` para `.env` quando desenvolver localmente. `VITE_API_URL` aponta para a URL pública do backend em produção; em desenvolvimento, deixe-a vazia para usar o proxy local. Não coloque segredos nesse arquivo: todas as chaves privadas ficam no serviço do servidor.

## Desenvolvimento local

1. Instale Node.js 20 ou superior.
2. Execute `npm install`.
3. Inicie o backend local na porta `3000`.
4. Execute `npm run dev`.
5. Abra `http://localhost:5173`.

O proxy local envia `/api` e `/socket.io` para `http://localhost:3000`. Para outro endereço, defina `VITE_API_PROXY` no ambiente local.

## Render

Crie um serviço **Static Site** apontando para este projeto:

- Build Command: `npm install && npm run build`
- Publish Directory: `dist`
- Environment Variable: `VITE_API_URL=https://server-1-ef73.onrender.com`

A URL em `VITE_API_URL` deve ser a URL pública do MiraFriends Server, sem barra final. Depois, configure no servidor `CORS_ORIGINS` com a origem pública exata do site.

Adicione uma regra de rewrite no Render para SPA:

- Source: `/*`
- Destination: `/index.html`
- Action: `Rewrite`

## Identidade visual

O tema ativo é derivado do Miraculous selecionado no perfil. O modo escuro usa a cor forte do conjunto; o modo claro utiliza sua cor pastel. A seleção inicial apresenta o portador original, as imagens decorativas e a identidade visual do Miraculous escolhido. A interface mantém as telas existentes e aplica a cor própria de cada Miraculous; não existe uma etapa de transformação sobreposta.

A estrutura das telas segue as referências enviadas: feed vertical, Stories horizontais, navegação inferior no celular, perfil em grade, exploração visual de vídeos e área de conversas.

## MiraADM: primeira ativação

A conta normal precisa ser promovida a administradora uma única vez. No serviço do servidor do Render, configure `ADMIN_BOOTSTRAP_TOKEN` com um segredo próprio. Faça login no MiraFriends, toque sete vezes no título MiraFriends, abra “Primeira ativação de administrador” e informe esse token. Em seguida, crie sua senha exclusiva do MiraADM com pelo menos 10 caracteres. Depois da ativação, remova `ADMIN_BOOTSTRAP_TOKEN` das variáveis do Render. Para entrar novamente, faça login, toque sete vezes no título MiraFriends e informe a senha do MiraADM. A senha é definida pelo proprietário no primeiro acesso; não existe senha padrão neste frontend.

## Conta sentimonstro

Uma conta sentimonstro é um perfil temporário vinculado à conta humana que possui o Miraculous do Pavão. O criador pode alternar entre os perfis e dispensar o sentimonstro. O perfil sentimonstro não possui senha nem login independente.

### Lives

A área **Ao vivo** permite iniciar transmissões com câmera, compartilhamento de tela ou apenas áudio. Inclui comentários, reações e convites de colaboração, sem presentes virtuais. A transmissão depende de HTTPS, permissões do navegador e conectividade WebRTC; redes restritivas podem exigir TURN. O projeto oferece transmissão em tempo real, não gravação/arquivo automático das lives.

## Recursos que dependem de configuração externa

- Chamadas WebRTC exigem HTTPS e permissão de microfone/câmera. O projeto usa STUN público; para redes restritivas, configure TURN no backend.
- Mirax e Kwamis precisam de um provedor de IA configurado no backend. As chaves nunca são colocadas no site.
- Cadastro e login não exigem e-mail. A senha pode ser alterada nas configurações informando a senha atual; não há recuperação automática por e-mail.

## Login sem e-mail
O cadastro solicita nome de exibição, username e senha. O login aceita username ou MiraCode. Não há campo de e-mail ou fluxo de recuperação por e-mail; para trocar a senha, use Configurações enquanto ainda tem acesso à conta.

## Configuração do frontend
Copie `.env.example` para `.env` e defina `VITE_API_URL` com a URL pública do MiraFriends SERVER no Render. Não coloque tokens, chaves ou credenciais privadas do servidor neste arquivo.

### Reino dos Kwamis

Cada região permite registrar visitas e interações (examinar, ler registros, coletar, conversar e resolver enigmas). O histórico pessoal é carregado do backend e salvo no PostgreSQL. A disponibilidade depende da aplicação da migração `migration-003.sql` no servidor.
