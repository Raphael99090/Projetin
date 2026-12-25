const $ = id => document.getElementById(id);
let friends = [];
const setStatus = (message, type='') => { $('status').textContent = message; $('status').className = 'status ' + type; };
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function request(url) {
  const response = await fetch(url);
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || `Erro ${response.status}`);
  return data;
}
async function loadFriends() {
  const username = $('nick').value.trim().replace(/^@/, '');
  if (!username) return setStatus('Digite seu nick primeiro.', 'error');
  $('load').disabled = true; $('filter').disabled = true; $('filter').value = '';
  friends = []; render(); $('count').textContent = '0 amigos';
  try {
    setStatus('Procurando sua conta...');
    const user = await request(`/api/user?username=${encodeURIComponent(username)}`);
    setStatus(`Conta encontrada: ${user.name}. Carregando amizades...`);
    const result = await request(`/api/friends?userId=${encodeURIComponent(user.id)}`);
    friends = result.data || [];
    $('filter').disabled = false;
    $('count').textContent = `${friends.length} ${friends.length === 1 ? 'amigo' : 'amigos'}`;
    if (!friends.length) setStatus('Nenhuma amizade pública foi retornada para essa conta.');
    else {
      setStatus(`Carregando fotos de ${friends.length} amigos...`);
      await Promise.all(friends.map(async friend => {
        try { const avatar = await request(`/api/avatar?userId=${friend.id}`); friend.thumb = avatar.imageUrl || ''; }
        catch { friend.thumb = ''; }
      }));
      setStatus(`Pronto! ${friends.length} amizade(s) carregada(s).`, 'ok');
    }
    render();
  } catch (error) {
    setStatus(error.message || 'Não foi possível carregar. Tente novamente.', 'error');
    $('list').innerHTML = '<div class="empty"><b>Não foi possível carregar</b>Confira o nick e tente novamente mais tarde.</div>';
  } finally { $('load').disabled = false; }
}
function render() {
  const query = $('filter').value.trim().toLocaleLowerCase();
  const found = friends.filter(f => (f.name || '').toLocaleLowerCase().includes(query) || (f.displayName || '').toLocaleLowerCase().includes(query));
  $('shown').textContent = query ? `${found.length} encontrados` : '';
  if (!friends.length) return;
  if (!found.length) { $('list').innerHTML = '<div class="empty"><b>Ninguém encontrado</b>Tente outro nick ou nome de exibição.</div>'; return; }
  $('list').innerHTML = found.map(f => `<a class="friend" href="https://www.roblox.com/users/${encodeURIComponent(f.id)}/profile" target="_blank" rel="noopener"><img class="avatar" src="${esc(f.thumb)}" alt="" loading="lazy" onerror="this.style.visibility='hidden'"><div class="names"><div class="display">${esc(f.displayName || f.name)}</div><div class="username">@${esc(f.name)}</div></div><span class="arrow">›</span></a>`).join('');
}
$('load').addEventListener('click', loadFriends);
$('nick').addEventListener('keydown', event => { if (event.key === 'Enter') loadFriends(); });
$('filter').addEventListener('input', render);