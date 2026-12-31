// اللغة والصندوق والأقسام
let lang = 'ar'; try { if (localStorage.getItem('lord-lang') === 'en') lang = 'en' } catch {}
const loc = f => lang === 'en' ? f.en : f, ui = () => UI[lang];
{
  const $ = s => document.querySelector(s), ar = n => n.toLocaleString(lang === 'en' ? 'en-US' : 'ar-IQ-u-nu-arab');
  let box = [];
  try { box = JSON.parse(localStorage.getItem('lord-box') || '[]').filter(i => FLAVORS[i]).slice(0, SIZE) } catch {}
  const shots = [];
  window.shop = {
    cur: 0,
    add(i) { if (box.length < SIZE) { box.push(i); draw(); return true } note(ui().over); return false },
    shots(list, fr) { shots.splice(0, 9, ...list); fruit = fr; last = box.length; cards(); draw(); rows(); detail() },
    show(i) {
      const f = FLAVORS[i], s = document.documentElement.style;
      this.cur = i;
      for (const k of ['bg','disc','liq','deep','word','on']) s.setProperty('--' + k, f[k]);
      s.setProperty('--btn', i === 2 ? '#fff4ea' : f.deep); $('#name').textContent = loc(f).name; $('#line').textContent = loc(f).text; detail();
    },
    tab(i) { document.querySelectorAll('#tabs button').forEach((b, j) => b.setAttribute('aria-pressed', i === j)) }
  };
  const note = t => $('#note').textContent = t;
  const img = i => shots[i] ? `<img src="${shots[i]}" alt="">` : '';
  function cards() {
    $('#flavors').innerHTML = FLAVORS.map((f, i) => `<article class="fl" style="background:${f.bg};color:${f.word};--w:${f.word};--b:${f.bg};--l:${f.liq}">
      <h3>${loc(f).name}</h3><p>${loc(f).parts}</p>
      <dl>${ui().taste.map((t, k) => `<dt>${t}</dt><dd role="img" aria-label="${ar(f.taste[k])}/${ar(10)}"><i style="width:${f.taste[k] * 10}%"></i></dd>`).join('')}</dl><div class="step"><button data-plus="${i}" aria-label="${ui().plus} ${loc(f).name}">+</button><output></output><button data-minus="${i}" aria-label="${ui().minus} ${loc(f).name}">−</button></div>
      <div class="pool"></div>${img(i)}<div class="pool front"></div></article>`).join('');
  }
  let last = 0, fruit = [];
  function detail() {
    const i = shop.cur, f = FLAVORS[i], t = ui(), a = t.ana.map(([h, p]) => `<article><h3>${h}</h3><p>${p}</p></article>`);
    $('#ana').innerHTML = `${a[0]}<div class="pic">${img(i)}</div>${a.slice(1).join('')}`;
    const pics = [...(fruit[i] || []), shots[i]];
    $('#pro').innerHTML = loc(f).steps.map(([h, p], k) => `<li><div class="im">${pics[k] ? `<img src="${pics[k]}" alt="">` : ''}</div><h3>${h}</h3><p>${p}</p></li>`).join('');
    document.querySelectorAll('#dish button').forEach((b, k) => b.setAttribute('aria-pressed', k === i));
  }
  function rows() {
    $('#dish').innerHTML = FLAVORS.map((f, i) => `<button data-dish="${i}" style="--b:${f.bg};--w:${f.word}"><b>${loc(f).dish}</b><span>${loc(f).name}</span>${img(i)}</button>`).join('');
    $('#faq').innerHTML = ui().faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('');
  }
  function draw() {
    document.querySelectorAll('.fl').forEach((c, i) => {
      const n = box.filter(b => b === i).length;
      c.querySelector('output').textContent = ar(n);
      c.querySelector('[data-minus]').disabled = !n; c.querySelector('[data-plus]').disabled = box.length >= SIZE;
    });
    $('#crate').innerHTML = Array.from({ length: SIZE }, (_, k) => k < box.length
      ? `<button data-drop="${k}" style="background:${FLAVORS[box[k]].bg}" aria-label="${ui().drop} ${loc(FLAVORS[box[k]]).name}">${img(box[k])}</button>` : '<span></span>').join('');
    document.querySelectorAll('#crate img').forEach((e, k) => { if (k < last) e.style.animation = 'none' });
    last = box.length;
    document.querySelectorAll('[data-count]').forEach(e => e.textContent = ar(box.length));
    $('#total').textContent = `${ar(box.length * PRICE)} ${ui().cur}`;
    $('#left').textContent = box.length < SIZE ? ui().left(ar(SIZE - box.length)) : ui().full;
    $('#order').disabled = box.length < SIZE;
    note('');
    try { localStorage.setItem('lord-box', JSON.stringify(box)) } catch {}
  }
  function words() {
    const t = ui(), h = document.documentElement; h.lang = lang; h.dir = lang === 'en' ? 'ltr' : 'rtl'; document.title = t.brand;
    document.querySelectorAll('[data-t]').forEach(e => e.textContent = t[e.dataset.t]);
    $('#year').textContent = new Date().getFullYear(); $('#footnav').setAttribute('aria-label', t.brand);
    $('#lang').lang = lang === 'en' ? 'ar' : 'en';
    $('#price').textContent = `${ar(PRICE)} ${t.cur}${t.sep}${t.ml}`;
    $('#tabs').setAttribute('aria-label', t.pick); $('#flavors').setAttribute('aria-label', t.flavors);
    $('#tabs').innerHTML = FLAVORS.map((f, i) => `<button aria-pressed="${i === shop.cur}" data-tab="${i}">${loc(f).name}</button>`).join('');
    last = box.length; cards(); draw(); rows(); shop.show(shop.cur);
  }
  $('#lang').onclick = () => { lang = lang === 'en' ? 'ar' : 'en'; try { localStorage.setItem('lord-lang', lang) } catch {} words(); window.relang?.() };
  document.addEventListener('click', e => {
    const d = e.target.closest('button')?.dataset; if (!d) return;
    if (d.plus) shop.add(+d.plus);
    if (d.minus) { box.splice(box.lastIndexOf(+d.minus), 1); last = box.length; draw() }
    if (d.drop) { box.splice(+d.drop, 1); last = box.length; draw() }
    if (d.dish) { shop.tab(+d.dish); if (window.jumpFlavor) jumpFlavor(+d.dish); else shop.show(+d.dish) }
    if (d.tab) (window.goFlavor || (i => { shop.tab(i); shop.show(i) }))(+d.tab);
  });
  $('#add').onclick = () => { if (shop.add(shop.cur)) window.splashNow?.(); else $('#box').scrollIntoView() };
  $('#order').onclick = () => note(ui().done);
  // الهيدر يبقى ثابتًا، ويأخذ خلفية بعد النزول
  const stick = () => $('#bar').classList.toggle('stuck', scrollY > 24);
  addEventListener('scroll', stick, { passive: true }); stick();
  // المقدمة: النص يظهر بعد وصول السائل. وإن تعذّر المشهد ثلاثي الأبعاد تظهر نسخة ثابتة
  $('#top').classList.add('intro');
  window.noStage = () => { if (!window.stage) { document.body.classList.add('nogl'); $('#top').classList.remove('intro') } };
  setTimeout(noStage, 12000);
  words();
}
