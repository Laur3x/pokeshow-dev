/* Configuração deste ambiente. Tudo aqui é público: nunca pôr chave secreta. */
window.POKESHOW={"ambiente": "dev", "versao": "4b8da529", "supabaseUrl": "https://swhkemyofilqkqogexpl.supabase.co", "supabaseChavePublicavel": "sb_publishable_BrFMyJGq4rswHpmTjQJZ6Q_VUMZ97p6", "turnstile": "0x4AAAAAAHG2ynWvlhQSr9gI", "google": "74807377882-ce0khqerbfsr6s102vq0nh3oc7ddqtnj.apps.googleusercontent.com", "dados": "940657b3"};
/* Só no site de teste: faixa de aviso. */
addEventListener('DOMContentLoaded',()=>{const f=document.createElement('div');f.textContent='SITE DE TESTE, versão '+window.POKESHOW.versao;
f.style.cssText='position:fixed;left:50%;top:0;transform:translateX(-50%);z-index:99999;background:#ffcf4a;color:#241018;font:700 12px sans-serif;padding:4px 10px;border-radius:0 0 8px 8px;pointer-events:none';document.body.append(f)});
/* Os dois sites ficam em pokeshow.github.io: aqui tudo o que é salvo ganha o prefixo dev:, para não tocar no progresso da produção. */
for(const m of ['getItem','setItem','removeItem']){const o=Storage.prototype[m];Storage.prototype[m]=function(k,...r){return o.call(this,'dev:'+k,...r)}}
