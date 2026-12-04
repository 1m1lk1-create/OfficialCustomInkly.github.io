/* ============================================================
   «Позы и референсы» — грузится только при первом открытии вкладки.
   Идея (поза + персонаж + палитра) генерируется прямо в браузере, без сети.
   Картинки подтягиваются из интернета (Safebooru/Danbooru, только safe),
   маленькими порциями, по требованию, с ленивой загрузкой.
   ============================================================ */
(() => {
const R = window.refs = { pose:null, ch:null, pimgs:[], cimgs:[], pst:'', cst:'' };

const POSES = [
  ['standing','Стоит прямо','Standing'],['sitting','Сидит','Sitting'],['kneeling','Стоит на коленях','Kneeling'],
  ['lying','Лежит','Lying down'],['crouching','Присел','Crouching'],['jumping','В прыжке','Jumping'],
  ['running','Бежит','Running'],['walking','Идёт','Walking'],['fighting_stance','Боевая стойка','Fighting stance'],
  ['leaning_forward','Наклонился вперёд','Leaning forward'],['looking_back','Оглядывается назад','Looking back'],
  ['arms_up','Руки вверх','Arms up'],['arms_behind_back','Руки за спиной','Arms behind back'],
  ['hand_on_hip','Рука на бедре','Hand on hip'],['crossed_arms','Скрестил руки','Crossed arms'],
  ['hugging_own_legs','Обнимает колени','Hugging own legs'],['on_back','Лежит на спине','On back'],
  ['on_stomach','Лежит на животе','On stomach'],['squatting','Сидит на корточках','Squatting'],
  ['reaching','Тянется рукой','Reaching out'],['stretching','Потягивается','Stretching'],
  ['outstretched_arm','Рука вытянута вперёд','Outstretched arm'],['head_rest','Подпёр голову рукой','Head rest'],
  ['hands_in_pockets','Руки в карманах','Hands in pockets'],['from_behind','Вид со спины','From behind'],
  ['from_above','Ракурс сверху','From above'],['from_below','Ракурс снизу','From below'],
  ['leaning_back','Откинулся назад','Leaning back'],['waving','Машет рукой','Waving'],
  ['pointing','Указывает пальцем','Pointing'],['salute','Салютует','Salute'],['seiza','Сидит на пятках','Seiza']
].map(([tag,ru,en]) => ({tag,ru,en}));

const ARCH = [
  ['knight','рыцарь','knight'],['witch','ведьма','witch'],['vampire','вампир','vampire'],['cat_girl','кошкодевочка','cat girl'],
  ['pirate','пират','pirate'],['samurai','самурай','samurai'],['ninja','ниндзя','ninja'],['angel','ангел','angel'],
  ['demon_girl','демоница','demon'],['elf','эльф','elf'],['princess','принцесса','princess'],['detective','детектив','detective'],
  ['mermaid','русалка','mermaid'],['fox_girl','кицунэ','fox girl'],['astronaut','космонавт','astronaut'],['chef','шеф-повар','chef'],
  ['android','андроид','android'],['maid','горничная','maid'],['mage','маг','mage'],['pilot','лётчик','pilot']
].map(([tag,ru,en]) => ({tag,ru,en}));
const HAIR = [
  ['white_hair','белые','white'],['black_hair','чёрные','black'],['pink_hair','розовые','pink'],['blue_hair','синие','blue'],
  ['red_hair','красные','red'],['silver_hair','серебристые','silver'],['purple_hair','фиолетовые','purple'],
  ['green_hair','зелёные','green'],['orange_hair','рыжие','orange'],['blonde_hair','светлые','blonde']
].map(([tag,ru,en]) => ({tag,ru,en}));
const CUT = [['long_hair','длинные','long'],['short_hair','короткие','short'],['ponytail','хвост','ponytail'],['twintails','два хвоста','twintails'],['braid','коса','braid'],['messy_hair','растрёпанные','messy']]
  .map(([tag,ru,en]) => ({tag,ru,en}));
const EYES = [['красные','red'],['золотые','golden'],['голубые','blue'],['зелёные','green'],['разные (гетерохромия)','heterochromia'],['фиолетовые','purple'],['почти закрытые, сонные','sleepy half-closed']];
const OUTFIT = [['плащ с капюшоном','hooded cloak'],['школьная форма','school uniform'],['броня','armor'],['худи и шорты','hoodie and shorts'],['кимоно','kimono'],['платье с рюшами','ruffled dress'],['комбинезон','jumpsuit'],['военный китель','military coat'],['пижама','pajamas'],['готик-лолита','gothic lolita'],['спортивная форма','sportswear']];
const ACC = [['очки','glasses'],['шрамы','scars'],['наушники','headphones'],['длинный шарф','long scarf'],['перчатки','gloves'],['цветок в волосах','flower in hair'],['маска','mask'],['колокольчик','bell'],['повязка на глазу','eyepatch'],['пирсинг','piercings'],['рога или ушки','horns or ears'],['плед на плечах','blanket on shoulders']];
const MOOD = [['ленивый','lazy'],['самоуверенный','cocky'],['застенчивый','shy'],['злой, но добрый внутри','grumpy but kind'],['весёлый','cheerful'],['уставший','tired'],['хитрый','sly'],['сонный','sleepy'],['серьёзный','serious']];

const pick = a => a[Math.floor(Math.random() * a.length)];
const L = o => (typeof lang !== 'undefined' && lang === 'en') ? (o.en || o[1]) : (o.ru || o[0]);
const LX = a => (typeof lang !== 'undefined' && lang === 'en') ? a[1] : a[0];   // для пар [ru,en]

function hsl2hex(h, s, l){
  h = ((h % 360) + 360) % 360; s /= 100; l /= 100;
  const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
  const f = n => Math.round(255 * (l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))));
  return '#' + [f(0), f(8), f(4)].map(x => x.toString(16).padStart(2, '0')).join('');
}
function palette(){
  const h = Math.random() * 360, s = 50 + Math.random() * 25;
  return [hsl2hex(h, s, 18 + Math.random() * 10), hsl2hex(h + 25, s, 45 + Math.random() * 10), hsl2hex(h + 180, s + 5, 55 + Math.random() * 10), hsl2hex(h + 35, s - 15, 82 + Math.random() * 8)];
}
function newChar(){
  return { arch: pick(ARCH), hair: pick(HAIR), cut: pick(CUT), eyes: pick(EYES), outfit: pick(OUTFIT), acc: pick(ACC), mood: pick(MOOD), pal: palette() };
}

/* ---------- картинки из интернета ---------- */
const HOSTS = ['https://safebooru.donmai.us', 'https://danbooru.donmai.us'];
const EXT = /\.(jpe?g|png|webp|avif|gif)(\?|$)/i;
let goodAttempt = 0;
async function booru(tags, want){
  const attempts = [];
  HOSTS.forEach(h => [Math.min(tags.length, 2), 1].filter((k, i, a) => a.indexOf(k) === i).forEach(k => attempts.push({ h, k })));
  const order = attempts.map((a, i) => i).sort((a, b) => ((a - goodAttempt + attempts.length) % attempts.length) - ((b - goodAttempt + attempts.length) % attempts.length));
  for(const i of order){
    const a = attempts[i];
    const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 9000);
    try{
      const q = tags.slice(0, a.k).join(' ') + ' order:random';
      const r = await fetch(`${a.h}/posts.json?limit=24&only=id,rating,large_file_url,preview_file_url,is_banned,is_deleted&tags=${encodeURIComponent(q)}`, { signal: ctl.signal });
      clearTimeout(to);
      if(!r.ok) continue;
      const j = await r.json();
      const out = (Array.isArray(j) ? j : []).filter(p => p.rating === 'g' && !p.is_banned && !p.is_deleted)
        .map(p => ({ id: p.id, url: [p.large_file_url, p.preview_file_url].find(u => u && EXT.test(u)), page: `${a.h}/posts/${p.id}` }))
        .filter(x => x.url).slice(0, want);
      if(out.length){ goodAttempt = i; return out; }
    }catch(e){ clearTimeout(to); }
  }
  return null;
}

let busy = false;
const say = ev => { try { window.dispatchEvent(new CustomEvent('inkli:say', { detail: ev })); } catch {} };
async function loadPose(){
  R.pst = 'load'; R.pimgs = []; render();
  R.pimgs = await booru([R.pose.tag, 'solo'], 6) || [];
  R.pst = R.pimgs.length ? 'ok' : 'err'; render();
}
async function loadChar(){
  const c = R.ch; R.cst = 'load'; R.cimgs = []; render();
  R.cimgs = await booru([c.arch.tag, c.hair.tag, 'solo'], 4) || [];
  R.cst = R.cimgs.length ? 'ok' : 'err'; render();
}
window.refsPose = async () => { if(busy) return; busy = true; R.pose = pick(POSES.filter(p => p !== R.pose)); say('refs_roll'); await loadPose(); busy = false; };
window.refsChar = async () => { if(busy) return; busy = true; R.ch = newChar(); say('refs_roll'); await loadChar(); busy = false; };
window.refsAll  = async () => { if(busy) return; busy = true; R.pose = pick(POSES.filter(p => p !== R.pose)); R.ch = newChar(); say('refs_roll'); await Promise.all([loadPose(), loadChar()]); busy = false; };
window.refsMorePose = async () => { if(busy || !R.pose) return; busy = true; await loadPose(); busy = false; };
window.refsMoreChar = async () => { if(busy || !R.ch) return; busy = true; await loadChar(); busy = false; };
window.refsSetMode = v => { refsMode = v; };

/* ---------- отображение ---------- */
const q = s => encodeURIComponent(s);
function links(text){
  return `<div class="rlinks"><span class="muted">${esc(t('refsSearch'))}:</span>
    <a class="btn sm outline" target="_blank" rel="noopener" href="https://www.pinterest.com/search/pins/?q=${q(text)}">Pinterest</a>
    <a class="btn sm outline" target="_blank" rel="noopener" href="https://www.google.com/search?tbm=isch&q=${q(text)}">Google</a>
    <a class="btn sm outline" target="_blank" rel="noopener" href="https://www.artstation.com/search?sort_by=relevance&query=${q(text)}">ArtStation</a></div>`;
}
function grid(imgs, st){
  if(st === 'load') return `<p class="muted">${esc(t('refsLoad'))}</p>`;
  if(st === 'err') return `<p class="muted">${esc(t('refsFail'))}</p>`;
  if(!imgs.length) return '';
  return `<div class="rgrid">${imgs.map(i => `<div class="rimg"><img src="${i.url}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" onclick="openImg(this.src)" onerror="this.parentNode.remove()"></div>`).join('')}</div>`;
}
function chip(k, v){ return `<span class="rchip"><b>${esc(t(k))}:</b> ${esc(v)}</span>`; }

window.refsView = function(){
  const modes = (window.modesList || []).filter(m => m.status === 'approved');
  const cur = modes.find(m => m.id === refsMode);
  const sel = `<div class="prow" style="margin-bottom:1rem">
      <label class="muted" for="refsModeSel">${esc(t('refsMode'))}:</label>
      <select id="refsModeSel" onchange="refsSetMode(this.value);render()" style="max-width:320px">
        <option value="">${esc(t('refsAnyMode'))}</option>
        ${modes.map(m => `<option value="${esc(m.id)}" ${m.id === refsMode ? 'selected' : ''}>${esc(m.title)}</option>`).join('')}
      </select>
      <span class="grow"></span>
      <button class="btn" onclick="refsAll()">${esc(t('refsAll'))}</button></div>`;
  const head = win('heath', `<h2 class="hd">${esc(t('refsTitle'))}${cur ? ' — ' + esc(cur.title) : ''}</h2>${sel}
    <p class="muted" style="margin:0">${esc(t('refsHint'))}</p>`);
  const p = R.pose;
  const poseBox = p ? win('willow', `<h2 class="hd">${esc(t('refsPoseT'))}: ${esc(L(p))}</h2>
      ${grid(R.pimgs, R.pst)}
      <div class="prow" style="margin-top:.8rem"><button class="btn" onclick="refsPose()">${esc(t('refsOtherPose'))}</button>
        <button class="btn outline" onclick="refsMorePose()">${esc(t('refsMoreImg'))}</button></div>
      ${links(p.en + ' pose drawing reference')}`) : '';
  const c = R.ch;
  const charBox = c ? win('ochre', `<h2 class="hd">${esc(t('refsCharT'))}: ${esc(L(c.arch))}</h2>
      <div class="rchips">${chip('refsHair', L(c.hair) + ', ' + L(c.cut))}${chip('refsEyes', LX(c.eyes))}${chip('refsOutfit', LX(c.outfit))}${chip('refsAcc', LX(c.acc))}${chip('refsMood', LX(c.mood))}</div>
      <div class="rpal" title="${esc(t('refsPalette'))}">${c.pal.map(h => `<span style="background:${h}" title="${h}"><i>${h}</i></span>`).join('')}</div>
      ${grid(R.cimgs, R.cst)}
      <div class="prow" style="margin-top:.8rem"><button class="btn" onclick="refsChar()">${esc(t('refsOtherChar'))}</button>
        <button class="btn outline" onclick="refsMoreChar()">${esc(t('refsMoreImg'))}</button></div>
      ${links(c.arch.en + ' ' + c.hair.en + ' hair character design')}`) : '';
  return head + poseBox + charBox;
};

// при первом открытии сразу выдаём идею
if(!R.pose && !R.ch) setTimeout(() => window.refsAll(), 0);
})();
