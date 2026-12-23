(function () {
var lista = document.getElementById('chlp-kontakt');
var menu = document.getElementById('chlp-menu');
var tlacitka = document.querySelectorAll('.chlp-otevrit');
document.body.appendChild(lista);
/* ---------- menu ---------- */
function zavriSkupiny(cil) {
menu.querySelectorAll('details[open]').forEach(function (d) { if (!d.contains(cil)) { d.open = false; } });
}
function otevri(ano) {
lista.classList.toggle('menu-otevrene', ano);
document.documentElement.style.overflow = ano ? 'hidden' : '';
tlacitka.forEach(function (t) { t.setAttribute('aria-expanded', String(ano)); });
if (!ano) { zavriSkupiny(null); }
}
tlacitka.forEach(function (t) { t.addEventListener('click', function () { otevri(true); }); });
menu.querySelector('.chlp-zavrit').addEventListener('click', function () { otevri(false); });
menu.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { otevri(false); }); });
document.addEventListener('click', function (e) { zavriSkupiny(e.target); });
document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { otevri(false); } });
/* ---------- fotky pobytů ---------- */
document.querySelectorAll('.chlp-fotky').forEach(function (f) {
var g = f.querySelector('.chlp-galerie');
f.querySelectorAll('.chlp-nahledy button').forEach(function (b, i) {
b.addEventListener('click', function () { g.scrollTo({ left: g.children[i].offsetLeft - g.children[0].offsetLeft }); });
});
});
/* ---------- galerie: na počítači nejdřív tři řady ---------- */
var mozaika = document.getElementById('chlp-mozaika');
if (mozaika) {
var vic = document.querySelector('.chlp-vic');
mozaika.classList.add('sbalena');
vic.hidden = false;
vic.querySelector('button').addEventListener('click', function () {
mozaika.classList.remove('sbalena');
vic.hidden = true;
});
}
/* ---------- celé recenze v okně ---------- */
(function () {
var karty = Array.from(document.querySelectorAll('.chlp-ref figure'));
var okno = document.createElement('dialog');
if (typeof okno.showModal !== 'function') { return; }
if (!karty.length) { return; }
function prvek(typ, trida, kam, text) {
var e = document.createElement(typ);
if (trida) { e.className = trida; }
if (text) { e.textContent = text; }
kam.appendChild(e);
return e;
}
okno.className = 'chlp-okno';
okno.setAttribute('aria-labelledby', 'chlp-okno-jmeno');
var list = prvek('div', 'list', okno);
var kdo = prvek('div', 'kdo', list);
var portret = prvek('img', '', kdo);
var popis = prvek('div', 'jmeno', kdo);
var jmeno = prvek('strong', '', popis);
var misto = prvek('small', '', popis);
var zavrit = prvek('button', '', kdo);
var obsah = prvek('div', 'obsah', list);
var dole = prvek('div', 'dole', list);
var dalsiRecenze = prvek('button', '', dole, 'Další recenze');
var ktera = 0;
zavrit.type = 'button';
zavrit.setAttribute('aria-label', 'Zavřít recenzi');
dalsiRecenze.type = 'button';
jmeno.id = 'chlp-okno-jmeno';
portret.alt = '';
obsah.tabIndex = 0;
document.body.appendChild(okno);
function ukaz(i) {
ktera = i;
portret.src = karty[i].querySelector('img').src;
var casti = karty[i].querySelector('figcaption span').textContent.split(', ');
jmeno.textContent = casti[0];
misto.textContent = casti[1] || '';
obsah.textContent = '';
karty[i].querySelectorAll('.cela p').forEach(function (p) { obsah.appendChild(p.cloneNode(true)); });
obsah.scrollTop = 0;
}
karty.forEach(function (k, i) {
k.addEventListener('click', function (e) {
e.preventDefault();
ukaz(i);
if (window.innerWidth === document.documentElement.clientWidth) { document.documentElement.style.overflow = 'hidden'; }
okno.showModal();
});
});
dalsiRecenze.addEventListener('click', function () { ukaz((ktera + 1) % karty.length); });
zavrit.addEventListener('click', function () { okno.close(); });
okno.addEventListener('click', function (e) { if (e.target === okno) { okno.close(); } });
okno.addEventListener('close', function () { document.documentElement.style.overflow = ''; });
})();
/* ---------- trojitá linka: závěs pod logem a brána ---------- */
var klid = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var hlava = lista.querySelector('.chlp-cary');
var hlavaCary = hlava.querySelectorAll('.c');
var hlavaVypln = hlava.querySelectorAll('.v');
var hlavaPozadi = hlava.querySelector('.stin');
var symbol = hlava.querySelector('.znak-symbol');
var radek1 = hlava.querySelector('.znak-1');
var radek2 = hlava.querySelector('.znak-2');
var hero = document.querySelector('.chlp-hero');
var prechody = document.querySelectorAll('.chlp-cary:not(.stoji) linearGradient');
var SMER = [1, -1, 1];
var m = {};
var brany = [];
document.querySelectorAll('[data-brana]').forEach(function (ram) {
var svg = ram.querySelector('.chlp-cary');
brany.push({ ram: ram, typ: ram.getAttribute('data-brana'), obl: ram.querySelector('.oblouk'), cary: svg.querySelectorAll('.c'), videt: true });
});
var clona = 1, p = 0, rychlost = 0, cil = 0, scroll = 0, minule = 0, ceka = false;
var KLID = 2.5; /* menší číslo = pomalejší a klidnější pohyb */
function mezi(x) { return Math.max(0, Math.min(1, x)); }
function hladce(x) { x = mezi(x); return x * x * x * (x * (x * 6 - 15) + 10); }
function z(x) { return Math.round(x * 100) / 100; }
function mix(a, b, t) { return a + (b - a) * t; }
function zmer() {
var l = lista.querySelector('.logo').getBoundingClientRect();
var h = hero ? hero.getBoundingClientRect() : null;
m = { w: document.documentElement.clientWidth, vlevo: l.left, stred: l.left + l.width / 2, sire: Math.min(196, l.left + l.width / 2 + 6), konec: h ? h.bottom + window.scrollY : 0 };
brany.forEach(function (b) {
var r = b.ram.getBoundingClientRect();
b.w = r.width;
b.h = r.height;
if (b.obl) {
var o = b.obl.getBoundingClientRect();
b.l = o.left - r.left; b.r = o.right - r.left; b.t = o.top - r.top; b.b = o.bottom - r.top;
}
});
}
function zaves(cx, L, y, D) {
return 'M-40 ' + z(y) + 'L' + z(cx - L) + ' ' + z(y) + 'C' + z(cx - L * 0.5) + ' ' + z(y) + ' ' + z(cx - L * 0.8) + ' ' + z(y + D) + ' ' + z(cx) + ' ' + z(y + D) + 'C' + z(cx + L * 0.8) + ' ' + z(y + D) + ' ' + z(cx + L * 0.5) + ' ' + z(y) + ' ' + z(cx + L) + ' ' + z(y) + 'L' + (m.w + 40) + ' ' + z(y);
}
function umisti(el, x, y, s) { el.setAttribute('transform', 'translate(' + z(x) + ' ' + z(y) + ') scale(' + Math.round(s * 1000) / 1000 + ')'); }
function kresliHlavu(t) {
hlavaCary.forEach(function (c, i) {
var q = hladce((p - i * 0.11) / 0.78);
var houpani = klid ? 0 : (1 - q);
var D = (120 + i * 10) * (1 - q) + houpani * 2.8 * Math.sin(t * 0.62 + i * 1.7);
var cx = m.stred + SMER[i] * (Math.sin(q * Math.PI / 2) * 84 + houpani * 3 * Math.sin(t * 0.45 + i * 0.7));
var d = zaves(cx, m.sire + i * 6, 84 + i * 5, D);
c.setAttribute('d', d);
hlavaVypln[i].setAttribute('d', d + 'L' + (m.w + 40) + ' -20L-40 -20Z');
});
hlavaPozadi.style.opacity = z(clona);
var q = hladce(p);
var A = 0.745, B = 0.362, ax = m.stred - 100.5 * A, ay = 6, bx = m.vlevo, by = 14;
umisti(symbol, mix(ax, bx, q), mix(ay, by, q), mix(A, B, q));
umisti(radek1, mix(ax, bx + 144 * B, q), mix(ay, by - 307 * B, q), mix(A, 2 * B, q));
umisti(radek2, mix(ax, bx + 170 * B, q), mix(ay, by - 307 * B, q), mix(A, 2 * B, q));
var videt = z(Math.max(Math.min(clona, mezi(1 - q / 0.32)), mezi((q - 0.74) / 0.26)));
radek1.style.opacity = videt;
radek2.style.opacity = videt;
}
/* Brány: každá čára je řada bodů podél oblouku, které se vlní kolmo na svůj směr a celé dýchají. */
var TVAR = {
zem: { odstup: 11, krok: 9, vlna: 2.3, delka: 230, dech: 1.5 },
cela: { odstup: 9, krok: 9, vlna: 2.3, delka: 170, dech: 1.5 },
otevrena: { odstup: 9, krok: 9, vlna: 2.3, delka: 170, dech: 1.5 },
rovna: { odstup: 0, krok: 5, vlna: 1.2, delka: 260, dech: 0 }
};
var HUSTOTA = window.innerWidth > 760 ? 14 : 18;
function usecka(body, x0, y0, x1, y1) {
var dx = x1 - x0, dy = y1 - y0, d = Math.sqrt(dx * dx + dy * dy), n = Math.max(1, Math.round(d / HUSTOTA));
for (var k = 0; n > k; k++) { body.push([x0 + dx * k / n, y0 + dy * k / n, dy / d, -dx / d]); }
}
function kruznice(body, cx, cy, R, a0, a1) {
var n = Math.max(3, Math.round(Math.abs(a1 - a0) * R / HUSTOTA)), s = a1 > a0 ? 1 : -1;
for (var k = 0; n > k; k++) {
var a = a0 + (a1 - a0) * k / n;
body.push([cx + R * Math.cos(a), cy + R * Math.sin(a), s * Math.cos(a), s * Math.sin(a)]);
}
}
function hladkaCesta(p, uzavrena) {
var n = p.length, d, k;
function st(a, b) { return z((a[0] + b[0]) / 2) + ' ' + z((a[1] + b[1]) / 2); }
if (uzavrena) {
d = 'M' + st(p[n - 1], p[0]);
for (k = 0; n > k; k++) { d += 'Q' + z(p[k][0]) + ' ' + z(p[k][1]) + ' ' + st(p[k], p[(k + 1) % n]); }
return d + 'Z';
}
d = 'M' + z(p[0][0]) + ' ' + z(p[0][1]);
for (k = 1; n - 1 > k; k++) { d += 'Q' + z(p[k][0]) + ' ' + z(p[k][1]) + ' ' + st(p[k], p[k + 1]); }
return d + 'L' + z(p[n - 1][0]) + ' ' + z(p[n - 1][1]);
}
function kresliBranu(b, t) {
var T = TVAR[b.typ], PI = Math.PI;
var q = 0;
if (b.typ === 'zem') { q = klid ? 0 : hladce(scroll / Math.max(1, m.konec - 60)); }
b.cary.forEach(function (c, i) {
var body = [];
var dech = klid ? 0 : T.dech * (1 + i * 0.7) * Math.sin(t * 0.85 - i * 0.35);
var o = T.odstup + i * T.krok + dech + q * (m.w > 760 ? 22 + i * 38 : 8 + i * 14);
var pul = (b.r - b.l) / 2, L = b.l - o, R = b.r + o, stred = (b.l + b.r) / 2, yc = b.t + pul;
if (b.typ === 'rovna') { usecka(body, -30, 3 + i * T.krok, b.w + 30, 3 + i * T.krok); }
if (b.typ === 'zem') {
var y = b.h - 6 - i * 8, r = Math.max(12, Math.min(46, b.l - 6) - i * 8);
usecka(body, -40, y, L - r, y);
kruznice(body, L - r, y - r, r, PI / 2, 0);
usecka(body, L, y - r, L, yc);
kruznice(body, stred, yc, pul + o, PI, 2 * PI);
usecka(body, R, yc, R, y - r);
kruznice(body, R + r, y - r, r, PI, PI / 2);
usecka(body, R + r, y, b.w + 40, y);
}
if (b.typ === 'otevrena') {
usecka(body, L, b.b + 40, L, yc);
kruznice(body, stred, yc, pul + o, PI, 2 * PI);
usecka(body, R, yc, R, b.b + 40);
}
if (b.typ === 'cela') {
var B = b.b + o, rr = 10 + o;
usecka(body, L, B - rr, L, yc);
kruznice(body, stred, yc, pul + o, PI, 2 * PI);
usecka(body, R, yc, R, B - rr);
kruznice(body, R - rr, B - rr, rr, 0, PI / 2);
usecka(body, R - rr, B, L + rr, B);
kruznice(body, L + rr, B - rr, rr, PI / 2, PI);
}
var n = body.length;
var vln = Math.max(2, Math.round(n * HUSTOTA / T.delka));
if (!klid) {
body.forEach(function (p, k) {
var f = 2 * PI * k / n;
var v = T.vlna * (0.72 * Math.sin(vln * f - t * 0.95 + i * 0.9) + 0.42 * Math.sin((vln - 1) * f + t * 0.6 + i * 1.7));
p[0] += p[2] * v;
p[1] += p[3] * v;
});
}
c.setAttribute('d', hladkaCesta(body, b.typ === 'cela'));
});
}
function krok(cas) {
ceka = false;
var t = cas / 1000;
var dt = Math.min(0.034, Math.max(0.001, t - minule));
minule = t;
var clonaCil = 1 - mezi((window.scrollY - 14) / 78);
if (klid) { p = cil; scroll = window.scrollY; clona = clonaCil; }
else {
rychlost += (KLID * KLID * (cil - p) - 2 * KLID * rychlost) * dt;
p += rychlost * dt;
scroll += (window.scrollY - scroll) * (1 - Math.exp(-3 * dt));
clona += (clonaCil - clona) * (1 - Math.exp(-7 * dt));
}
var dojeto = 0.0006 > Math.abs(cil - p) + Math.abs(rychlost) * 0.2;
if (dojeto) { p = cil; rychlost = 0; }
if (0.4 > Math.abs(window.scrollY - scroll)) { scroll = window.scrollY; }
kresliHlavu(t);
var zije = false;
brany.forEach(function (b) { if (b.videt) { kresliBranu(b, t); if (b.typ !== 'rovna') { zije = true; } } });
if (m.konec > window.scrollY) { zije = true; }
if (4 > window.scrollY) { zije = true; }
var posun = scroll * 0.3 + (klid ? 0 : t * 14);
prechody.forEach(function (g, i) { g.setAttribute('gradientTransform', 'translate(' + z(SMER[i % 3] * posun) + ' 0)'); });
if (!dojeto) { dalsi(); } else if (scroll !== window.scrollY) { dalsi(); } else if (!klid) { if (zije) { dalsi(); } }
}
function dalsi() { if (!ceka) { ceka = true; window.requestAnimationFrame(krok); } }
function posunuto() { cil = mezi(window.scrollY / 250); dalsi(); }
function znovu() { zmer(); posunuto(); }
document.documentElement.classList.add('chlp-js');
if ('IntersectionObserver' in window) {
var hlidac = new IntersectionObserver(function (zaznamy) {
zaznamy.forEach(function (x) { brany.forEach(function (b) { if (b.ram === x.target) { b.videt = x.isIntersecting; } }); });
dalsi();
}, { rootMargin: '80px' });
brany.forEach(function (b) { hlidac.observe(b.ram); });
}
znovu();
window.addEventListener('scroll', posunuto, { passive: true });
window.addEventListener('resize', znovu);
window.addEventListener('load', znovu);
if (document.fonts) { document.fonts.ready.then(znovu); }
})();
