const WHATSAPP = window.RNCAdmin?.config.whatsapp || '5528992745086';
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const raiz = document.documentElement;
const reduzido = matchMedia('(prefers-reduced-motion: reduce)').matches;
const temHover = matchMedia('(hover: hover) and (pointer: fine)').matches;
const lerp = (a, b, t) => a + (b - a) * t;
const limitar = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const real = v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const normalizar = s => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
const zapLink = texto => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto+'\n\nRNCWEB — Demonstração de loja virtual.\nWhatsApp: (28) 99274-5086')}`;

const TONS = { rosa: '#e88aa0', rubi: '#e0566a', perola: '#f2e6dc', ouro: '#e8be7a', ametista: '#b58ae8', pessego: '#f2a383' };
const TAMANHOS_LIRIO = '(min-width: 1240px) 73vh, 96vw';

const PRODUTOS = [
  { id: 'aurora', nome: 'Buquê Aurora', desc: 'Lírios rosados com fita de cristal', preco: 189.9, tom: 'rosa', cat: 'buques', tag: 'Mais vendido' },
  { id: 'rubi', nome: 'Rubi Intenso', desc: 'Vermelhos profundos para declarar amor', preco: 229.9, tom: 'rubi', cat: 'buques' },
  { id: 'perola', nome: 'Arranjo Pérola', desc: 'Brancos serenos em vaso de vidro', preco: 169.9, tom: 'perola', cat: 'arranjos' },
  { id: 'dourado', nome: 'Lírio Dourado', desc: 'Edição especial banhada em luz', preco: 249.9, tom: 'ouro', cat: 'especiais', tag: 'Exclusivo' },
  { id: 'cupula', nome: 'Cúpula Ametista', desc: 'Lilás eterno sob redoma de cristal', preco: 279.9, tom: 'ametista', cat: 'especiais' },
  { id: 'pessego', nome: 'Arranjo Pêssego', desc: 'Tons quentes para celebrar a vida', preco: 159.9, tom: 'pessego', cat: 'arranjos' },
  { id: 'encanto', nome: 'Buquê Encanto', desc: 'Lilases raros com folhagens nobres', preco: 199.9, tom: 'ametista', cat: 'buques', tag: 'Novo' },
  { id: 'romance', nome: 'Caixa Romance', desc: 'Rubis em caixa aveludada', preco: 319.9, tom: 'rubi', cat: 'especiais' }
];

if(window.RNCAdmin)PRODUTOS.splice(0,PRODUTOS.length,...window.RNCAdmin.produtos.filter(p=>p.ativo).map(p=>({id:p.id,nome:p.nome,desc:p.descricao,preco:p.precos[0]/100,tom:p.imagem,cat:p.categoria,tag:p.tag,foto:p.foto}))); 
const OCASIOES = [
  { nome: 'Aniversário', tom: 'pessego', desc: 'Cores vibrantes para celebrar mais um capítulo da história.' },
  { nome: 'Romance', tom: 'rosa', desc: 'Buquês que dizem o que o coração ainda não conseguiu falar.' },
  { nome: 'Agradecimento', tom: 'perola', desc: 'Delicadeza em forma de flor para dizer obrigado de verdade.' },
  { nome: 'Conquista', tom: 'ouro', desc: 'Arranjos dourados para brindar grandes vitórias.' },
  { nome: 'Datas especiais', tom: 'ametista', desc: 'Composições exclusivas para datas inesquecíveis.' },
  { nome: 'Casamento', tom: 'perola', desc: 'Brancos luminosos para o começo de uma nova história.' },
  { nome: 'Bodas', tom: 'rubi', desc: 'Rubis intensos para celebrar anos de amor.' },
  { nome: 'Nascimento', tom: 'pessego', desc: 'Tons suaves para dar boas-vindas a quem acabou de chegar.' }
];

const imagem = (tom, alt = '') => `<picture><source type="image/avif" srcset="img/lirio-${tom}-800.avif"><img src="img/lirio-${tom}-800.webp" width="800" height="619" alt="${alt}" loading="lazy" decoding="async"></picture>`;

const imagemProduto=p=>p.foto?'<img src="'+p.foto+'" width="800" height="619" alt="'+p.nome+'" loading="lazy" decoding="async">':imagem(p.tom,p.nome);
const motor = { tarefas: [], rodando: false, y: scrollY, vh: innerHeight, vw: innerWidth };
const pedir = () => {
  if (motor.rodando) return;
  motor.rodando = true;
  requestAnimationFrame(() => {
    motor.rodando = false;
    motor.y = scrollY;
    let continuar = false;
    for (const t of motor.tarefas) if (t()) continuar = true;
    if (continuar) pedir();
  });
};
const medidores = [];
const medir = () => {
  motor.vh = innerHeight;
  motor.vw = innerWidth;
  medidores.forEach(m => m());
  pedir();
};
const topoDoc = el => el.getBoundingClientRect().top + scrollY;

function avisar(texto) {
  const el = $('[data-aviso]');
  el.innerHTML = `<svg class="ic"><use href="#i-check"/></svg>${texto}`;
  el.classList.add('visivel');
  clearTimeout(avisar.t);
  avisar.t = setTimeout(() => el.classList.remove('visivel'), 2400);
}

function iniciarCabecalho() {
  const cab = $('[data-cabecalho]');
  const nav = $('.nav');
  const pilula = $('.nav__pilula');
  const links = $$('.nav__link');
  const secoes = links.map(l => $(l.hash));
  let ultimoY = motor.y, ativo = 0, topos = [];
  const posicionar = i => {
    const l = links[i];
    if (!l || !l.offsetWidth) return;
    pilula.style.setProperty('--x', `${l.offsetLeft}px`);
    pilula.style.setProperty('--w', `${l.offsetWidth}px`);
  };
  medidores.push(() => { topos = secoes.map(topoDoc); posicionar(ativo); });
  links.forEach((l, i) => {
    l.addEventListener('pointerenter', () => posicionar(i));
  });
  nav.addEventListener('pointerleave', () => posicionar(ativo));
  motor.tarefas.push(() => {
    const y = motor.y;
    cab.classList.toggle('rolado', y > 30);
    if (!document.body.classList.contains('imersivo')) {
      const delta = y - ultimoY;
      if (y > motor.vh && delta > 6) cab.classList.add('escondido');
      else if (delta < -6 || y < motor.vh) cab.classList.remove('escondido');
    }
    ultimoY = y;
    let i = 0;
    topos.forEach((t, k) => { if (y + motor.vh * .4 >= t) i = k; });
    if (i !== ativo) {
      links[ativo]?.removeAttribute('aria-current');
      links[i].setAttribute('aria-current', 'true');
      ativo = i;
      posicionar(i);
    }
    return false;
  });
}

function iniciarHeroi() {
  const heroi = $('[data-heroi]');
  const lirio = $('[data-lirio]');
  const reflexo = $('.heroi__reflexo', lirio);
  const ondas = $('.heroi__ondas');
  const painel = $('[data-painel]');
  const itens = $$('.painel__item', painel);
  const indicador = $('.painel__indicador', painel);
  const frase = $('[data-frase]');
  const palavra = $('[data-palavra]');
  const est = { p: 0, mx: 0, my: 0, amx: 0, amy: 0, altura: 1 };
  let tomAtual = 'rosa';
  const preparadas = new Map();

  medidores.push(() => { est.altura = heroi.offsetHeight; moverIndicador(); });

  const moverIndicador = () => {
    const at = itens.find(i => i.getAttribute('aria-checked') === 'true');
    if (!at || !indicador) return;
    painel.style.setProperty('--y', `${at.offsetTop}px`);
    painel.style.setProperty('--h', `${at.offsetHeight}px`);
  };

  const camadaDe = tom => {
    if (preparadas.has(tom)) return preparadas.get(tom);
    const c = document.createElement('picture');
    c.className = 'lirio__camada carregando';
    c.innerHTML = `<source type="image/avif" srcset="img/lirio-${tom}-800.avif 800w, img/lirio-${tom}.avif 1360w" sizes="${TAMANHOS_LIRIO}"><img src="img/lirio-${tom}.webp" srcset="img/lirio-${tom}-800.webp 800w, img/lirio-${tom}.webp 1360w" sizes="${TAMANHOS_LIRIO}" width="1360" height="1052" alt="">`;
    lirio.insertBefore(c, reflexo);
    const pronta = $('img', c).decode().catch(() => {});
    preparadas.set(tom, { c, pronta });
    return preparadas.get(tom);
  };

  const trocarTom = async (botao, explosao = true) => {
    const tom = botao.dataset.tom;
    if (tom === tomAtual) return;
    tomAtual = tom;
    itens.forEach(i => i.setAttribute('aria-checked', String(i === botao)));
    heroi.style.setProperty('--tom', TONS[tom]);
    moverIndicador();
    frase.classList.add('trocando');
    setTimeout(() => { frase.textContent = botao.dataset.frase; frase.classList.remove('trocando'); }, 320);
    palavra.textContent = botao.dataset.palavra;
    palavra.classList.remove('trocando');
    void palavra.offsetWidth;
    palavra.classList.add('trocando');
    const { c, pronta } = camadaDe(tom);
    await pronta;
    if (tomAtual !== tom) return;
    preparadas.delete(tom);
    $$('.lirio__camada', lirio).forEach(v => {
      if (v === c || v.classList.contains('carregando')) return;
      v.classList.remove('lirio__camada--ativa');
      v.classList.add('saindo');
      setTimeout(() => v.remove(), 950);
    });
    c.classList.remove('carregando');
    c.classList.add('lirio__camada--ativa', 'entrando');
    ondas.classList.remove('pulso');
    void ondas.offsetWidth;
    ondas.classList.add('pulso');
    clearTimeout(trocarTom.t);
    trocarTom.t = setTimeout(() => ondas.classList.remove('pulso'), 1800);
    if (explosao) heroi.dispatchEvent(new CustomEvent('explosao', { detail: tom }));
  };

  itens.forEach((b, i) => {
    b.addEventListener('click', () => trocarTom(b));
    b.addEventListener('pointerenter', () => b.dataset.tom !== tomAtual && camadaDe(b.dataset.tom));
    b.addEventListener('keydown', e => {
      const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (!d) return;
      e.preventDefault();
      const n = itens[(i + d + itens.length) % itens.length];
      n.focus();
      trocarTom(n);
    });
  });

  if (temHover && !reduzido) {
    heroi.addEventListener('pointermove', e => {
      est.amx = (e.clientX / motor.vw - .5) * 2;
      est.amy = (e.clientY / motor.vh - .5) * 2;
      pedir();
    });
    heroi.addEventListener('pointerleave', () => { est.amx = est.amy = 0; pedir(); });
  }

  motor.tarefas.push(() => {
    if (motor.y > est.altura * 1.2 && est.p >= .999) return false;
    const alvo = reduzido ? 0 : limitar(motor.y / est.altura);
    est.p = lerp(est.p, alvo, .2);
    est.mx = lerp(est.mx, est.amx, .07);
    est.my = lerp(est.my, est.amy, .07);
    if (Math.abs(est.p - alvo) < .0004) est.p = alvo;
    heroi.style.setProperty('--p', est.p.toFixed(4));
    heroi.style.setProperty('--mx', est.mx.toFixed(4));
    heroi.style.setProperty('--my', est.my.toFixed(4));
    return Math.abs(est.p - alvo) > .0004 || Math.abs(est.mx - est.amx) > .002 || Math.abs(est.my - est.amy) > .002;
  });

  return { trocarTom, itens, heroi };
}

function iniciarPetalas(heroi) {
  const cv = $('[data-petalas]');
  if (!cv || reduzido) return { intensidade() {} };
  const ctx = cv.getContext('2d');
  const sprite = new Image();
  sprite.src = 'img/petala.webp';
  const cache = {};
  const filtroOk = 'filter' in ctx;
  let dpr = 1, larg = 0, alt = 0, visivel = true, ultimo = 0, alvoQtd = 10, fator = 1, ponteiro = { x: -999, y: -999 };
  const petalas = [];

  const prerender = tom => {
    if (cache[tom]) return cache[tom];
    const w = 96, h = Math.round(sprite.naturalHeight * w / sprite.naturalWidth) || 80, pad = 12;
    const nitido = document.createElement('canvas');
    nitido.width = w; nitido.height = h;
    const c = nitido.getContext('2d');
    c.drawImage(sprite, 0, 0, w, h);
    if (tom !== 'rosa') {
      c.globalCompositeOperation = 'source-atop';
      c.globalAlpha = .6;
      c.fillStyle = TONS[tom];
      c.fillRect(0, 0, w, h);
    }
    const borrado = document.createElement('canvas');
    borrado.width = w + pad * 2; borrado.height = h + pad * 2;
    const b = borrado.getContext('2d');
    if (filtroOk) b.filter = 'blur(4px)';
    b.drawImage(nitido, pad, pad);
    return (cache[tom] = [nitido, borrado]);
  };

  const nova = (tom = 'rosa', x, y, explosiva) => {
    const z = .35 + Math.random() * 1.15;
    const ang = Math.random() * Math.PI * 2;
    const forca = explosiva ? 140 + Math.random() * 220 : 0;
    return {
      x: x ?? larg * (.2 + Math.random() * .9),
      y: y ?? -40 - Math.random() * alt * .4,
      z, tom,
      vx: explosiva ? Math.cos(ang) * forca : -(14 + Math.random() * 26),
      vy: explosiva ? Math.sin(ang) * forca - 60 : 22 + Math.random() * 30,
      r: Math.random() * 6.28, vr: (Math.random() - .5) * 1.6,
      g: Math.random() * 6.28, vg: 1 + Math.random() * 2.2,
      s: .22 + z * .22, vida: explosiva ? 1 : 0, explosiva
    };
  };

  const ajustar = () => {
    dpr = Math.min(devicePixelRatio || 1, 1.75);
    larg = cv.clientWidth; alt = cv.clientHeight;
    cv.width = Math.round(larg * dpr); cv.height = Math.round(alt * dpr);
    alvoQtd = Math.round(limitar(larg * alt / 85000, 6, 18));
  };
  medidores.push(ajustar);

  const quadro = t => {
    if (!visivel || document.hidden) { ultimo = 0; return; }
    requestAnimationFrame(quadro);
    const dt = ultimo ? Math.min((t - ultimo) / 1000, .05) : .016;
    ultimo = t;
    if (!sprite.complete || !sprite.naturalWidth) return;
    while (petalas.filter(p => !p.explosiva).length < alvoQtd * fator) petalas.push(nova());
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    const vento = Math.sin(t / 2300) * 18 + Math.sin(t / 900) * 6;
    for (let i = petalas.length - 1; i >= 0; i--) {
      const p = petalas[i];
      if (p.explosiva) {
        p.vx *= 1 - dt * 1.4; p.vy = p.vy * (1 - dt * 1.4) + 60 * dt;
        p.vida -= dt * .32;
      }
      const dx = p.x - ponteiro.x, dy = p.y - ponteiro.y, d2 = dx * dx + dy * dy;
      if (d2 < 16000) { const f = (1 - d2 / 16000) * 260 * dt; p.vx += dx / 40 * f; p.vy += dy / 40 * f; }
      if (!p.explosiva) { p.vx = lerp(p.vx, -(18 + p.z * 14), dt * .6); p.vy = lerp(p.vy, 24 + p.z * 22, dt * .6); }
      p.x += (p.vx + vento * p.z) * dt;
      p.y += p.vy * dt * (.6 + p.z * .5);
      p.r += p.vr * dt; p.g += p.vg * dt;
      if (p.y > alt + 60 || p.x < -80 || p.x > larg + 120 || (p.explosiva && p.vida <= 0)) { petalas.splice(i, 1); continue; }
      const [nitido, borrado] = prerender(p.tom);
      const img = p.z > 1.15 ? borrado : nitido;
      const giro = Math.cos(p.g), s = p.s * dpr, cr = Math.cos(p.r), sr = Math.sin(p.r);
      ctx.globalAlpha = (p.z < .6 ? .45 : p.z > 1.15 ? .7 : .9) * (p.explosiva ? limitar(p.vida * 1.5) : 1) * (.55 + Math.abs(giro) * .45);
      ctx.setTransform(cr * s * giro, sr * s * giro, -sr * s, cr * s, p.x * dpr, p.y * dpr);
      ctx.drawImage(img, -img.width / 2, -img.height / 2);
    }
  };
  const iniciar = () => { if (visivel && !ultimo) requestAnimationFrame(quadro); };
  new IntersectionObserver(([e]) => { visivel = e.isIntersecting; iniciar(); }).observe(cv);
  document.addEventListener('visibilitychange', iniciar);
  sprite.decode?.().then(iniciar).catch(() => {});
  if (temHover) {
    heroi.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); ponteiro = { x: e.clientX - r.left, y: e.clientY - r.top }; });
    heroi.addEventListener('pointerleave', () => { ponteiro = { x: -999, y: -999 }; });
  }
  heroi.addEventListener('explosao', e => {
    const r = $('[data-lirio]').getBoundingClientRect(), c = cv.getBoundingClientRect();
    const x = r.left - c.left + r.width * .45, y = r.top - c.top + r.height * .42;
    for (let i = 0; i < 14; i++) petalas.push(nova(e.detail, x, y, true));
  });
  return { intensidade(v) { fator = v; } };
}

function iniciarPaginador() {
  const pag = $('[data-paginador]');
  if (!pag) return;
  const links = $$('a', pag);
  const trilho = $('.paginador__trilho i', pag);
  const capitulos = links.map(l => $(l.hash));
  const temas = $$('[data-tema]');
  let topos = [], faixas = [], fim = 0, ativo = 0, ref = 0, oculto = true;
  medidores.push(() => {
    oculto = getComputedStyle(pag).display === 'none';
    const r = pag.getBoundingClientRect();
    ref = r.top + r.height / 2;
    topos = capitulos.map(topoDoc);
    faixas = temas.map(s => [topoDoc(s), topoDoc(s) + s.offsetHeight, s.dataset.tema]);
    const ult = capitulos.at(-1);
    fim = topoDoc(ult) + ult.offsetHeight;
  });
  motor.tarefas.push(() => {
    if (oculto) return false;
    const y = motor.y, alvo = y + ref;
    let i = 0;
    topos.forEach((t, k) => { if (y + motor.vh * .45 >= t) i = k; });
    if (i !== ativo) { links[ativo].classList.remove('ativo'); links[i].classList.add('ativo'); ativo = i; }
    const prog = limitar((y - topos[0]) / ((topos.at(-1) || 1) - topos[0]));
    trilho.style.setProperty('--pp', prog.toFixed(3));
    const faixa = faixas.find(f => alvo >= f[0] && alvo < f[1]);
    pag.classList.toggle('claro', faixa?.[2] === 'claro');
    pag.classList.toggle('sumir', y + motor.vh * .5 > fim);
    return false;
  });
}

function iniciarRevelar() {
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('visivel');
    io.unobserve(e.target);
  }), { rootMargin: '0px 0px 50px 0px', threshold: .01 });
  $$('[data-revelar]').forEach(el => io.observe(el));
}

function iniciarTilt() {
  if (!temHover || reduzido) return;
  $$('[data-tilt]').forEach(el => {
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      el.style.setProperty('--ry', `${(x - .5) * 16}deg`);
      el.style.setProperty('--rx', `${(.5 - y) * 12}deg`);
      el.style.setProperty('--gx', `${x * 100}%`);
      el.style.setProperty('--gy', `${y * 100}%`);
    });
    el.addEventListener('pointerleave', () => {
      el.style.setProperty('--ry', '0deg');
      el.style.setProperty('--rx', '0deg');
    });
  });
}

function iniciarMagnetico() {
  if (!temHover || reduzido) return;
  document.addEventListener('pointermove', e => {
    const el = e.target.closest?.('.magnetico');
    if (iniciarMagnetico.atual && iniciarMagnetico.atual !== el) iniciarMagnetico.atual.style.translate = '';
    iniciarMagnetico.atual = el;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.translate = `${(e.clientX - r.left - r.width / 2) * .22}px ${(e.clientY - r.top - r.height / 2) * .32}px`;
  }, { passive: true });
}

function iniciarCilindro() {
  const sec = $('[data-ocasioes]');
  const anel = $('[data-anel]');
  const n = OCASIOES.length, passo = 360 / n;
  anel.innerHTML = OCASIOES.map((o, i) => `<button class="cartao-ocasiao" data-tom="${o.tom}" style="--i:${i}" aria-label="${o.nome}">${imagem(o.tom)}<span><small>${String(i + 1).padStart(2, '0')}</small>${o.nome}</span></button>`).join('');
  const cartoes = $$('.cartao-ocasiao', anel);
  const nome = $('[data-oc-nome]'), desc = $('[data-oc-desc]'), indice = $('[data-oc-indice]'), barra = $('[data-oc-barra]'), link = $('[data-oc-link]');
  const detalhe = nome.parentElement;
  let raio = 300, topo = 0, faixa = 1, prog = 0, ativo = -1;
  medidores.push(() => {
    const l = anel.offsetWidth;
    raio = l / 2 / Math.tan(Math.PI / n) + l * .16;
    cartoes.forEach((c, i) => { c.style.transform = `rotateY(${i * passo}deg) translateZ(${raio}px)`; });
    topo = topoDoc(sec);
    faixa = Math.max(1, sec.offsetHeight - motor.vh);
  });
  const ativar = i => {
    if (i === ativo) return;
    cartoes[ativo]?.classList.remove('ativo');
    ativo = i;
    cartoes[i].classList.add('ativo');
    const o = OCASIOES[i];
    nome.textContent = o.nome;
    desc.textContent = o.desc;
    indice.textContent = `${String(i + 1).padStart(2, '0')} / ${String(n).padStart(2, '0')}`;
    link.dataset.tom = o.tom;
    detalhe.classList.remove('trocando');
    void detalhe.offsetWidth;
    detalhe.classList.add('trocando');
  };
  cartoes.forEach((c, i) => c.addEventListener('click', () => {
    const alvo = topo + faixa * (i / (n - 1));
    scrollTo({ top: alvo, behavior: reduzido ? 'auto' : 'smooth' });
  }));
  link.addEventListener('click', e => {
    e.preventDefault();
    filtrarProdutos({ tom: link.dataset.tom || OCASIOES[0].tom });
  });
  motor.tarefas.push(() => {
    const y = motor.y;
    if (y < topo - motor.vh * 1.2 || y > topo + faixa + motor.vh) return false;
    const alvo = reduzido ? 0 : limitar((y - topo) / faixa);
    prog = lerp(prog, alvo, .12);
    if (Math.abs(prog - alvo) < .0002) prog = alvo;
    const ang = -prog * passo * (n - 1);
    anel.style.transform = `translateZ(${-raio}px) rotateY(${ang}deg)`;
    cartoes.forEach((c, i) => {
      const rel = ((i * passo + ang) % 360 + 540) % 360 - 180;
      const cos = Math.cos(rel * Math.PI / 180);
      c.style.setProperty('--luz', (.08 + .92 * Math.max(0, cos) ** 1.6).toFixed(3));
    });
    barra.style.transform = `scaleX(${prog.toFixed(4)})`;
    ativar(Math.round(prog * (n - 1)));
    return prog !== alvo;
  });
}

let filtrarProdutos = () => {};
function iniciarProdutos(carrinho) {
  const grade = $('[data-produtos]');
  const abas = $$('[data-filtros] button');
  grade.innerHTML = PRODUTOS.map(p => `<article class="produto" data-tom="${p.tom}" data-id="${p.id}" data-revelar>
    <div class="produto__img">${imagemProduto(p)}${p.tag ? `<span class="produto__tag">${p.tag}</span>` : ''}</div>
    <div class="produto__corpo"><h3>${p.nome}</h3><p>${p.desc}</p><span class="produto__preco">${real(p.preco)}</span>
    <button class="produto__add" data-add="${p.id}" aria-label="Adicionar ${p.nome} ao carrinho"><svg class="ic"><use href="#i-mais"/></svg></button></div>
  </article>`).join('');
  const cards = $$('.produto', grade);
  cards.forEach((c, i) => c.style.setProperty('--i', i % 4));
  filtrarProdutos = ({ cat = 'todos', tom = null } = {}) => {
    abas.forEach(a => a.setAttribute('aria-selected', String(!tom && a.dataset.filtro === cat)));
    cards.forEach(c => {
      const p = PRODUTOS.find(x => x.id === c.dataset.id);
      const mostra = tom ? p.tom === tom : cat === 'todos' || p.cat === cat;
      c.classList.toggle('oculto', !mostra);
      if (mostra) c.animate([{ opacity: 0, transform: 'translateY(24px) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 700, easing: 'cubic-bezier(.22,1,.36,1)' });
    });
    if (tom) {
      $('#presentes').scrollIntoView({ behavior: reduzido ? 'auto' : 'smooth' });
      avisar(`Mostrando a coleção ${({ rubi: 'Paixão', perola: 'Pureza', ouro: 'Luz Dourada', ametista: 'Encanto', rosa: 'Romance', pessego: 'Aniversário' })[tom]}`);
    }
    medir();
  };
  abas.forEach(a => a.addEventListener('click', () => filtrarProdutos({ cat: a.dataset.filtro })));
  $$('[data-filtro-tom]').forEach(b => b.addEventListener('click', () => filtrarProdutos({ tom: b.dataset.filtroTom })));
  grade.addEventListener('click', e => {
    const b = e.target.closest('[data-add]');
    if (!b) return;
    carrinho.adicionar(b.dataset.add, b.closest('.produto').querySelector('.produto__img'));
    b.classList.add('ok');
    $('use', b).setAttribute('href', '#i-check');
    setTimeout(() => { b.classList.remove('ok'); $('use', b).setAttribute('href', '#i-mais'); }, 1400);
  });
}

function abrirDialogo(d) {
  if (d.open) return;
  d.showModal();
  raiz.classList.add('travado');
}
function fecharDialogo(d) {
  if (!d.open) return;
  let feito = false;
  const fim = () => { if (feito) return; feito = true; d.classList.remove('fechando'); d.close(); };
  if (d.classList.contains('gaveta') && !reduzido) {
    d.classList.add('fechando');
    d.addEventListener('animationend', fim, { once: true });
    setTimeout(fim, 600);
  } else fim();
}
function prepararDialogos() {
  $$('dialog').forEach(d => {
    d.addEventListener('cancel', e => {
      if (!d.classList.contains('gaveta') || reduzido) return;
      e.preventDefault();
      fecharDialogo(d);
    });
    d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-fechar]')) fecharDialogo(d); });
    d.addEventListener('close', () => { if (!$('dialog[open]')) raiz.classList.remove('travado'); });
  });
}

function iniciarCarrinho() {
  const gaveta = $('[data-gaveta]');
  const lista = $('[data-itens]');
  const contador = $('[data-contador]');
  const total = $('[data-total]');
  const vazio = $('[data-vazio]');
  const finalizar = $('[data-finalizar]');
  const botaoCarrinho = $('[data-abrir-carrinho]');
  let itens = new Map();
  try { itens = new Map(JSON.parse(localStorage.getItem('floricultura-do-bairro-carrinho') || '[]')); } catch {}
  const salvar = () => { try { localStorage.setItem('floricultura-do-bairro-carrinho', JSON.stringify([...itens])); } catch {} };
  const render = () => {
    let soma = 0, qtd = 0;
    lista.innerHTML = [...itens].map(([id, q]) => {
      const p = PRODUTOS.find(x => x.id === id);
      if (!p) return '';
      soma += p.preco * q; qtd += q;
      return `<li data-tom="${p.tom}"><span class="mini">${imagemProduto(p)}</span><span><strong>${p.nome}</strong><small>${real(p.preco)}</small></span>
        <span class="qtd"><button data-menos="${id}" aria-label="Diminuir"><svg class="ic"><use href="#i-${q > 1 ? 'menos' : 'lixo'}"/></svg></button><output>${q}</output><button data-mais="${id}" aria-label="Aumentar"><svg class="ic"><use href="#i-mais"/></svg></button></span></li>`;
    }).join('');
    contador.textContent = qtd;
    total.textContent = real(soma);
    vazio.hidden = qtd > 0;
    finalizar.setAttribute('aria-disabled', String(!qtd));
    const linhas = [...itens].map(([id, q]) => { const p = PRODUTOS.find(x => x.id === id); return p ? `• ${q}x ${p.nome} — ${real(p.preco * q)}` : ''; }).filter(Boolean);
    const formPedido = $('[data-pedido-form]');
    formPedido.hidden = !qtd;
    finalizar.href = '#';
    finalizar.onclick = e => { e.preventDefault(); if (!qtd) return; const d=Object.fromEntries(new FormData(formPedido)); const v=k=>String(d[k]||'').trim(); const entrega=d.modalidade==='Entrega'; const texto=['Olá, RNCWEB! Quero solicitar um pedido demonstrativo.', ...linhas, 'Subtotal: '+real(soma)].join('\n'); import('./rnc-checkout.js').then(({abrirCheckout})=>abrirCheckout({texto,telefone:WHATSAPP,centavos:entrega?(Number.isSafeInteger(window.RNCAdmin?.config.freteCentavos)?Math.round(soma*100)+window.RNCAdmin.config.freteCentavos:null):Math.round(soma*100),entrega,subtotalCentavos:Math.round(soma*100),freteCentavos:window.RNCAdmin?.config.freteCentavos,escolherRecebimento:true,dados:{comprador:v('comprador'),telefone:v('telefone'),destinatario:v('recebedor'),telDest:v('contatoRecebedor'),data:v('data'),periodo:v('periodo'),cep:v('cep'),cidade:v('cidade'),bairro:v('bairro'),rua:v('endereco'),referencia:v('localizacao'),cartao:v('cartao'),obs:v('observacao')}})).catch(()=>avisar('Não foi possível abrir o checkout. Tente novamente.')); };
  };
  const voar = (origem, tom, pronto) => {
    const img = $('img', origem);
    if (reduzido || !img || !origem.animate) return pronto();
    $('[data-cabecalho]').classList.remove('escondido');
    const a = origem.getBoundingClientRect(), b = botaoCarrinho.getBoundingClientRect();
    const el = document.createElement('div');
    el.className = 'voador';
    el.dataset.tom = tom;
    el.innerHTML = `<img src="${img.currentSrc || img.src}" alt="">`;
    document.body.append(el);
    const x0 = a.left + a.width / 2 - 42, y0 = a.top + a.height / 2 - 42;
    const x2 = b.left + b.width / 2 - 42, y2 = b.top + b.height / 2 - 42;
    const x1 = (x0 + x2) / 2 + 60, y1 = Math.min(y0, y2) - 220;
    const quadros = [];
    for (let i = 0; i <= 20; i++) {
      const t = i / 20, u = 1 - t;
      const x = u * u * x0 + 2 * u * t * x1 + t * t * x2, y = u * u * y0 + 2 * u * t * y1 + t * t * y2;
      quadros.push({ transform: `translate(${x}px,${y}px) scale(${lerp(1.5, .22, t ** 1.4)}) rotate(${t * 220}deg)`, opacity: t > .92 ? 0 : 1 });
    }
    el.animate(quadros, { duration: 950, easing: 'cubic-bezier(.45,0,.25,1)' }).onfinish = () => { el.remove(); pronto(); };
  };
  const api = {
    adicionar(id, origem) {
      const p = PRODUTOS.find(x => x.id === id);
      itens.set(id, (itens.get(id) || 0) + 1);
      salvar();
      voar(origem, p.tom, () => {
        render();
        contador.classList.remove('pulo');
        void contador.offsetWidth;
        contador.classList.add('pulo');
        avisar(`${p.nome} adicionado ao carrinho`);
      });
    },
    abrir() { render(); abrirDialogo(gaveta); }
  };
  lista.addEventListener('click', e => {
    const mais = e.target.closest('[data-mais]'), menos = e.target.closest('[data-menos]');
    if (mais) itens.set(mais.dataset.mais, itens.get(mais.dataset.mais) + 1);
    if (menos) {
      const q = itens.get(menos.dataset.menos) - 1;
      q > 0 ? itens.set(menos.dataset.menos, q) : itens.delete(menos.dataset.menos);
    }
    if (mais || menos) { salvar(); render(); }
  });
  botaoCarrinho.addEventListener('click', api.abrir);
  render();
  return api;
}

function iniciarBusca(heroiApi) {
  const dlg = $('[data-busca]');
  const campo = $('[data-busca-input]');
  const res = $('[data-busca-resultados]');
  const fontes = [
    ...PRODUTOS.map(p => ({ titulo: p.nome, sub: `Presente · ${real(p.preco)}`, tom: p.tom, chave: `${p.nome} ${p.desc} ${p.cat}`, ir() {
      filtrarProdutos({ cat: 'todos' });
      const c = $(`.produto[data-id="${p.id}"]`);
      c.scrollIntoView({ behavior: reduzido ? 'auto' : 'smooth', block: 'center' });
      c.classList.remove('destaque'); void c.offsetWidth; c.classList.add('destaque');
    } })),
    ...$$('.painel__item').map(b => ({ titulo: b.textContent.trim(), sub: 'Ocasião · ver no destaque', tom: b.dataset.tom, chave: `${b.textContent} ocasiao ${b.dataset.frase}`, ir() {
      scrollTo({ top: 0, behavior: reduzido ? 'auto' : 'smooth' });
      heroiApi.trocarTom(b);
    } })),
    ...$$('.cartao-colecao').map(c => ({ titulo: $('h3', c).textContent, sub: 'Coleção', tom: c.dataset.tom, chave: `${$('h3', c).textContent} colecao ${$('p', c).textContent}`, ir() { filtrarProdutos({ tom: c.dataset.tom }); } }))
  ];
  let atuais = [];
  const render = () => {
    const q = normalizar(campo.value.trim());
    atuais = fontes.filter(f => !q || normalizar(f.chave).includes(q)).slice(0, 8);
    res.innerHTML = atuais.length
      ? atuais.map((f, i) => `<li><button data-i="${i}" data-tom="${f.tom}"><span class="mini">${imagem(f.tom)}</span><span>${f.titulo}<small>${f.sub}</small></span></button></li>`).join('')
      : '<li class="vazio">Nada encontrado. Tente “buquê”, “romance” ou “dourado”.</li>';
  };
  const escolher = i => { const f = atuais[i]; if (!f) return; fecharDialogo(dlg); setTimeout(() => f.ir(), 60); };
  const abrir = () => { campo.value = ''; render(); abrirDialogo(dlg); campo.focus(); };
  campo.addEventListener('input', render);
  campo.addEventListener('keydown', e => {
    if (e.key === 'Enter') { e.preventDefault(); escolher(0); }
    if (e.key === 'Escape') { e.preventDefault(); fecharDialogo(dlg); }
  });
  res.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) escolher(+b.dataset.i); });
  $('[data-abrir-busca]').addEventListener('click', abrir);
  document.addEventListener('keydown', e => {
    if (e.target.closest('input,textarea,select')) return;
    if (e.key === '/' || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) { e.preventDefault(); abrir(); }
  });
}

function iniciarMenu() {
  const menu = $('[data-menu]');
  $('[data-abrir-menu]').addEventListener('click', () => abrirDialogo(menu));
  $$('a', menu).forEach(a => a.addEventListener('click', () => fecharDialogo(menu)));
}

function iniciarManifesto() {
  const el = $('[data-manifesto]');
  const destaques = ['sentimentos', 'florescem', 'mão'];
  el.innerHTML = el.textContent.trim().split(/\s+/).map(p => `<span${destaques.some(d => normalizar(p).startsWith(normalizar(d))) ? ' class="serifa"' : ''}>${p}</span>`).join(' ');
  const palavras = $$('span', el);
  let acesas = -1, topo = 0, altura = 1;
  medidores.push(() => { topo = topoDoc(el); altura = el.offsetHeight; });
  motor.tarefas.push(() => {
    const t = topo - motor.y;
    if (t + altura < -100 || t > motor.vh + 100) return false;
    const prog = reduzido ? 1 : limitar((motor.vh * .82 - t) / (altura + motor.vh * .32));
    const n = Math.round(prog * palavras.length);
    if (n !== acesas) {
      palavras.forEach((p, i) => p.classList.toggle('aceso', i < n));
      acesas = n;
    }
    return false;
  });
}

function iniciarContadores() {
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target);
    const el = e.target, alvo = parseFloat(el.dataset.contar), casas = +(el.dataset.casas || 0);
    const fmt = v => v.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas });
    if (reduzido) { el.textContent = fmt(alvo); return; }
    const t0 = performance.now(), dur = 1800;
    const passo = t => {
      const k = limitar((t - t0) / dur), e2 = k === 1 ? 1 : 1 - 2 ** (-10 * k);
      el.textContent = fmt(alvo * e2);
      if (k < 1) requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
  }), { threshold: .6 });
  $$('[data-contar]').forEach(el => io.observe(el));
}

function iniciarDepoimentos() {
  const trilho = $('[data-trilho]');
  trilho.append(...[...trilho.children].map(li => { const c = li.cloneNode(true); c.setAttribute('aria-hidden', 'true'); return c; }));
}

function iniciarContato() {
  const form = $('[data-formulario]');
  const tel = form.telefone;
  tel.addEventListener('input', () => {
    const d = tel.value.replace(/\D/g, '').slice(0, 11);
    tel.value = d.length > 6 ? `(${d.slice(0, 2)}) ${d.slice(2, d.length - 4)}-${d.slice(-4)}` : d.length > 2 ? `(${d.slice(0, 2)}) ${d.slice(2)}` : d;
  });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const invalidos = [form.nome, tel].filter(c => c === tel ? c.value.replace(/\D/g, '').length < 10 : !c.value.trim());
    $$('.campo', form).forEach(c => c.classList.remove('erro'));
    if (invalidos.length) {
      invalidos.forEach(c => c.parentElement.classList.add('erro'));
      invalidos[0].focus();
      return;
    }
    const msg = `Olá, RNCWEB! Sou ${form.nome.value.trim()}.\nOcasião: ${form.ocasiao.value}\n${form.mensagem.value.trim() ? `\n${form.mensagem.value.trim()}\n` : ''}\nMeu WhatsApp: ${tel.value}\nLocal de entrega: ${form.localizacao.value.trim() || 'A combinar'}`;
    open(zapLink(msg), '_blank', 'noopener');
    avisar('Abrindo o WhatsApp…');
  });
}

function iniciarExperiencia(heroiApi, petalas) {
  const corpo = document.body;
  let timer = 0;
  const sair = () => {
    corpo.classList.remove('imersivo');
    raiz.classList.remove('travado');
    clearInterval(timer);
    petalas.intensidade(1);
  };
  $('[data-experiencia]').addEventListener('click', () => {
    scrollTo({ top: 0, behavior: 'auto' });
    corpo.classList.add('imersivo');
    raiz.classList.add('travado');
    petalas.intensidade(2.2);
    $('[data-sair-experiencia]').focus({ preventScroll: true });
    const { itens } = heroiApi;
    let i = itens.findIndex(b => b.getAttribute('aria-checked') === 'true');
    timer = setInterval(() => { i = (i + 1) % itens.length; heroiApi.trocarTom(itens[i]); }, 3200);
  });
  $('[data-sair-experiencia]').addEventListener('click', sair);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && corpo.classList.contains('imersivo')) sair(); });
}

function revelarHeroi() {
  const imgs = [$('.heroi__fundo'), $('[data-lirio-img]')];
  const pronto = () => requestAnimationFrame(() => raiz.classList.add('pronto'));
  Promise.race([
    Promise.all(imgs.map(i => i.decode().catch(() => {}))),
    new Promise(r => setTimeout(r, 2200))
  ]).then(pronto);
}

revelarHeroi();
prepararDialogos();
const heroiApi = iniciarHeroi();
const petalas = iniciarPetalas(heroiApi.heroi);
const carrinho = iniciarCarrinho();
iniciarCabecalho();
iniciarPaginador();
iniciarCilindro();
iniciarProdutos(carrinho);
iniciarManifesto();
iniciarRevelar();
iniciarTilt();
iniciarMagnetico();
iniciarBusca(heroiApi);
iniciarMenu();
iniciarContadores();
iniciarDepoimentos();
iniciarContato();
iniciarExperiencia(heroiApi, petalas);
$$('[data-whats]').forEach(a => { a.href = zapLink('Olá, RNCWEB! Gostaria de fazer um pedido.'); });
$('[data-ano]').textContent = new Date().getFullYear();
// RNCWEB
addEventListener('scroll', pedir, { passive: true });
let redimensionar;
addEventListener('resize', () => { cancelAnimationFrame(redimensionar); redimensionar = requestAnimationFrame(medir); });
addEventListener('load', medir);
document.fonts?.ready.then(medir);
medir();
