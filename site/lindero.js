const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const isSmall = () => innerWidth < 900 && innerHeight > 500;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/* The animals that live there */
const ANIMALS = {
  potoo: ['Urutaú', 'Diogo Luiz', 410806161, 'Porto Velho, Brasil', 'BY'],
  frog: ['Rana arborícola', 'Inacio Oliveira', 311235455, 'Presidente Figueiredo, Brasil', 'BY'],
  sloth: ['Perezoso', 'Charlotte Kirchner', 336925506, 'Manacapuru, Brasil', 'BY'],
  hoatzin: ['Hoatzín', 'Philipp Hoenle', 191380473, 'Careiro, Brasil', '0'],
  otter: ['Lobo gargantilla', 'Manuel Roncal', 341719496, 'Madre de Dios, Perú', '0'],
};
const COVER = [
  { k: 'potoo', t: 'Pone un solo huevo, siempre arriba de un tronco viejo.', f: '#c9d94a', c: '#24301a', h: 62, dx: '-1vw', dm: '0vw', x: '0', y: '0', w: '100%', hm: .7 },
  { k: 'hoatzin', t: 'Vuela poco y mal. Si talan su orilla, no se puede mudar lejos.', f: '#2b3fd1', c: '#ffd9b0', h: 74, dx: '0vw', dm: '0vw', x: '0', y: '0', w: '100%', hm: .66 },
  { k: 'sloth', t: 'Cruza de rama en rama. Sin el árbol de al lado, se queda ahí.', f: '#ff9d7a', c: '#3d1410', h: 57, dx: '-4vw', dm: '1vw', x: '0', y: '0', w: '100%', hm: .7 },
  { k: 'frog', t: 'Respira por la piel. Cuando el aire se seca, es de las primeras en irse.', f: '#11503f', c: '#ffc13d', h: 41, dx: '2vw', dm: '-3vw', x: '-135%', y: '0%', w: '240%', hm: .6 },
  { k: 'otter', t: 'Quedan pocas. Necesitan ríos limpios y orillas donde no entre nadie.', f: '#f2c4d3', c: '#43180f', h: 66, dx: '1vw', dm: '0vw', x: '0', y: '0', w: '100%', hm: .7 },
];

{
  const section = $('.cover'), h1 = $('h1', section), animals = $('.animals'), faces = $('.faces'), fact = $('.fact');
  $$('h1>span', section).forEach((s) => { s.innerHTML = [...s.textContent].map((c) => c === ' ' ? ' ' : `<span class="letter">${c}</span>`).join(''); });
  const letters = $$('.letter', h1);
  COVER.forEach((v, i) => {
    const image = Object.assign(new Image(), { className: 'animal', alt: '' });
    image.style.cssText = `--h:${v.h};--dx:${v.dx};--dm:${v.dm};--hm:${v.hm}`; if (!i) image.src = `assets/${v.k}.webp`; else image.dataset.src = `assets/${v.k}.webp`; animals.append(image); v.image = image;
    const b = document.createElement('button'); b.type = 'button'; b.ariaLabel = ANIMALS[v.k][0]; b.style.setProperty('--c', v.f);
    b.innerHTML = `<img src="assets/face-${v.k}.webp" alt="" style="--w:${v.w};--x:${v.x};--y:${v.y}">`;
    b.onclick = () => { show(i); stop(); section.classList.add('touched'); }; faces.append(b); v.b = b;
  });
  let current = -1, timer = 0, touched = false;
  const show = async (i) => {
    if (i === current) return; current = i; const v = COVER[i];
    if (v.image.dataset.src) { v.image.src = v.image.dataset.src; delete v.image.dataset.src; }
    await v.image.decode().catch(() => {}); if (current !== i) return;
    section.style.setProperty('--f', v.f); section.style.setProperty('--t', v.c); section.dataset.ink = v.c; ink();
    COVER.forEach((o, j) => { o.image.classList.remove('settled'); o.image.classList.toggle('in', i === j); o.b.setAttribute('aria-pressed', i === j); });
    setTimeout(() => current === i && v.image.classList.add('settled'), 950);
    fact.classList.remove('in'); fact.innerHTML = `<b>${ANIMALS[v.k][0]}</b><span>${v.t}</span>`; void fact.offsetWidth; fact.classList.add('in');
    if (still) return;
    /* As it comes up it pushes the letters above it */
    const cx = section.clientWidth / 2 + parseFloat(getComputedStyle(v.image).marginLeft);
    letters.forEach((l) => {
      const r = l.getBoundingClientRect(), d = (r.left + r.width / 2 - cx) / section.clientWidth, k = Math.exp(-d * d * 16);
      l.classList.remove('jump'); l.style.cssText = `--y:${-26 * k}%;--r:${d * 26 * k}deg;--d:${.2 + Math.abs(d) * .35}s`;
    });
    void h1.offsetWidth; letters.forEach((l) => l.classList.add('jump'));
  };
  const next = () => { if (!touched && !still && !document.hidden && scrollY < 80) show((current + 1) % COVER.length); };
  const stop = () => { touched = true; clearInterval(timer); };
  section.addEventListener('focusin', stop);
  section.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse' || still || current < 0) return; const x = e.clientX / innerWidth - .5, image = COVER[current].image; image.style.setProperty('--mx', `${x * 34}px`); image.style.setProperty('--mr', `${x * 2.4}deg`); });
  var start = () => { show(0); timer = setInterval(next, 5200); };
  addEventListener('load', () => setTimeout(() => COVER.forEach((v) => { if (v.image.dataset.src) { v.image.src = v.image.dataset.src; delete v.image.dataset.src; } }), 600));
}

/* The bar takes the ink of the section under it */
const zones = $$('[data-ink]');
function ink() {
  let z = zones[0]; for (const s of zones) if (s.getBoundingClientRect().top <= 40) z = s;
  const b = $('.bar'); b.style.setProperty('--ink', z.dataset.ink); b.style.background = z.dataset.ground && isSmall() ? z.dataset.ground : '';
  $('.ask').classList.toggle('on', z !== zones[0] && z.id !== 'sumate' && z.tagName !== 'FOOTER');
}

/* Forty years seen from above */
let running = 0;
{
  const A = [1985, 1991, 1995, 2000, 2005, 2010, 2015, 2020, 2026], box = $('.map'), t = $('#years'), number = $('.year');
  const images = A.map((a) => { const i = Object.assign(new Image(), { alt: '' }); i.dataset.src = `assets/satellite-${a}${innerWidth * devicePixelRatio < 1100 ? '-small' : ''}.webp`; box.append(i); return i; });
  const paint = () => {
    const v = +t.value, j = Math.floor(v), f = v - j;
    images.forEach((i, n) => { i.style.opacity = n <= j ? 1 : n === j + 1 ? f : 0; });
    box.style.setProperty('--seen', clamp((v - 6.4) / 1.2));
    const y = Math.round(A[j] + (f ? (A[j + 1] - A[j]) * f : 0)); number.textContent = y; t.setAttribute('aria-valuetext', y); t.style.setProperty('--p', `${v / 8 * 100}%`);
  };
  t.addEventListener('input', () => { cancelAnimationFrame(running); running = -1; paint(); }); paint();
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { images.forEach((i) => { i.src = i.dataset.src; }); o.disconnect(); } }, { rootMargin: '120%' }).observe(box);
  new IntersectionObserver(async ([e], o) => {
    if (!e.isIntersecting) return; o.disconnect(); await Promise.all(images.map((i) => i.decode().catch(() => {})));
    if (still) { t.value = 8; return paint(); }
    const t0 = performance.now(), step = (n) => { if (running < 0) return; const k = clamp((n - t0 - 500) / 5200); t.value = 8 * k; paint(); if (k < 1) running = requestAnimationFrame(step); }; running = requestAnimationFrame(step);
  }, { threshold: .6 }).observe($('.place'));
}

/* The floor of each section marks how far down the bodies show */
{
  for (const p of $$('.floor')) new ResizeObserver(() => p.parentElement.style.setProperty('--floor', `${p.offsetHeight}px`)).observe(p);
}

/* The mist covers the letters */
const video = $('.rain video');
{
  const section = $('.rain'), c = $('canvas', section), g = c.getContext('webgl');
  let ready = false, w;
  if (g) {
    const p = g.createProgram();
    for (const [t, s] of [[g.VERTEX_SHADER, 'attribute vec2 p;varying vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,0.,1.);}'], [g.FRAGMENT_SHADER, `precision highp float;varying vec2 u;uniform sampler2D v,l;uniform vec2 r;uniform float a;
      float light(vec2 q){return dot(texture2D(v,q).rgb,vec3(.3,.59,.11));}
      void main(){float k=r.x/r.y;vec2 q=u-.5;if(k>a)q.y*=a/k;else q.x*=k/a;q+=.5;vec3 c=texture2D(v,q).rgb;float n=0.;
      for(int i=0;i<8;i++){float g=float(i)*.785;n+=light(q+vec2(cos(g),sin(g))*.006);}n/=8.;
      float sky=smoothstep(.70,.80,q.y);c*=mix(vec3(1.),vec3(.42,.55,.62),smoothstep(.62,1.,u.y)*.9);float m=smoothstep(.42,.86,mix(light(q),n,.75))*.72*(1.-sky);float t=texture2D(l,u).a;
      gl_FragColor=vec4(mix(c,mix(vec3(.98,.99,.97),c,.05),t*(1.-m)),1.);}`]]) { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); g.attachShader(p, o); }
    g.linkProgram(p); g.useProgram(p); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
    const U = (n) => g.getUniformLocation(p, n);
    g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true);
    for (const i of [0, 1]) { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, g.createTexture()); for (const [a, b] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, a, b); }
    g.uniform1i(U('v'), 0); g.uniform1i(U('l'), 1);
    const letters = () => {
      const d = Math.min(devicePixelRatio, 1.5), m = isSmall(), L = m ? ['Sin', 'selva', 'llueve', 'menos'] : ['Sin selva', 'llueve menos'];
      c.width = c.clientWidth * d; c.height = c.clientHeight * d; g.viewport(0, 0, c.width, c.height); g.uniform2f(U('r'), c.width, c.height);
      const t = document.createElement('canvas'); t.width = c.width; t.height = c.height; const x = t.getContext('2d'); x.fillStyle = '#fff';
      const setSize = (s) => { x.font = `800 ${s}px Bric`; x.letterSpacing = `${-s * .05}px`; };
      setSize(100); let s = 100 * c.width * .92 / Math.max(...L.map((q) => x.measureText(q).width)); s = Math.min(s, c.height * (m ? .165 : .32)); setSize(s);
      L.forEach((q, i) => x.fillText(q, i && !m ? c.width * .97 - x.measureText(q).width : c.width * (m ? .035 : .03), c.height * (m ? .13 : .17) + s * .78 + i * s * .84));
      g.activeTexture(g.TEXTURE1); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, t);
    };
    document.fonts.load('800 100px Bric').then(() => { letters(); ready = true; new ResizeObserver(letters).observe(c); });
    w = () => { if (!ready || video.readyState < 2) return; g.uniform1f(U('a'), video.videoWidth / video.videoHeight); g.activeTexture(g.TEXTURE0); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, video); g.drawArrays(g.TRIANGLES, 0, 3); section.classList.add('live'); };
  }
  let visible = false;
  const frame = () => { if (!visible) return; w?.(); if (!still) video.requestVideoFrameCallback ? video.requestVideoFrameCallback(frame) : requestAnimationFrame(frame); };
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting; if (!visible) return video.pause();
    if (!video.src) { video.preload = 'auto'; video.src = isSmall() ? 'assets/mist-small.mp4' : 'assets/mist.mp4'; video.addEventListener('loadeddata', () => { visible && frame(); }, { once: true }); }
    else frame();
    if (!still) video.play().catch(() => {});
  }, { rootMargin: '30%' }).observe(section);
}

/* Every kilometre adds someone */
{
  const G = [
    ['frog', 1, 57, 19, 9], ['potoo', 3, 69, 35, 7], ['capuchin', 6, 32, 42, 5], ['otter', 9, 45, 46, 4], ['sloth', 12, 87, 41, 6], ['harpy', 18, 0, 57, 2],
    ['hoatzin', 24, 12, 54, 3], ['capybara', 32, 40, 18, 9], ['squirrel', 42, 20, 27, 8], ['howler', 52, 95, 27, 9],
  ];
  const XM = { frog: 58, potoo: 66, capuchin: 28, otter: 44, sloth: 84, harpy: 0, hoatzin: 14, capybara: 34, squirrel: 10, howler: 92 };
  const box = $('.group'), km = $('#km'), number = $('.count b'), price = $('.price b'), button = $('.join button'), thanks = $('.thanks'), section = $('.join');
  const images = G.map(([k, n, x, h, z]) => { const i = Object.assign(new Image(), { alt: '', loading: 'lazy' }); i.src = `assets/${k}.webp`; i.className = k; i.style.cssText = `--x:${x}%;--xm:${XM[k]}%;--h:${h};--z:${z}`; box.append(i); return { i, n }; });
  let visible = false;
  const paint = () => {
    const v = +km.value; number.innerHTML = String(v).replace(/1/g, '<span class="one">1</span>'); km.style.setProperty('--p', `${(v - 1) / 59 * 100}%`); km.setAttribute('aria-valuetext', `${v} ${v > 1 ? 'kilómetros' : 'kilómetro'}`);
    price.textContent = `$ ${(v * 2500).toLocaleString('es-AR')}`; button.textContent = `Cuidar ${v} km`; thanks.textContent = '';
    images.forEach((o) => o.i.classList.toggle('in', visible && v >= o.n));
  };
  km.addEventListener('input', paint); paint();
  new IntersectionObserver(([e]) => { if (e.isIntersecting && !visible) { visible = true; images.forEach((o, j) => setTimeout(() => o.i.classList.toggle('in', +km.value >= o.n), still ? 0 : 90 * j)); } }, { threshold: .45 }).observe(section);
  $('form').addEventListener('submit', (e) => { e.preventDefault(); thanks.innerHTML = 'Lindero es una demostración, así que no te cobramos nada. Para ayudar en ese borde de verdad, escribile a <a href="https://kaninde.org.br/">Kanindé</a>.'; });
}

$('#credits').innerHTML = Object.values(ANIMALS).concat([
  ['guacamayo', 'Jackie Riley', 196800047, 'Tambopata, Perú', 'BY'], ['mono capuchino', 'Adrien Jailloux', 335276460, 'Papaichton, Guayana Francesa', 'BY'], ['águila harpía', 'Sidnei Dantas', 93205945, 'Mato Grosso, Brasil', 'BY-SA'],
  ['mono ardilla', 'Bill Levine', 204075874, 'Shushufindi, Ecuador', 'BY'], ['mono aullador', 'Sidnei Dantas', 36822337, 'Alta Floresta, Brasil', 'BY-SA'], ['carpincho', 'Slunky', 246735900, 'Santa Rosa de Yacuma, Bolivia', 'BY'],
]).map(([n, a, o, l, c]) => `<a href="https://www.inaturalist.org/observations/${o}">${n.toLowerCase()}</a>, ${a}, ${l}, ${c === '0' ? 'dominio público' : `<a href="https://creativecommons.org/licenses/${c.toLowerCase()}/4.0/deed.es">CC ${c}</a>`}`).join('; ') + '.';

const peeks = $$('.peek img'), flight = $('.flight'), photo = $('.photo');
const move = () => {
  ink();
  const r = $('.rain').getBoundingClientRect(), b = $('.work').getBoundingClientRect(), H = innerHeight;
  const t = $('.place').getBoundingClientRect();
  peeks[0].style.setProperty('--a', clamp((H - t.top) / H * 3 - .5)); peeks[1].style.setProperty('--a', clamp((H - b.top) / H * 3 - .5));
  const y = scrollY, atEnd = $('footer').getBoundingClientRect().top < H - 60; $('.bar').classList.toggle('away', atEnd || (isSmall() && y > lastY && b.top < -40 && r.top > 40)); lastY = y;
  flight.style.setProperty('--v', clamp((H - r.top) / H)); if (!still) photo.style.setProperty('--arrive', clamp((H - b.top) / H));
};
let queued = 0; let lastY = 0; addEventListener('scroll', () => { queued ||= requestAnimationFrame(() => { queued = 0; move(); }); }, { passive: true }); addEventListener('resize', move);
start(); move();
