/* MODO DEV: só existe no site de teste. Este arquivo NUNCA entra no pacote nem no servidor de produção.
   Cada comando vira uma ação "dev" gravada na Partida; o servidor de teste importa este mesmo arquivo, repete e guarda na conta.
   O servidor só aceita a ação das contas da lista dele (banco/funcao/gerar.py). Mudou este arquivo: reinstalar a função no teste. */
(function () {
'use strict';
/* ---------- Regras: iguais na página e no servidor de teste ---------- */
{
  const R = typeof window === 'undefined' ? globalThis : window, H = R.HuntMotor, M = R.PvPMotor, int = (v, a, b) => Number.isInteger(v) && v >= a && v <= b, seis = (l, a, b) => Array.isArray(l) && l.length === 6 && l.every(v => int(v, a, b));
  const bonito = p => p && int(p.n, 1, 1e6) && int(p.nv, 1, 200000) && int(p.q, 800, 1800) && int(p.pot, 1, 5) && typeof p.shiny === 'boolean' && seis(p.iv, 1, 32) && seis(p.ref, 0, 100) && p.ref[5] === 0;
  const PEDRAS = [...new Set(Object.values(H.PEDRA))], CONFERE = {
    item: d => Object.hasOwn(H.ITENS, d.k) && int(d.q, 1, 9999), tudo: d => d.k === 'itens' || d.k === 'pedras', ouro: d => int(d.v, 0, 1e12), treinador: d => int(d.nv, 1, 200000), curar: () => true,
    bici: () => true, area: d => ['aoe', 'aoe2', 'frag'].includes(d.q), tempo: d => int(d.min, 1, 20),
    pk: d => bonito(d.p) && int(d.alvo, -1, 20000) && int(d.qtd, 1, 50) && ['time', 'depot', 'col'].includes(d.onde) && typeof d.tr === 'boolean'
  };
  const conferir = d => !!d && typeof d === 'object' && typeof d.t === 'string' && Object.hasOwn(CONFERE, d.t) && !!CONFERE[d.t](d);
  function fazer(d) {                     // this = o Jogo
    const S = this.S, soma = (o, k, q) => { o[k] = Math.min(1e9, (o[k] || 0) + q); };
    if (d.t === 'item') soma(S.itens, d.k, d.q); else if (d.t === 'tudo') { if (d.k === 'itens') for (const k in H.ITENS) soma(S.itens, k, 1000); else for (const k of PEDRAS) soma(S.pedras, k, 1e5); }
    else if (d.t === 'ouro') S.ouro = d.v; else if (d.t === 'treinador') S.xp = H.xpTotal(d.nv); else if (d.t === 'curar') for (const p of S.time) { p.hp = 1e15; this.st(p); } else if (d.t === 'bici') { for (const r in H.BICICLETAS) S.itens[H.kb(r)] = 1; this.esperaBici = 0; }
    else if (d.t === 'area') { if (d.q === 'aoe') this.p.aoe = true; else if (d.q === 'frag') soma(S.itens, 'aoefrag', 10); else { const p = [...S.time, ...S.depot].find(p => p.ini); if (!p) return 'Inicial não encontrado.'; p.ab = Math.max(p.ab, H.AOE.abates - 1); } }
    else if (d.t === 'tempo') { const e = this.emit; this.emit = () => {}; try { for (let i = d.min * 60000 / H.DT; i > 0; i--) H.Jogo.prototype.tick.call(this); } finally { this.emit = e; } }
    else if (d.t === 'pk') { const e = this.cat.por[d.p.n], q = d.p; if (!e) return 'Essa espécie não existe.'; const base = () => ({n: e.n, xp: H.xpTotal(q.nv), q: q.q / 1000, pot: q.pot, shiny: q.shiny && M.temShiny(e), iv: [...q.iv], ref: [...q.ref], vb: e.preco || 0, hp: 1e15, cd: {}}), id = () => 'dev' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
      if (d.alvo >= 0) { const p = [...S.time, ...S.depot][d.alvo]; if (!p) return 'Pokémon não encontrado.'; const antes = p.id; Object.assign(p, base(), {id: id()}); if (S.lider === antes) S.lider = p.id; this.st(p); S.dex[p.n] ??= [0, 0]; if (d.tr && !p.ini && this.nivelT < q.nv - 5) S.xp = H.xpTotal(q.nv - 5); return p.id; }   // nome novo: o banco não deixa trocar IV e qualidade de quem já nasceu
      for (let i = 0; i < d.qtd; i++) { const time = d.onde === 'time' && S.time.length < H.TIME, col = d.onde === 'col'; if (!time && this.guardados(col).length >= 5000) return 'Não cabe mais nenhum.'; const x = Object.assign(base(), {id: id(), ini: false, ab: 0, col: col ? 0 : null}); this.st(x); S[time ? 'time' : 'depot'].push(x); (S.dex[x.n] ??= [0, 0])[1]++; }
      if (d.tr && this.nivelT < q.nv - 5) S.xp = H.xpTotal(q.nv - 5); }
    return '';
  }
  const registrar = () => { if (R.Partida && !('dev' in R.Partida.prototype)) R.Partida.acrescentar('dev', 1, conferir, fazer); }; registrar();
  R.ModoDev = {fazer, conferir, registrar,
    /* o servidor de teste chama antes de repetir: só as contas da lista, e no máximo 40 minutos adiantados por pedido */
    recusa(contas, conta, p) { const l = (Array.isArray(p?.trechos) ? p.trechos : []).flatMap(t => Array.isArray(t?.acoes) ? t.acoes : []).filter(a => Array.isArray(a) && a[1] === 'dev'); return !!l.length && (!contas.includes(conta) || l.reduce((s, a) => s + (a[2]?.t === 'tempo' ? +a[2].min || 99 : 0), 0) > 40); }};
}
if (typeof document === 'undefined') return;
/* ---------- Tela ---------- */
const CH = 'ps-hunt-modo-dev', ST = ['HP', 'ATK', 'DEF', 'SP.ATK', 'SP.DEF', 'SPD'], NV_MAX = 200000;
const ler = () => { try { return JSON.parse(localStorage.getItem(CH)) || {}; } catch (e) { return {}; } }, cfg = Object.assign({gratis: true}, ler()), guarda = () => { try { localStorage.setItem(CH, JSON.stringify({gratis: cfg.gratis})); } catch (e) { /* sem armazenamento */ } };
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), nf = (v, d) => Number(v).toLocaleString('pt-BR', {minimumFractionDigits: d || 0, maximumFractionDigits: d || 0}), tira = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const lim = (v, a, b, d) => { v = Number(String(v).replace(',', '.')); return Number.isFinite(v) && v !== 0 ? Math.max(a, Math.min(b, v)) : d; };
let horaT = ''; const horaCerta = window.HuntCenario.hora;
let G, F = null, busca = '', pagina = 'criar';
const padrao = n => ({alvo: '', n, nivel: 100, q: 1.8, pot: 5, shiny: false, iv: Array(6).fill(32), ref: [0, 0, 0, 0, 0, 0], onde: 'time', treinador: true, qtd: 1});
const css = `.dv-b{background:linear-gradient(#37c08a,#1b7f58)!important;color:#fff!important}.dv-g{display:grid;gap:16px;grid-template-columns:270px minmax(0,1fr)}.dv-l{display:grid;gap:4px;height:430px;overflow-y:auto;align-content:start;scrollbar-width:thin}.dv-l button{display:grid;grid-template-columns:44px minmax(0,1fr);gap:8px;align-items:center;text-align:start;background:var(--well);border:2px solid var(--ln);border-radius:8px;padding:2px 8px 2px 2px}.dv-l button[aria-pressed=true]{border-color:var(--gold)}.dv-l small{color:var(--dim);display:block}.dv-f{display:grid;gap:12px;align-content:start}.dv-f label,.dv-t label{display:grid;gap:4px;font-size:13px;color:var(--dim)}.dv-3{display:grid;gap:10px;grid-template-columns:repeat(4,minmax(0,1fr))}.dv-6{display:grid;gap:6px 10px;grid-template-columns:auto repeat(6,minmax(0,1fr));align-items:center;font-size:13px;color:var(--dim);text-align:center}.dv-6 input{text-align:center;padding:0 4px!important}.dv-6 b{color:var(--ink);font-size:15px}.dv-c{display:flex!important;grid-auto-flow:column;align-items:center;gap:8px!important;font-size:14px!important;color:var(--ink)!important}.dv-c input{width:20px;height:20px;accent-color:var(--gold)}.dv-t{display:grid;gap:14px;grid-template-columns:repeat(auto-fit,minmax(270px,1fr))}.dv-t section{background:#0000002e;border-radius:11px;padding:14px;display:grid;gap:10px;align-content:start}.dv-n{background:#0000003b;border-radius:10px;padding:10px 12px;display:flex;flex-wrap:wrap;gap:6px 18px;font-size:14px}`;
const campo = (k, t, v, x) => `<label>${t}<input data-c="${k}" inputmode="decimal" value="${v}" ${x || ''}></label>`;
function valores() {               // do formulário para um pokémon dentro dos limites do jogo
  const e = G.cat.por[F.n]; return {n: e.n, xp: G.H.xpTotal(Math.round(lim(F.nivel, 1, NV_MAX, 1))), q: Math.round(lim(F.q, .8, 1.8, 1) * 1000) / 1000, pot: Math.round(lim(F.pot, 1, 5, 1)), shiny: !!F.shiny && G.M.temShiny(e), iv: F.iv.map(v => Math.round(lim(v, 1, 32, 1))), ref: F.ref.map((v, i) => i < 5 ? Math.round(lim(v, 0, 100, 0)) : 0)};
}
function resumo() { const e = G.cat.por[F.n], p = valores(), nv = G.H.nivel(p.xp), s = G.M.stats(e, p, nv), n = G.H.nota(e, p); return `<b>${p.shiny ? 'Shiny ' : ''}${esc(e.nome)} Nv ${nf(nv)}</b><span>Nota <b>${n == null ? 'INESTIMÁVEL (lendário)' : nf(n, 3)}</b></span><span>IV <b>${G.M.soma(p.iv)}</b>/192</span><span>Vida <b>${nf(G.M.hpCombate(s[0]))}</b></span>${ST.slice(1).map((t, i) => `<span>${t} <b>${nf(s[i + 1])}</b></span>`).join('')}`; }
function lista() { const t = tira(busca), l = G.DEX.dados.filter(d => !t || tira(d.nome).includes(t) || String(d.n) === t); return l.slice(0, 60).map(d => `<button data-n="${d.n}" aria-pressed="${d.n === F.n}"><span class="hu-s">${G.DEX.sprite(d)}</span><span>${esc(d.nome)}<small>nº ${d.n}</small></span></button>`).join('') + (l.length > 60 ? `<p class="hu-nt">Mais ${nf(l.length - 60)}. Digite o nome para achar.</p>` : l.length ? '' : '<p class="hu-nt">Nenhum pokémon com esse nome.</p>'); }
/* faz agora na página e já manda para a conta */
let manda = 0;
function dev(d, silencio) { const {J} = G, m = J.dev ? J.dev(d) : window.ModoDev.fazer.call(J, d); G.atualizar(); G.salvar(); if (G.conta) { clearTimeout(manda); manda = setTimeout(() => window.Conta?.enviar?.(), silencio ? 1500 : 300); } return m; }
function aplicar() {
  const {S, J, H} = G, p = valores(), nv = H.nivel(p.xp), alvo = F.alvo ? [...S.time, ...S.depot].findIndex(x => x.id === F.alvo) : -1, cabe = H.TIME - S.time.length, qtd = Math.round(lim(F.qtd, 1, 50, 1));
  Object.assign(F, {nivel: nv, q: p.q, pot: p.pot, iv: [...p.iv], ref: [...p.ref]});   // o formulário passa a mostrar o que valeu
  const m = dev({t: 'pk', alvo, p: {n: p.n, nv, q: Math.round(p.q * 1000), pot: p.pot, shiny: p.shiny, iv: p.iv, ref: p.ref}, onde: F.onde, qtd, tr: F.treinador});
  if (alvo >= 0) { if (J.achar(m)) { F.alvo = m; G.aviso('Alterações salvas', '#8dff9a'); } else G.aviso(m, '#ff9a3c'); } else if (m) G.aviso(m, '#ff9a3c');
  else G.aviso(F.onde === 'time' && cabe < qtd ? `Criado. A equipe encheu: ${qtd - Math.max(0, cabe)} no Depot.` : F.onde === 'time' ? 'Criado e já está na equipe' : F.onde === 'col' ? 'Criado e guardado na Coleção' : 'Criado e guardado no Depot', '#8dff9a');
}
function abrir() {
  const {S, H, cat} = G; F ??= padrao(S.time[0].n); if (F.alvo && !G.J.achar(F.alvo)) F.alvo = ''; const e = cat.por[F.n], sh = G.M.temShiny(e); let h = `<div class="hu-ab"><button class="b ${pagina === 'criar' ? '' : 'off'}" data-p="criar">Criar ou editar pokémon</button><button class="b ${pagina === 'itens' ? '' : 'off'}" data-p="itens">Compras, treinador e tempo</button></div>`;
  if (pagina === 'criar') { const todos = [...S.time, ...S.depot].slice(0, 200);
    h += `<div class="dv-g"><div class="dv-f"><input type="search" data-q placeholder="Buscar por nome ou número" aria-label="Buscar pokémon" value="${esc(busca)}"><div class="dv-l">${lista()}</div></div><div class="dv-f">
      <label>O que fazer<select data-s="alvo"><option value="">Criar um pokémon novo</option>${todos.map(p => `<option value="${esc(p.id)}" ${p.id === F.alvo ? 'selected' : ''}>Editar: ${p.shiny ? 'Shiny ' : ''}${esc(cat.por[p.n].nome)} Nv ${nf(H.nivel(p.xp))}${S.time.includes(p) ? ' (equipe)' : ''}</option>`).join('')}</select></label>
      <div class="dv-3">${campo('nivel', 'Nível (1 a 200.000)', F.nivel)}${campo('q', 'Qualidade (0,8 a 1,8)', String(F.q).replace('.', ','))}<label>Potência<select data-s="pot">${[1, 2, 3, 4, 5].map(v => `<option ${v === +F.pot ? 'selected' : ''} value="${v}">P${v}</option>`).join('')}</select></label>${F.alvo ? '<span></span>' : campo('qtd', 'Quantos (até 50)', F.qtd)}</div>
      <div class="dv-6"><span></span>${ST.map(t => `<span>${t}</span>`).join('')}<span>IV</span>${F.iv.map((v, i) => `<input data-iv="${i}" inputmode="numeric" value="${v}" aria-label="IV de ${ST[i]}">`).join('')}<span>Refino</span>${F.ref.map((v, i) => i < 5 ? `<input data-ref="${i}" inputmode="numeric" value="${v}" aria-label="Refino de ${ST[i]}">` : '<span>fixo</span>').join('')}</div>
      <div class="hu-l" style="flex-wrap:wrap">${[[32, 'IV 32 em tudo'], [27, 'IV 27 em tudo'], [1, 'IV 1 em tudo'], ['x', 'Sortear IV']].map(([v, t]) => `<button class="b off" data-iv-todos="${v}">${t}</button>`).join('')}</div>
      <label class="dv-c"><input type="checkbox" data-k="shiny" ${F.shiny && sh ? 'checked' : ''} ${sh ? '' : 'disabled'}>Shiny${sh ? '' : ' (esta espécie não tem)'}</label><label class="dv-c"><input type="checkbox" data-k="treinador" ${F.treinador ? 'checked' : ''}>Subir o nível do treinador, se precisar, para poder usar</label>
      ${F.alvo ? '' : `<label>Guardar em<select data-s="onde">${[['time', 'Equipe (se couber)'], ['depot', 'Depot'], ['col', 'Coleção']].map(([k, t]) => `<option value="${k}" ${k === F.onde ? 'selected' : ''}>${t}</option>`).join('')}</select></label>`}
      <div class="dv-n">${resumo()}</div><button class="b ouro" data-ok>${F.alvo ? 'Salvar alterações' : 'Criar pokémon'}</button></div></div>`; }
  else h += `<div class="dv-t"><section><h3>Compras</h3><label class="dv-c"><input type="checkbox" data-g ${cfg.gratis ? 'checked' : ''}>Comprar no Market sem gastar ouro</label><button class="b" data-a="itens">Ganhar 1.000 de cada item</button><button class="b" data-a="pedras">Ganhar 100 mil de cada pedra</button><label>Ouro<input data-ouro inputmode="numeric" value="${S.ouro}"></label><button class="b" data-a="ouro">Definir ouro</button></section>
    <section><h3>Treinador</h3><label>Nível (1 a 200.000)<input data-nt inputmode="numeric" value="${H.nivel(S.xp)}"></label><button class="b" data-a="nt">Definir nível</button><p class="hu-nt">O nível do treinador abre as regiões e as hunts do Mapa.</p><button class="b" data-a="cura">Curar a equipe agora</button></section>
    <section><h3>Adiantar a caçada</h3><div class="hu-l">${[1, 5, 20].map(v => `<button class="b" data-v="${v}" ${S.hunt ? '' : 'disabled'}>${v} min</button>`).join('')}</div><p class="hu-nt">${S.hunt ? 'Joga esse tempo de uma vez: XP, ouro, itens e quedas valem.' : 'Entre em uma hunt para usar.'}</p></section>
    <section><h3>Hora do dia no mapa</h3><div class="hu-l" style="flex-wrap:wrap">${[['', 'Brasília'], ['6', 'Nascer do sol'], ['9', 'Manhã'], ['14.5', 'Tarde'], ['17.8', 'Pôr do sol'], ['22', 'Noite']].map(([v, n]) => `<button class="b ${v === horaT ? '' : 'off'}" data-ho="${v}">${n}</button>`).join('')}</div><p class="hu-nt">Só muda a luz, nesta aba. Recarregar a página volta para a hora de Brasília.</p></section>
    <section><h3>Testar golpes em área</h3><button class="b" data-a="aoe">Dar o AoE a quem está em campo</button><button class="b" data-a="frag">Ganhar 10 fragmentos de disco</button><button class="b" data-a="aoe2">Deixar o inicial a 1 derrota do AoE2</button><p class="hu-nt">Para ver a explosão dos shinys, crie um shiny na outra aba, ponha em campo e dê o AoE a ele.</p></section><section><h3>Testar bicicleta</h3><button class="b" data-a="bici">Ganhar as cinco e zerar a espera</button><p class="hu-nt">Depois abra Mochila, Bicicletas. No Market elas custam ouro mesmo aqui, para testar a compra.</p></section></div>`;
  const y = G.el.querySelector('dialog .dv-l')?.scrollTop || 0, c = G.abrirJ('Modo dev, só no site de teste', h), L = c.querySelector('.dv-l'); if (L) L.scrollTop = y;
  const ver = () => { const r = c.querySelector('.dv-n'); if (r) r.innerHTML = resumo(); };
  c.oninput = ev => { const t = ev.target, D = t.dataset; if ('q' in D) { busca = t.value; L.innerHTML = lista(); L.scrollTop = 0; } else if (D.c) F[D.c] = t.value; else if (D.iv) F.iv[D.iv] = t.value; else if (D.ref) F.ref[D.ref] = t.value; else if (D.k) F[D.k] = t.checked; else return; ver(); };
  c.onchange = ev => { const t = ev.target, D = t.dataset; if ('g' in D) { cfg.gratis = t.checked; guarda(); } else if (D.s === 'alvo') { const p = t.value && G.J.achar(t.value); F.alvo = t.value; if (p) Object.assign(F, {n: p.n, nivel: H.nivel(p.xp), q: p.q, pot: p.pot, shiny: p.shiny, iv: [...p.iv], ref: [...p.ref]}); abrir(); } else if (D.s) { F[D.s] = t.value; ver(); } };
  c.onclick = ev => { ev.stopPropagation(); const b = ev.target.closest('button'); if (!b) return; const D = b.dataset, val = s => c.querySelector(s).value.replace(/\./g, '');
    if (D.p) { pagina = D.p; abrir(); } else if (D.n) { F.n = +D.n; abrir(); } else if (D.ivTodos) { F.iv = F.iv.map(() => D.ivTodos === 'x' ? 1 + Math.floor(Math.random() * 32) : +D.ivTodos); abrir(); } else if ('ok' in D) { aplicar(); abrir(); }
    else if (D.v) { const L = G.conta && window.Conta?.ligado; if (L && (L.ocupado || L.pend.length)) { G.aviso('Ainda estou guardando o comando anterior. Tente de novo em alguns segundos.', '#ff9a3c'); return; } const a = [S.sessao.abates, S.sessao.ouro]; dev({t: 'tempo', min: +D.v}); window.Conta?.enviar?.(); G.aviso(`${D.v} min adiantados: ${nf(S.sessao.abates - a[0])} derrotados e ${nf(S.sessao.ouro - a[1])} de ouro`, '#8dff9a'); abrir(); }
    else if ('ho' in D) { horaT = D.ho; window.HuntCenario.hora = horaT ? () => +horaT : horaCerta; abrir(); }
    else if (D.a) { const N = (x, a, b) => Math.round(lim(val(x), a, b, a)); dev(D.a === 'bici' ? {t: D.a} : ['aoe', 'aoe2', 'frag'].includes(D.a) ? {t: 'area', q: D.a} : D.a === 'itens' || D.a === 'pedras' ? {t: 'tudo', k: D.a} : D.a === 'ouro' ? {t: 'ouro', v: N('[data-ouro]', 0, 1e12)} : D.a === 'nt' ? {t: 'treinador', nv: N('[data-nt]', 1, NV_MAX)} : {t: 'curar'}); G.aviso('Feito', '#8dff9a'); abrir(); } };
}
function ligar(pecas) {
  G = pecas; if (G.conta && !G.conta.recursos?.dev) return;      // conta comum no site de teste: joga sem o modo dev
  window.ModoDev.registrar();                                     // na página, a Partida carrega depois deste arquivo
  const J = G.J, comprar = J.comprar, max = J.maxCompra, por = (k, v) => Object.defineProperty(J, k, {value: v, configurable: true, writable: true});
  por('maxCompra', k => cfg.gratis ? 9999 : max.call(J, k)); por('comprar', (k, q) => cfg.gratis ? dev({t: 'item', k, q: Math.max(1, Math.min(9999, Math.trunc(q) || 1))}, true) : comprar.call(J, k, q));
  if (!document.getElementById('dv-css')) { const s = document.createElement('style'); s.id = 'dv-css'; s.textContent = css; document.head.append(s); }
  const b = document.createElement('button'); b.className = 'b dv-b'; b.textContent = 'Modo dev'; b.onclick = ev => { ev.stopPropagation(); abrir(); }; G.el.querySelector('.hu-top').append(b);
}
window.Hunt.aoAbrir(ligar);
})();
