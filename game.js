const DIR = { U: [0, -1, 0, 'нагоре', 'up'], D: [0, 1, 180, 'надолу', 'down'], L: [-1, 0, -90, 'наляво', 'left'], R: [1, 0, 90, 'надясно', 'right'] };
const arrow = d => `<svg viewBox="0 0 40 40" style="transform:rotate(${DIR[d][2]}deg)" aria-hidden="true"><path d="M20 5L35 21H26V35H14V21H5z" fill="#4b2456" stroke="#4b2456" stroke-width="3" stroke-linejoin="round"/></svg>`;
const TREE = '<svg class="tree" viewBox="0 0 60 70" aria-hidden="true"><path d="M25 40h10v28H25z" fill="#ff5d73"/><circle cx="30" cy="26" r="25" fill="#2fb7b0"/><circle cx="20" cy="19" r="5" fill="#7fdcd0"/><circle cx="37" cy="31" r="5" fill="#7fdcd0"/></svg>';

let level = Math.min(K.store.get('bloop-paths', 0), LEVELS.length - 1), plan = [], running = false, now = -1, bad = -1, got = new Set(), pos;
const L = () => LEVELS[level];
const at = (x, y) => (L().map[y] || '')[x] || '~';
function startPos() { const y = L().map.findIndex(r => r.includes('S')); return [L().map[y].indexOf('S'), y]; }
const starsLeft = () => [...L().map.join('')].filter(c => c === '*').length - got.size;

function render() {
  K.stars(level, LEVELS.length);
  const m = L().map, box = $('#map');
  box.style.setProperty('--w', m[0].length); box.style.setProperty('--h', m.length);
  box.innerHTML = m.map((r, y) => [...r].map((c, x) => c === '~' ? '' : `<div class="cell land ${(x + y) % 2 ? 'alt' : ''}" style="--x:${x};--y:${y}">${c === '#' ? TREE : c === '*' && !got.has(x + ',' + y) ? K.ICON.star.replace('<svg', '<svg class="goal"') : ''}</div>`).join('')).join('') + `<div id="hero">${K.bloop()}</div>`;
  place(); paintPlan();
  $('#pad').innerHTML = ['L', 'U', 'D', 'R'].map(d => `<button class="arrow" data-d="${d}" aria-label="${K.t(DIR[d][3], DIR[d][4])}">${arrow(d)}</button>`).join('') + `<button class="big" id="go" aria-label="${K.t('Тръгвай', 'Go')}">${K.ICON.play}</button>`;
}
function place() { const h = $('#hero'); h.style.setProperty('--x', pos[0]); h.style.setProperty('--y', pos[1]); }
function paintPlan() {
  const n = Math.max(L().slots, plan.length);
  $('#plan').innerHTML = Array.from({ length: n }, (_, i) => {
    const p = plan[i]; if (!p) return '<div class="slot"></div>';
    return `<div class="slot step ${i === now ? 'now' : ''} ${i === bad ? 'bad' : ''}"><button data-i="${i}" aria-label="${K.t(DIR[p.d][3], DIR[p.d][4])} ${p.n}">${arrow(p.d)}</button>${L().loop ? `<b>×${p.n}</b>` : ''}<button class="del" data-x="${i}" aria-label="${K.t('Махни', 'Remove')}">×</button></div>`;
  }).join('');
}
function ask() {
  if (running) return;
  if (L().loop) return K.say(K.t('Тук има малко място за стрелки. Докосни стрелка, за да се повтори: два пъти, три пъти, до пет.', 'There is little room for arrows here. Tap an arrow to repeat it: two times, three times, up to five.'));
  return K.say(starsLeft() > 1 ? K.t('Нареди стрелки, за да събере Блуп всички звезди. После натисни червеното копче.', 'Line up arrows so Bloop can collect all the stars. Then press the red button.') : K.t('Нареди стрелки, за да стигне Блуп до звездата. После натисни червеното копче.', 'Line up arrows to take Bloop to the star. Then press the red button.'));
}
function load() { plan = []; got = new Set(); pos = startPos(); now = bad = -1; render(); ask(); }

async function run() {
  if (running || !plan.length) { if (!plan.length) ask(); return; }
  running = true; bad = -1; K.hush(); document.body.classList.add('running');
  const fail = async (i, text) => {
    now = -1; bad = i; paintPlan(); await K.say(text);
    got = new Set(); pos = startPos(); running = false; render();
  };
  for (let i = 0; i < plan.length; i++) {
    now = i; paintPlan();
    for (let k = 0; k < plan[i].n; k++) {
      const [dx, dy] = DIR[plan[i].d], x = pos[0] + dx, y = pos[1] + dy, c = at(x, y);
      if (c === '#') { K.sfx.no(); K.shake($('#hero')); return fail(i, K.t('Опа, дърво! Поправи червената стрелка.', 'Oops, a tree! Fix the red arrow.')); }
      pos = [x, y]; $('#hero').classList.remove('hop'); void $('#hero').offsetWidth; $('#hero').classList.add('hop'); place(); K.sfx.hop();
      await wait(430);
      if (c === '~') { K.sfx.splash(); $('#hero').classList.add('sink'); return fail(i, K.t('Цоп! Вода. Поправи червената стрелка.', 'Splash! Water. Fix the red arrow.')); }
      if (c === '*' && !got.has(x + ',' + y)) { got.add(x + ',' + y); K.sfx.star(); const s = [...document.querySelectorAll('.goal')].find(e => { const q = e.parentNode.style; return +q.getPropertyValue('--x') === x && +q.getPropertyValue('--y') === y; }); K.burst(s, 12); if (s) s.remove(); }
    }
    if (!starsLeft()) break;
  }
  now = -1; paintPlan();
  if (starsLeft()) return fail(-1, K.t('Почти! Остана още звезда. Добави или смени стрелки.', 'Nearly! There is still a star left. Add or change some arrows.'));
  K.burst($('#hero')); K.stars(level + 1, LEVELS.length); K.sfx.party();
  await K.say(K.t('Браво! Намери пътя!', 'Well done! You found the way!'));
  const end = level === LEVELS.length - 1;
  if (end) await K.party(K.t('Премина през всички пътеки!', 'You finished every path!'));
  level = end ? 0 : level + 1; K.store.set('bloop-paths', level); running = false; load();
}
$('#stage').addEventListener('click', ev => {
  const b = ev.target.closest('button'); if (!b || running) return;
  if (b.id === 'go') return run();
  bad = -1;
  if (b.dataset.d) {
    if (plan.length >= L().slots) { K.sfx.no(); K.shake($('#plan')); return K.say(L().loop ? K.t('Няма повече място. Докосни стрелка, за да се повтори.', 'No more room. Tap an arrow to repeat it.') : K.t('Няма повече място. Махни някоя стрелка.', 'No more room. Take an arrow away.')); }
    plan.push({ d: b.dataset.d, n: 1 }); K.sfx.tap(); K.say(K.t(DIR[b.dataset.d][3], DIR[b.dataset.d][4]));
  }
  if (b.dataset.x) { plan.splice(+b.dataset.x, 1); K.sfx.back(); }
  else if (b.dataset.i && L().loop) { const p = plan[b.dataset.i]; p.n = p.n % 5 + 1; K.sfx.tap(); K.say(K.num(p.n)); }
  paintPlan();
});
pos = startPos();
K.game({ name: ['Пътеките на Блуп', 'Bloop Paths'], about: ['Нареди стрелките и гледай как Блуп тръгва.', 'Line up the arrows and watch Bloop go.'], start: load, render: () => { if (!running) render(); }, ask });
