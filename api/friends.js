export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Método não permitido.' });
  const userId = String(req.query.userId || '');
  if (!/^\d{1,20}$/.test(userId)) return res.status(400).json({ error: 'ID de usuário inválido.' });
  try {
    const upstream = await fetch(`https://friends.roblox.com/v1/users/${userId}/friends`);
    if (!upstream.ok) return res.status(upstream.status).json({ error: `Roblox não retornou a lista de amigos (HTTP ${upstream.status}). A lista pode estar indisponível ou limitada.` });
    const body = await upstream.json();
    const data = (body.data || []).map(f => ({ id: f.id, name: f.name, displayName: f.displayName }));
    res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=120');
    return res.status(200).json({ data });
  } catch { return res.status(502).json({ error: 'Falha ao consultar a lista de amigos. Tente novamente.' }); }
}