# Deploy do MiraFriends SITE no Render

1. Envie o conteúdo deste ZIP para um repositório GitHub.
2. No Render, crie **New → Static Site** e conecte o repositório.
3. Configure Build Command `npm install && npm run build`.
4. Configure Publish Directory `dist`.
5. Adicione `VITE_API_URL=https://server-1-ef73.onrender.com` nas variáveis de ambiente do Static Site.
6. Em Redirects/Rewrites, adicione `/*` → `/index.html` com ação `Rewrite`.
7. Copie a origem exata do site (somente `https://seu-site.onrender.com`, sem caminho ou barra final) e inclua-a em `CORS_ORIGINS` no serviço do servidor. Separe várias origens por vírgula.

O frontend não usa `npm start`: é um site estático. O backend é outro serviço.
