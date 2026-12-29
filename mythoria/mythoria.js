/* MYTHORIA: só existe no site de teste. Este arquivo e a pasta mythoria/ NUNCA entram no pacote de produção (gerar.py trava).
   É só aparência: troca nome e desenho na tela. Números, raças, contas, progresso salvo e servidor continuam iguais.
   Nomes em nomes.js (gerados por oficina/). Folhas: n/y de frente, a/b de costas e lado (mesmo formato de hd/), p/q retratos grandes. */
(function () {
'use strict';
const NOVOS = window.MYTHORIA_NOMES || {}, CH = 'ps-mythoria', LADO = 'ps-mythoria-lado', V = (document.currentScript?.src.match(/\?v=\w+/) || [''])[0], RAIZ = document.documentElement;
const ler = k => { try { return localStorage.getItem(k) === '1'; } catch (e) { return false; } }, guardar = (k, v) => { try { localStorage.setItem(k, v ? '1' : '0'); } catch (e) { /* sem armazenamento */ } };
let on = ler(CH), foi = on, lado = ler(LADO), D = null, ida = null, volta = null;
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
/* ---------- Endereço dos desenhos ---------- */
const PAD = /(?:hd|mythoria)\/([nyab]\d+)\.webp(?:\?v=\w+)?/, url = k => on ? `mythoria/${k}.webp${V}` : `hd/${k}.webp`;
/* As folhas da Hunt são imagens feitas em código: guardo cada uma para trocar todas de uma vez */
const folhas = new Map(), P = HTMLImageElement.prototype, SRC = Object.getOwnPropertyDescriptor(P, 'src');
Object.defineProperty(P, 'src', {...SRC, set(v) { const m = typeof v === 'string' && v.match(PAD); if (m) { folhas.set(this, m[1]); v = url(m[1]); } SRC.set.call(this, v); }});
const prontas = new Map();
function carregar(k, my) { const u = my ? `mythoria/${k}.webp${V}` : `hd/${k}.webp`; if (!prontas.has(u)) { const i = new Image(); SRC.set.call(i, u); prontas.set(u, i.decode().catch(() => { prontas.delete(u); }).then(() => i)); } return prontas.get(u); }
const emUso = () => { const s = new Set(folhas.values()); for (const e of document.querySelectorAll('.sp')) { const m = e.style.backgroundImage.match(PAD); if (m) s.add(m[1]); } return [...s]; };
/* ---------- Nomes ---------- */
/* Nem toda palavra igual é pokémon: o verbo "Abra uma...", "Abra o link" e o golpe Gloom Pulse ficam como estão */
const NAO = {Abra: '(?! (?:uma?|os?|as?|n?est[ea]|seus?|suas?|n[oa]s?)(?!\\p{L}))', Gloom: '(?! Pulse)'};
const L = '[\\p{L}\\p{N}]', re = l => new RegExp(`(?<!${L})(?:${l.sort((a, b) => b.length - a.length).map(s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + (NAO[s] || '')).join('|')})(?!${L})`, 'gu');
function ligar() {
  D = window.DEX?.dados; if (!D?.length) { D = null; return false; }
  const a = new Map(), b = new Map();
  for (const d of D) { const velho = d.nome, novo = NOVOS[d.n] || velho, busca = d._s, busca2 = busca + ' | ' + novo.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); d._velho = velho; d._novo = novo; a.set(velho, novo); b.set(novo, velho);
    Object.defineProperty(d, 'nome', {get: () => on ? novo : velho, enumerable: true, configurable: true}); Object.defineProperty(d, '_s', {get: () => on ? busca2 : busca, enumerable: true, configurable: true}); }
  ida = [re([...a.keys()]), a]; volta = [re([...b.keys()]), b]; return true;
}
const trocar = s => { const [r, m] = on ? ida : volta; return s.replace(r, x => m.get(x)); };
const fixo = n => (n.nodeType === 1 ? n : n.parentElement)?.closest('[data-fixo],script,style,textarea');
function texto(n) { const v = n.nodeValue; if (v.length < 3 || !/\p{Lu}/u.test(v)) return; const t = trocar(v); if (t !== v) n.nodeValue = t; }
function desenho(e) { const v = e.style.backgroundImage, m = v.match(PAD); if (!m) return; const u = url(m[1]); if (!v.includes(u)) e.style.backgroundImage = `url(${u})`; }
function arrumar(r) {
  if (r.nodeType === 3) { if (!fixo(r)) texto(r); return; }
  if (r.nodeType !== 1 || fixo(r)) return;
  if (r.classList.contains('sp')) desenho(r); for (const e of r.getElementsByClassName('sp')) if (!e.closest('[data-fixo]')) desenho(e);
  const w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT); for (let n; (n = w.nextNode());) if (!fixo(n)) texto(n);
  for (const e of [r, ...r.querySelectorAll('[title],[aria-label]')]) for (const k of ['title', 'aria-label']) { const v = e.getAttribute(k); if (v && !e.closest('[data-fixo]')) { const t = trocar(v); if (t !== v) e.setAttribute(k, t); } }
}
/* ---------- Troca na hora, sem recarregar ---------- */
let vez = 0;
async function mudar(v) {
  if (v === on) return; const eu = ++vez; botao.classList.add('esp');
  await Promise.race([Promise.all(emUso().map(k => carregar(k, v))), new Promise(r => setTimeout(r, 6000))]);   // já deixa os desenhos prontos: a troca não pisca
  botao.classList.remove('esp'); if (eu !== vez) return;
  on = v; foi = true; guardar(CH, on); for (const [i, k] of folhas) SRC.set.call(i, url(k));
  marcar(); if (D) { arrumar(document.body); const q = document.getElementById('q'), o = document.getElementById('o'); if (q && (q.value || o?.value === 'nome')) q.dispatchEvent(new Event('input')); }
}
function marcar() { RAIZ.classList.toggle('my-on', on); RAIZ.classList.toggle('my-lado', lado); for (const b of botao.querySelectorAll('button')) b.setAttribute('aria-pressed', (b.dataset.my === '1') === on); bLado.setAttribute('aria-pressed', lado); }
const botao = el('div', 'my-bt'); botao.dataset.fixo = ''; botao.setAttribute('role', 'group'); botao.setAttribute('aria-label', 'Versão das criaturas');
for (const [k, t] of [['0', 'Pokémon'], ['1', 'Mythoria']]) { const b = el('button', '', t); b.dataset.my = k; b.title = `Ver o jogo na versão ${t}`; botao.append(b); }
botao.addEventListener('click', e => { const b = e.target.closest('button'); if (b) mudar(b.dataset.my === '1'); });
botao.addEventListener('pointerenter', () => emUso().forEach(k => carregar(k, !on)));
const bLado = el('button', 'b my-bl', 'Antes e depois'); bLado.dataset.fixo = ''; bLado.title = 'Mostrar Pokémon e Mythoria lado a lado em todos os cartões';
bLado.addEventListener('click', () => { lado = !lado; guardar(LADO, lado); marcar(); if (lado) for (const c of document.querySelectorAll('#cards .card')) par(c); });
/* ---------- Pokedex: antes e depois ---------- */
const quadro = (d, y, my) => { const e = el('span', 'my-s'), f = d._i % 120; e.style.backgroundImage = `url(${my ? 'mythoria' : 'hd'}/${y ? 'y' : 'n'}${d._i / 120 | 0}.webp${my ? V : ''})`; e.style.backgroundPosition = `-${f % 12 * 128}px -${(f / 12 | 0) * 64}px`; return e; };
const retrato = (d, y) => { const e = el('span', 'my-r'), i = d._i % 12; e.style.backgroundImage = `url(mythoria/${y ? 'q' : 'p'}${d._i / 12 | 0}.webp${V})`; e.style.backgroundPosition = `${i % 4 * 100 / 3}% ${(i / 4 | 0) * 50}%`; return e; };
function comparar(y) {
  const s = document.getElementById('sheet'), t = s?.querySelector('.tri'), n = +s?.querySelector('h2 small')?.textContent.replace(/\D/g, ''), d = D?.find(x => x.n === n); if (!t || !d) return;
  s.querySelector('.my-ad')?.remove(); const c = el('section', 'my-ad'); c.dataset.fixo = ''; c.setAttribute('aria-label', 'Antes e depois');
  const l = (cls, tit, fig, nome) => { const f = el('figure', cls); f.append(el('small', '', tit), fig, el('figcaption', '', nome)); return f; }, g = quadro(d, y, false); g.classList.add('g');
  c.append(l('an', 'Pokémon', g, d._velho), el('span', 'my-se', '⇄'), l('de', 'Mythoria', retrato(d, y), d._novo)); t.after(c);
}
function par(c) { if (c.querySelector('.my-p')) return; const d = window.DEX.por[c.dataset.n], a = c.querySelector('.scn'), i = c.querySelector('.inf strong'); if (!d || !a || !i) return;
  const p = el('span', 'my-p'); p.dataset.fixo = ''; p.append(quadro(d, 0, false), quadro(d, 0, true)); a.append(p); const n = el('span', 'my-n'); n.dataset.fixo = ''; n.append(el('span', '', d._velho), el('b', '', d._novo)); i.after(n); }
document.addEventListener('click', e => { const b = e.target.closest?.('#sheet .fo'); if (b) comparar(b.dataset.fo === '1'); });
/* ---------- Tudo o que a página desenhar passa por aqui antes de aparecer ---------- */
new MutationObserver(l => {
  if (!botao.isConnected) document.getElementById('conta-botao')?.before(botao); if (!bLado.isConnected) document.getElementById('dir')?.after(bLado);
  if (!D) { if (!ligar()) return; if (on || lado) { arrumar(document.body); marcar(); } }
  for (const m of l) {
    if (m.type === 'characterData') { if (foi && !fixo(m.target)) texto(m.target); continue; }
    for (const n of m.addedNodes) { if (!n.isConnected) continue; if (foi) arrumar(n); if (n.nodeType !== 1) continue;
      if (n.classList.contains('pal') && n.parentElement?.id === 'sheet') comparar(false); if (lado && n.classList.contains('card') && n.parentElement?.id === 'cards') par(n); }
  }
}).observe(document.body, {childList: true, subtree: true, characterData: true});
const css = el('style'); css.textContent = `.my-bt{display:flex;background:#0005;border-radius:99px;padding:3px;gap:2px;flex:none}.my-bt button{border:0;background:none;color:#e6cfd0;font-weight:600;font-size:14px;min-height:36px;padding:0 13px;border-radius:99px}.my-bt button:hover{color:#fff}.my-bt button[aria-pressed=true]{background:#ffc85c;color:#2a1520}.my-bt button[data-my="1"][aria-pressed=true]{background:#7fd6c2;color:#10231f}.my-bt.esp{opacity:.6}
.my-bl[aria-pressed=true]{background:#7fd6c2;color:#10231f}
.my-ad{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;gap:6px;padding:10px 14px 12px;background:#0000003d;flex:none}.my-ad figure{margin:0;display:grid;justify-items:center;gap:4px;min-width:0}.my-ad small{font-size:13px;color:var(--dim)}.my-ad .de small{color:#7fd6c2}.my-ad figcaption{font-size:17px;font-weight:700;text-align:center;line-height:1.15;overflow-wrap:anywhere}.my-se{color:var(--gold);font-size:24px}
.my-s{display:block;width:64px;height:64px;background-size:1536px auto;background-repeat:no-repeat;flex:none}.my-s.g{zoom:2.2}.my-r{display:block;width:190px;height:190px;max-width:100%;background-size:400% 300%;background-repeat:no-repeat}
.my-p,.my-n{display:none}.my-lado #cards .card .my-p{position:absolute;inset:0;display:flex;justify-content:space-evenly;align-items:flex-end;padding-bottom:8px;z-index:1}.my-lado #cards .card .scn>.sp,.my-lado #cards .card .inf>strong{display:none}.my-lado #cards .my-n{display:grid;font-size:14px;line-height:1.25;color:var(--dim)}.my-lado #cards .my-n b{color:#7fd6c2;font-size:15px}
@media(max-width:820px){.my-bt button{padding:0 9px;font-size:13px}.my-r{width:140px;height:140px}.my-s.g{zoom:1.7}}`;
document.head.append(css); marcar();
window.Mythoria = {mudar, get ligada() { return on; }};
})();
