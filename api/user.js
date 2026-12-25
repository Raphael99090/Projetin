export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Método não permitido.' });
  const username = String(req.query.username || '').trim().replace(/^@/, '');
  if (!username || username.length > 20) return res.status(400).json({ error: 'Informe um nick válido do Roblox.' });
  try {
    const upstream = await fetch('https://users.roblox.com/v1/usernames/users', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usernames: [username], excludeBannedUsers: false })
    });
    if (!upstream.ok) return res.status(upstream.status).json({ error: `Roblox não conseguiu pesquisar esse nick (HTTP ${upstream.status}).` });
    const body = await upstream.json();
    const user = body.data?.[0];
    if (!user) return res.status(404).json({ error: 'Não encontrei esse usuário. Confira o nick.' });
    res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');
    return res.status(200).json({ id: user.id, name: user.name, displayName: user.displayName });
  } catch { return res.status(502).json({ error: 'Falha ao consultar o Roblox. Tente novamente.' }); }
}