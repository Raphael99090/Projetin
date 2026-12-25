export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Método não permitido.' });
  const userId = String(req.query.userId || '');
  if (!/^\d{1,20}$/.test(userId)) return res.status(400).json({ error: 'ID de usuário inválido.' });
  try {
    const upstream = await fetch(`https://thumbnails.roblox.com/v1/users/avatar-headshot?userIds=${userId}&size=150x150&format=Png&isCircular=false`);
    if (!upstream.ok) return res.status(upstream.status).json({ error: 'Não foi possível carregar a foto.' });
    const body = await upstream.json();
    const imageUrl = body.data?.[0]?.imageUrl || '';
    res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=7200');
    return res.status(200).json({ imageUrl });
  } catch { return res.status(502).json({ error: 'Falha ao consultar a foto.' }); }
}