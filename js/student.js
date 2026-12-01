'use strict';
/* =========================================================
   Student side: cabinet, lessons; shared settings
   ========================================================= */
let LP = null; // current lesson progress context for live updates
function lessonProgressHtml() {
  if (!LP) return '';
  const s = lessonStats(LP.l, LP.sid, LP.cid);
  return `<div class="toc" id="lesson-progress"><div class="toc-head">${I('target', 's16')} Прогресс урока</div><div style="padding:0 8px 8px"><div class="row"><div class="bar grow ${s.pct === 100 ? 'ok' : ''}" role="progressbar" aria-label="Выполнено заданий" aria-valuenow="${s.pct}"><i style="width:${s.pct}%"></i></div><span class="small b">${s.pct}%</span></div><div class="xs muted mt-s">${s.done} из ${s.total} ${plural(s.total, 'задания', 'заданий', 'заданий')} выполнено${s.pct === 100 ? ' — урок пройден' : ''}</div></div></div>`;
}
const myComments = u => Object.entries(S.comments).filter(([k]) => k.startsWith(u.id + '|')).map(([k, c]) => ({ k, c, exId: k.split('|')[2], cid: k.split('|')[1] })).sort((a, b) => b.c.at - a.c.at);

function practiceSpotlight(classes, user) {
  const lesson = lessonOf(PRESENT_SIMPLE_ID);
  const classroom = classes.find(c => c.lessons.some(item => item.id === PRESENT_SIMPLE_ID && item.open));
  if (!lesson?.overview || !classroom) return '';
  const { done, pct } = lessonStats(lesson, user.id, classroom.id);
  const base = `#/s/lesson/${classroom.id}/${lesson.id}`;
  const resume = done && pct < 100 ? nextLessonSection(lesson, user.id, classroom.id) : 0;
  const [topic, ...subtitle] = lesson.title.split(': ');
  const skills = [['reading', 'bookOpen', 'Reading'], ['listening', 'headphones', 'Listening'], ['production', 'mic', 'Speaking'], ['grammar', 'textCursor', 'Grammar']];
  return `<section class="practice-spotlight" aria-labelledby="practice-title">
    <div class="practice-copy"><div class="practice-meta"><span>${esc(lesson.overview.level)}</span><span>${I('clock', 's16')} ${lesson.overview.minutes} мин</span>${done ? `<span>${pct}% пройдено</span>` : ''}</div>
    <h2 id="practice-title" lang="en"><span>${esc(topic)}</span>${subtitle.length ? `<br>${esc(subtitle.join(': '))}` : ''}</h2><p lang="en">${esc(lesson.overview.description)}</p>
    <a class="btn glass-cta" href="${base}?s=${resume}">${pct === 100 ? 'Открыть урок' : done ? 'Продолжить урок' : 'Начать урок'} ${I('right', 's16')}</a></div>
    <div class="practice-skills" aria-label="Быстрый переход к разделам">${skills.map(([key, icon, name]) => {
      const index = lesson.sections.findIndex(sec => sec.id === `${lesson.id}-${key}`);
      return index < 0 ? '' : `<a class="practice-skill skill-${key}" href="${base}?s=${index}"><span class="skill-glass">${I(icon, 's24')}</span><span lang="en">${name}</span>${I('right', 's16')}</a>`;
    }).join('')}</div></section>`;
}

function viewSHome() {
  const u = me(), classes = myClasses(u);
  const inProgress = []; let passed = 0, opened = 0; classes.forEach(c => c.lessons.filter(cl => cl.open).forEach(cl => { const l = lessonOf(cl.id); if (!l) return; opened++; const s = lessonStats(l, u.id, c.id); if (s.pct < 100 && !cl.passed) inProgress.push({ c, cl, l, s }); else passed++; }));
  inProgress.sort((a, b) => Number(b.s.done > 0) - Number(a.s.done > 0));
  const due = dueWords(u).length;
  const cms = myComments(u).slice(0, 3);
  const view = S.prefs[u.id]?.cview || 'list';
  const hour = new Date().getHours(); const hello = hour < 5 ? 'Доброй ночи' : hour < 12 ? 'Доброе утро' : hour < 18 ? 'Добрый день' : 'Добрый вечер';
  const top = inProgress[0];
  const ring = pct => { const r = 26, c = 2 * Math.PI * r; return `<svg class="ring" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="${r}" fill="none" stroke="currentColor" stroke-opacity=".22" stroke-width="6"/><circle cx="32" cy="32" r="${r}" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - pct / 100)}" transform="rotate(-90 32 32)"/><text x="32" y="37" text-anchor="middle" font-size="14" font-weight="650" fill="currentColor">${pct}%</text></svg>`; };
  const heroHtml = top ? (() => { const { c, cl, l, s } = top; const si = s.done ? nextLessonSection(l, u.id, c.id) : 0; return `<section class="continue" aria-label="Продолжить урок">${ring(s.pct)}<div><div class="eyebrow">${s.done ? 'Продолжить урок' : 'Следующий урок'}</div><h2>${esc(l.title)}</h2><div class="sub">${esc(c.title)} · секция «${esc(l.sections[si]?.title || '')}» · ${s.done} из ${s.total} заданий</div><div class="bar"><i style="width:${s.pct}%"></i></div></div><a class="btn" href="#/s/lesson/${c.id}/${cl.id}?s=${si}">${I('play', 's16')} ${s.done ? 'Продолжить' : 'Начать урок'}</a></section>`; })() : '';
  return `${pageHead(`${hello}, ${esc(u.name.split(' ')[0])}`, 'Что сегодня и что осталось сделать.')}
    ${practiceSpotlight(classes, u)}
    ${heroHtml}
    <div class="grid g3">
      <div class="stat"><div class="ibox accent">${I('trophy')}</div><div><div class="k">Пройдено уроков</div><div class="v">${passed}<span class="small muted" style="font-weight:600"> из ${opened}</span></div><div class="s">${opened ? 'Из открытых учителем' : 'Учитель ещё не открыл уроки'}</div></div></div>
      <div class="stat"><div class="ibox">${I('bookOpen')}</div><div><div class="k">Осталось уроков</div><div class="v">${inProgress.length}</div><div class="s">${inProgress.length ? 'Можно начать или продолжить' : 'Всё выполнено'}</div></div></div>
      <a class="stat" href="#/s/words"><div class="ibox indigo">${I('translate')}</div><div><div class="k">Слова на повторении</div><div class="v">${due}</div><div class="s">${due ? 'Нажмите, чтобы повторить' : 'На сегодня всё'}</div></div></a>
    </div>
    ${inProgress.length > 1 ? `<div class="card mt"><div class="card-head"><h2>Другие уроки в процессе</h2></div>${inProgress.slice(1, 5).map(({ c, cl, l, s }) => { const si = s.done ? nextLessonSection(l, u.id, c.id) : 0; return `<div class="list-row">${coverEl(c)}<div class="grow"><div class="b">${esc(l.title)}</div><div class="meta">${esc(c.title)} · следующая секция: ${esc(l.sections[si]?.title || '')}</div></div><div style="width:150px"><div class="row gap-s"><div class="bar grow"><i style="width:${s.pct}%"></i></div><span class="xs b">${s.pct}%</span></div></div><a class="btn sm primary" href="#/s/lesson/${c.id}/${cl.id}?s=${si}">${s.done ? 'Продолжить' : 'Начать'}</a></div>`; }).join('')}</div>` : ''}
    ${cms.length ? `<div class="card"><div class="card-head"><h2>Комментарии учителя</h2></div>${cms.map(({ c, exId, cid }) => { const loc = lessonLoc(exId); const l = loc && lessonOf(loc.lid); const ex = l && findEx(l, exId); const exo = ex && ex.list[ex.i]; const by = userById(c.by); return `<a class="list-row" href="${loc ? `#/s/lesson/${cid}/${loc.lid}?s=${loc.si}` : '#/s/home'}">${avatar(by, 'sm')}<div class="grow"><div class="small b">${esc(exo?.title || 'Задание')} <span class="muted" style="font-weight:500">· ${esc(l?.title || '')}</span></div><div class="small muted" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(c.text)}</div></div><span class="xs muted nowrap">${ago(c.at)}</span>${I('right', 's16')}</a>`; }).join('')}</div>` : ''}
    <div class="card${inProgress.length > 1 || cms.length ? '' : ' mt'}"><div class="card-head"><h2>Мои классы</h2><div class="seg" role="group" aria-label="Вид"><button class="${view === 'list' ? 'on' : ''}" data-act="s-cview" data-v="list" aria-label="Списком">${I('list', 's16')}</button><button class="${view === 'grid' ? 'on' : ''}" data-act="s-cview" data-v="grid" aria-label="Плиткой">${I('grid', 's16')}</button></div></div>
    ${!classes.length ? emptyBox('inbox', 'Классов пока нет', `Попросите преподавателя добавить вас в класс по почте ${u.email}.`) :
      view === 'list' ? classes.map(c => { const open = c.lessons.filter(l => l.open); return `<div class="cls">${coverEl(c)}<div class="grow"><div class="b">${esc(c.title)}</div><div class="row wrap gap-s mt-s"><span class="badge">${I('user')} ${esc(userById(c.teacherId)?.name || '')}</span><span class="badge">${I('book')} ${open.length} ${plural(open.length, 'урок', 'урока', 'уроков')}</span></div></div><button class="btn" data-act="s-class" data-c="${c.id}">Открыть ${I('right', 's16')}</button></div>`; }).join('')
        : `<div class="cls-grid">${classes.map(c => `<button class="tile" data-act="s-class" data-c="${c.id}"><div class="art" style="background:${c.color}">${I(TYPE_ICON[c.type])}</div><div class="body"><div class="b">${esc(c.title)}</div><span class="small muted">${esc(userById(c.teacherId)?.name || '')}</span></div></button>`).join('')}</div>`}</div>`;
}
function studentClassModal(cid) {
  const c = cls_(cid), u = me(); const open = c.lessons.filter(l => l.open);
  const passed = open.filter(cl => cl.passed || lessonStats(lessonOf(cl.id), u.id, cid).pct === 100).length;
  openModal(`<div class="row mb">${coverEl(c)}<div class="grow"><h2 style="margin:0;padding:0">${esc(c.title)}</h2><p class="small muted">Пройдено ${passed} из ${open.length} · преподаватель ${esc(userById(c.teacherId)?.name || '')}</p></div></div>
    <div>${open.length ? open.map((cl, i) => { const l = lessonOf(cl.id); const s = lessonStats(l, u.id, cid); const done = cl.passed || s.pct === 100; return `<div class="lesson-row"><span class="num ${done ? 'ok' : ''}">${done ? I('check', 's16') : i + 1}</span><div class="grow"><div class="b">${esc(l.title)}</div><div class="row gap-s mt-s"><div class="bar" style="width:120px"><i style="width:${s.pct}%"></i></div><span class="xs muted">${done ? 'Пройден' : s.done ? `${s.pct}% выполнено` : 'Ещё не начат'}</span></div></div><a class="btn sm ${done ? '' : 'primary'}" href="#/s/lesson/${c.id}/${cl.id}?s=${!done && s.done ? nextLessonSection(l, u.id, cid) : 0}" data-act="modal-close">${done ? 'Повторить' : s.done ? 'Продолжить' : 'Открыть урок'}</a></div>`; }).join('') : emptyBox('lock', 'Уроки ещё закрыты', 'Преподаватель откроет урок, и он появится здесь.')}</div>`, 'lg');
}
function viewSLesson(cid, lid, q) {
  const c = cls_(cid), l = lessonOf(lid), u = me(); const cl = c?.lessons.find(x => x.id === lid);
  if (!c || !l || !cl || !c.students.includes(u.id)) return emptyBox('lock', 'Урок недоступен', 'Возможно, преподаватель его ещё не открыл.', '<a class="btn mt" href="#/s/home">В кабинет</a>');
  if (!cl.open) return emptyBox('lock', 'Урок закрыт', 'Преподаватель откроет его позже — вы получите уведомление.', '<a class="btn mt" href="#/s/home">В кабинет</a>');
  if (!LP || LP.l !== l || LP.cid !== cid) LP = { l, sid: u.id, cid, was: lessonStats(l, u.id, cid).pct };
  const ctx = { who: u.id, cid, mode: 'student', teacher: false, noReveal: c.settings.hideAnswers };
  const detail = l.overview ? `<div class="lesson-overview"><span>${esc(l.overview.level)}</span><span>${I('clock', 's16')} ${l.overview.minutes} мин</span></div><p lang="en">${esc(l.overview.description)}</p>` : `<p>${esc(c.title)} · ${esc(userById(c.teacherId)?.name || '')}</p>`;
  const top = `${crumbs([['Кабинет', '#/s/home'], [c.title], [l.title]])}<div class="page-head ${l.overview ? 'lesson-hero' : ''}"><div>${l.overview ? `<h1 lang="en">${esc(l.title)}</h1>` : `<h1>${esc(l.title)}</h1>`}${detail}</div></div>`;
  return top + lessonView({ lesson: l, sec: q.s ?? 0, ctx, base: `#/s/lesson/${cid}/${lid}`, asideTop: lessonProgressHtml() });
}

/* ---------- settings (both roles) ---------- */
function viewSettings() {
  const u = me(), theme = document.documentElement.dataset.theme || 'auto';
  return `${pageHead('Настройки', 'Профиль, вход и оформление.')}
    <div style="max-width:680px">
    <form id="pf" class="card"><div class="card-head"><h2>Профиль</h2></div><div class="row mb">${avatar(u, 'lg')}<div><div class="b">${esc(u.name)}</div><div class="small muted">${u.role === 'teacher' ? 'Преподаватель' : 'Ученик'} · ${esc(u.email)}</div></div></div>
      <div class="field"><label class="label" for="pf-n">Имя</label><input class="input" id="pf-n" name="name" value="${esc(u.name)}"></div>
      <div class="field"><label class="label" for="pf-e">Электронная почта</label><input class="input" id="pf-e" value="${esc(u.email)}" disabled></div>
      <div class="field"><span class="label">Цвет аватара</span><div class="row wrap gap-s">${COLORS.map(c => `<label><input type="radio" name="color" value="${c}" ${u.color === c ? 'checked' : ''} class="sr"><span class="color-dot" style="background:${c};display:block"></span></label>`).join('')}</div></div>
      <button class="btn primary">Сохранить профиль</button></form>
    <form id="pwf" class="card"><div class="card-head"><h2>Пароль</h2></div><div class="grid g2"><div class="field"><label class="label" for="pw-o">Текущий пароль</label><input class="input" id="pw-o" type="password" name="old" autocomplete="current-password"></div><div class="field"><label class="label" for="pw-n">Новый пароль</label><input class="input" id="pw-n" type="password" name="nw" minlength="6" autocomplete="new-password"><div class="hint">Минимум 6 символов</div></div></div><button class="btn">Изменить пароль</button></form>
    <div class="card"><div class="card-head"><h2>Оформление</h2></div><div class="seg" role="radiogroup" aria-label="Тема">${[['auto', 'gear', 'Как в системе'], ['light', 'sun', 'Светлая'], ['dark', 'moon', 'Тёмная']].map(([k, ic, l]) => `<button class="${theme === k ? 'on' : ''}" data-act="theme" data-t="${k}" role="radio" aria-checked="${theme === k}">${I(ic, 's16')} ${l}</button>`).join('')}</div></div>
    <div class="card"><div class="card-head"><h2>Данные прототипа</h2></div><p class="small muted">Все данные хранятся только в этом браузере. Если что-то пошло не так, можно вернуть демо-данные.</p><div class="row wrap mt"><button class="btn sm" data-act="reset-data">${I('refresh', 's16')} Сбросить демо-данные</button><button class="btn sm ghost" data-act="logout">${I('logout', 's16')} Выйти из аккаунта</button></div></div>
    </div>`;
}
function settingsAfter() {
  const f = $('#pf'); if (f) f.onsubmit = e => { e.preventDefault(); const u = me(); u.name = f.name.value.trim() || u.name; u.color = f.color.value; save(); render(); toast('Профиль сохранён', 'ok'); };
  const p = $('#pwf'); if (p) p.onsubmit = e => { e.preventDefault(); const u = me(); if (u.pass !== pwHash(p.old.value, u.email)) { toast('Текущий пароль неверный', 'err'); return; } if (p.nw.value.length < 6) { toast('Новый пароль — минимум 6 символов', 'err'); return; } u.pass = pwHash(p.nw.value, u.email); save(); p.reset(); toast('Пароль изменён', 'ok'); };
}
/* lesson complete celebration */
function lessonCompleteCheck() {
  if (!LP || $('#modal-root .overlay')) return;
  const s = lessonStats(LP.l, LP.sid, LP.cid);
  if (s.pct < 100 || LP.was >= 100) { LP.was = s.pct; return; }
  LP.was = 100;
  const c = cls_(LP.cid), open = c.lessons.filter(x => x.open), idx = open.findIndex(x => x.id === LP.l.id);
  const next = open.slice(idx + 1).find(x => lessonStats(lessonOf(x.id), LP.sid, LP.cid).pct < 100) || open.find(x => x.id !== LP.l.id && lessonStats(lessonOf(x.id), LP.sid, LP.cid).pct < 100);
  const exs = LP.l.sections.flatMap(x => x.ex).filter(e => T[e.type]?.auto && !e.hidden);
  const right = exs.filter(e => S.answers[`${LP.sid}|${LP.cid}|${e.id}`]?.ok).length;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const conf = reduce ? '' : `<div class="confetti">${Array.from({ length: 28 }, (_, i) => `<i style="left:${(i * 37) % 100}%;background:${['#14b8a6', '#f59e0b', '#6366f1', '#f43f5e', '#22c55e'][i % 5]};animation-delay:${(i % 7) * .08}s"></i>`).join('')}</div>`;
  openModal(`<div class="done-hero">${conf}<div class="medal">${I('trophy')}</div><h2 style="padding:0">Урок пройден!</h2><p class="muted">${esc(LP.l.title)}</p>
    <div class="grid g3 mt"><div class="stat" style="display:block;text-align:center"><div class="v">${s.total}</div><div class="s">заданий выполнено</div></div><div class="stat" style="display:block;text-align:center"><div class="v">${right}/${exs.length}</div><div class="s">верно с автопроверкой</div></div><div class="stat" style="display:block;text-align:center"><div class="v">${streak(LP.sid)}</div><div class="s">${plural(streak(LP.sid), 'день', 'дня', 'дней')} подряд</div></div></div>
    <div class="modal-actions" style="justify-content:center">${next ? `<a class="btn" href="#/s/home" data-act="modal-close">В кабинет</a><a class="btn primary" href="#/s/lesson/${c.id}/${next.id}" data-act="modal-close">Следующий урок ${I('right', 's16')}</a>` : `<a class="btn primary" href="#/s/home" data-act="modal-close">${I('check', 's16')} В кабинет</a>`}</div></div>`);
  const d = new Date(); (S.activity[LP.sid] ||= {})[ymd(d)] = ((S.activity[LP.sid] || {})[ymd(d)] || 0) + 1; save();
}

const SACT = {
  's-class': el => studentClassModal(el.dataset.c),
  's-cview': el => { (S.prefs[me().id] ||= { modes: ['choose'], per: 10 }).cview = el.dataset.v; save(); render(); },
};
