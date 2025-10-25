# Backend - Avaliação Educacional (Node.js + Supabase)


Arquivos incluídos:
- server.js - ponto de entrada
- routes/index.js - rotas principais
- controllers/* - lógica de auth, questionários e respostas
- services/* - integração com AI (placeholder) e geração de PDF
- supabaseClient.js - cliente supabase usando SERVICE_ROLE_KEY
- migration.sql - script SQL para criar tabelas no banco Supabase
- .env.example - variáveis de ambiente necessárias


## Como usar
1. Copie `.env.example` para `.env` e preencha as variáveis.
2. Rode `npm install`.
3. Aplique o `migration.sql` no seu banco Supabase (via SQL editor do Supabase).
4. Rode `npm run dev` para desenvolvimento.


## Observações importantes
- `SUPABASE_SERVICE_ROLE_KEY` é sensível. Nunca exponha no frontend.
- A função de integração com Gemini é um *placeholder*; adapte para o endpoint e formato atual da API da Google Generative.
- As rotas usam JWT simples. Em produção, considere políticas mais robustas e refresh tokens.