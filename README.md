# Roblox Friend Search

Busca amigos de uma conta Roblox pelo username, com filtro local por username e display name.

## Publicar grátis no Vercel

1. Abra https://vercel.com/new e importe este repositório.
2. Mantenha as configurações padrão e clique em Deploy.
3. Abra o endereço `.vercel.app` gerado.

Não precisa configurar variáveis de ambiente, token, senha ou cookie.

## Como funciona

- `/api/user` resolve um username para o ID público da conta.
- `/api/friends` consulta a lista pública de amizades.
- `/api/avatar` busca a miniatura do avatar.
- `app.js` filtra os amigos carregados no próprio navegador.

## Observações

- O projeto não faz login nem acessa dados privados.
- A lista só pode ser consultada quando o Roblox disponibiliza os dados publicamente.
- O Roblox pode aplicar limites temporários (HTTP 429) ou alterar suas APIs.
- O plano gratuito do Vercel tem limites de uso; não é ilimitado.
