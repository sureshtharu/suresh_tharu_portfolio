{
/* Add your GitHub address here and the GitHub links appear across the page. */
const GITHUB = '';
const EMAIL = 'sureshtharu2270@gmail.com';

const $ = (id) => document.getElementById(id);
const all = (sel, el = document) => [...el.querySelectorAll(sel)];
const root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
root.classList.add('js');

/* ---------- Toast and copy ---------- */
let toastTimer;
const toast = (msg) => {
  if ($('toast').showPopover) { /* top layer, so an enlarged window does not cover it */
    $('toast').popover = 'manual';
    if ($('toast').matches(':popover-open')) $('toast').hidePopover();
    $('toast').showPopover();
  }
  $('toast').textContent = msg;
  $('toast').classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $('toast').classList.remove('show'), 2600);
};
const copy = async (text, msg) => {
  try { await navigator.clipboard.writeText(text); toast(msg); }
  catch { toast('Could not copy. Please select the text instead.'); }
};
all('[data-copy]').forEach((b) => b.addEventListener('click', () => copy(EMAIL, 'Email address copied')));
if (GITHUB) {
  all('[data-link=github]').forEach((a) => { a.href = GITHUB; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.hidden = false; });
  document.querySelector('[data-github]').hidden = false;
  document.querySelector('[data-github-label]').textContent = GITHUB.replace(/^https?:\/\/(www\.)?/, '');
}
document.querySelector('[data-year]').textContent = new Date().getFullYear();

/* ---------- Light and dark: dark first, as designed; the visitor's choice is remembered ---------- */
const isDark = () => root.dataset.mode === 'dark';
let picked = root.dataset.mode;
const applyMode = (mode) => {
  root.dataset.mode = mode;
  $('theme').setAttribute('aria-label', isDark() ? 'Switch to light mode' : 'Switch to dark mode');
  document.querySelector('meta[name=theme-color]').content = isDark() ? '#080b12' : '#f8fafc';
  document.dispatchEvent(new Event('modechange'));
};
const setMode = (mode) => {
  picked = mode;
  try { localStorage.setItem('st-theme', mode); } catch { /* storage blocked: the choice lasts for this visit */ }
  if (mode === root.dataset.mode) return;
  if (!document.startViewTransition || calm.matches) return applyMode(mode);
  const box = $('theme').getBoundingClientRect();
  const x = box.left + box.width / 2, y = Math.max(0, box.top + box.height / 2);
  const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  root.classList.add('swap');
  const change = document.startViewTransition(() => applyMode(mode));
  change.ready.then(() => root.animate(
    { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
    { duration: 700, easing: 'cubic-bezier(.4, 0, .2, 1)', pseudoElement: '::view-transition-new(root)' },
  )).catch(() => {});
  change.finished.catch(() => {}).then(() => root.classList.remove('swap'));
};
$('theme').addEventListener('click', () => setMode(isDark() ? 'light' : 'dark'));
addEventListener('storage', (e) => { if (e.key === 'st-theme' && e.newValue) { picked = e.newValue; applyMode(picked); } });
applyMode(root.dataset.mode);

/* ---------- Code colouring ---------- */
const token = /(\/\/.*|\/\*.*?\*\/|#(?= ).*)|("[^"]*"|`[^`]*`)|\b(const|function|return|class|def|for|in|if|else|print|self|sum|None|console)\b|(@media|--[\w-]+|[\w-]+(?=\())/g;
const paint = (text) => {
  const out = document.createDocumentFragment();
  let at = 0;
  for (const m of text.matchAll(token)) {
    const s = document.createElement('span');
    s.className = m[1] ? 'com' : m[2] ? 'str' : m[3] ? 'kw' : 'fn';
    s.textContent = m[0];
    out.append(text.slice(at, m.index), s);
    at = m.index + m[0].length;
  }
  out.append(text.slice(at));
  return out;
};

/* ---------- Hero editor ---------- */
const files = all('[data-file]').map((s) => [s.dataset.file, s.textContent]);
const tabs = all('#editor [role=tab]');
const results = {
  'suresh.js': () => 'Turning ideas into code',
  'journey.py': () => 'learned C\nlearned Python\nlearned OOP\nlearned Projects\nlearning Backend\nnext: AI engineering',
  'theme.css': () => { setMode(isDark() ? 'light' : 'dark'); return `color-scheme is now ${picked}`; },
};
let open = 0;
const drawCode = () => {
  $('code').replaceChildren(...files[open][1].split('\n').map((line, i) => {
    const row = document.createElement('span');
    row.className = 'ln';
    row.dataset.n = i + 1;
    row.style.setProperty('--i', i);
    if (line.includes('color-scheme:')) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = root.dataset.mode;
      b.setAttribute('aria-label', `Color scheme is ${root.dataset.mode}. Switch it.`);
      b.addEventListener('click', () => $('run').click());
      row.append(paint('  color-scheme'), ': ', b, ';');
    } else row.append(paint(line || ' '));
    return row;
  }));
};
const openFile = (i, focus) => {
  open = i;
  tabs.forEach((t, k) => { t.setAttribute('aria-selected', k === i); t.tabIndex = k === i ? 0 : -1; });
  $('code').setAttribute('aria-labelledby', tabs[i].id);
  $('code').scrollTo(0, 0);
  if (focus) tabs[i].focus();
  drawCode();
  $('out').classList.remove('ran');
  $('out').textContent = 'Press Run to see the output.';
};
tabs.forEach((t, i) => {
  t.addEventListener('click', () => openFile(i));
  t.addEventListener('keydown', (e) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (step) { e.preventDefault(); openFile((i + step + tabs.length) % tabs.length, true); }
  });
});
$('run').addEventListener('click', () => {
  $('code').classList.remove('play');
  void $('code').offsetWidth; /* restart the line-by-line highlight */
  $('code').classList.add('play');
  $('out').textContent = results[files[open][0]]();
  $('out').classList.add('ran');
});
document.addEventListener('modechange', () => {
  const b = document.querySelector('.ln button');
  if (b) { b.textContent = root.dataset.mode; b.setAttribute('aria-label', `Color scheme is ${root.dataset.mode}. Switch it.`); }
});
openFile(0);
$('code').classList.add('play');

/* ---------- Project demos: each opens in a dialog on its demo or its example code ---------- */
all('.snippet').forEach((s) => s.replaceChildren(paint(s.textContent)));
const showTab = (dialog, n) => {
  all('.demo', dialog).forEach((d, i) => { d.hidden = i !== n; });
  all('.flip button', dialog).forEach((b, i) => b.setAttribute('aria-pressed', i === n));
};
all('dialog:not(#palette)').forEach((d) => {
  all('.flip button', d).forEach((b, i) => b.addEventListener('click', () => showTab(d, i)));
  d.querySelector('[data-close]').addEventListener('click', () => d.close());
  d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
  all('[data-win]', d).forEach((b) => b.addEventListener('click', () => {
    if (b.dataset.win === 'full') b.setAttribute('aria-pressed', d.classList.toggle('full'));
    else d.close();
  }));
  d.addEventListener('close', () => { d.classList.remove('full'); d.querySelector('[data-win=full]').setAttribute('aria-pressed', false); });
});
all('[data-open]').forEach((b) => b.addEventListener('click', () => {
  const d = $('dlg-' + b.dataset.open);
  showTab(d, +b.dataset.tab);
  d.showModal();
}));

/* ---------- Terminal ---------- */
const steps = all('.step'), skills = all('.skill');
skills.forEach((el) => all('.chips li', el).forEach((li, n) => li.style.setProperty('--n', n)));
const commands = {
  help: () => 'about, skills, projects, education, journey, contact, theme [light|dark], clear',
  about: () => 'Suresh Tharu, BSc.CSIT student in Kathmandu.\nAspiring Full Stack Developer and AI Engineer.',
  skills: () => all('.skill').map((li) => `${li.querySelector('h3').textContent}: ${all('.chips li', li).map((s) => s.textContent).join(', ')}`).join('\n'),
  projects: () => all('.project').map((el) => `${el.querySelector('h3').textContent}${el.querySelector('.badge') ? ' (coming soon)' : ''}`).join('\n'),
  education: () => 'BSc.CSIT, Ambition Guru College, Kathmandu\n2025 to 2029, currently studying',
  journey: () => steps.map((li) => `[${li.querySelector('.step-status').textContent}] ${li.querySelector('h3').textContent}`).join('\n'),
  contact: () => `${EMAIL}\nlinkedin.com/in/suresh-tharu`,
  theme: (arg) => {
    if (arg && arg !== 'light' && arg !== 'dark') return 'Use: theme light, or theme dark';
    setMode(arg || (isDark() ? 'light' : 'dark'));
    return `Switched to ${picked} mode`;
  },
};
const span = (cls, text) => {
  const s = document.createElement('span');
  s.className = cls;
  s.textContent = text;
  return s;
};
/* Colours one line of output like code: label, values, [status] and (notes) */
const paintLine = (line) => {
  const [, key, rest] = line.match(/^([^:,]+)(:.*)$/) || [, '', line];
  const parts = (rest.match(/\[[^\]]*\]|\([^)]*\)|[:,]\s*|[^:,[(]+/g) || []).map((t) =>
    span(t[0] === '[' ? 'fn' : /[(:,]/.test(t[0]) ? 'com' : 'str', t));
  return key ? [span('kw', key), ...parts] : parts;
};
/* Prints a command with its output; the newest one is the highlighted block */
const say = (line, text, name) => {
  all('.run', $('log')).forEach((r) => r.classList.remove('now'));
  all('#cmds button').forEach((b) => (b.textContent === name ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')));
  const run = document.createElement('div');
  run.className = 'run now';
  run.append(...[[span('com', '$ '), span('fn', line)], ...text.split('\n').map(paintLine)].map((parts, n) => {
    const p = document.createElement('p');
    p.style.setProperty('--i', n);
    p.append(...parts);
    return p;
  }));
  $('log').append(run);
  $('log').scrollTop += run.getBoundingClientRect().top - $('log').getBoundingClientRect().top - 8;
};
const past = [];
let back = 0;
const exec = (raw) => {
  const line = raw.trim();
  if (!line) return;
  past.push(line);
  back = past.length;
  const [name, arg] = line.toLowerCase().split(/\s+/);
  if (name === 'clear') {
    all('#cmds button').forEach((b) => b.removeAttribute('aria-current'));
    return $('log').replaceChildren();
  }
  say(line, Object.hasOwn(commands, name) ? commands[name](arg) : `Unknown command: ${name}. Type help to see the list.`, name);
};
$('tty-form').addEventListener('submit', (e) => { e.preventDefault(); exec($('tty-in').value); $('tty-in').value = ''; });
$('tty-in').addEventListener('keydown', (e) => {
  const step = { ArrowUp: -1, ArrowDown: 1 }[e.key];
  if (!step || !past.length) return;
  e.preventDefault();
  back = Math.min(past.length, Math.max(0, back + step));
  $('tty-in').value = past[back] || '';
});
all('#cmds button').forEach((b) => b.addEventListener('click', () => {
  windows.find((w) => w.win.id === 'tty').open(); /* a command brings its terminal back */
  exec(b.textContent);
}));

exec('about');
exec('skills');

/* ---------- Window buttons: close, minimize, full screen ---------- */
const windows = all('.win').map((win) => {
  const slot = win.parentElement, reopen = slot.querySelector('.reopen');
  const button = (kind) => win.querySelector(`[data-win=${kind}]`);
  const full = (on) => {
    if (on === win.classList.contains('full')) return;
    if (on) {
      windows.forEach((w) => w.full(false));
      slot.style.minHeight = slot.offsetHeight + 'px'; /* keeps the page from jumping */
      win.classList.add('full');
      /* The top layer keeps the window above the header */
      if (win.showPopover) { win.popover = 'manual'; win.showPopover(); }
    } else {
      win.classList.remove('full');
      if (win.showPopover) win.popover = null;
      slot.style.minHeight = '';
    }
    root.style.overflow = on ? 'hidden' : '';
    button('full').setAttribute('aria-pressed', on);
  };
  const minimize = (on) => {
    win.classList.toggle('min', on);
    button('min').setAttribute('aria-expanded', !on);
  };
  button('close').addEventListener('click', () => { full(false); minimize(false); win.hidden = true; reopen.hidden = false; reopen.focus(); });
  button('min').addEventListener('click', () => { full(false); minimize(!win.classList.contains('min')); });
  /* A project card's green button opens its live demo instead */
  if (!win.matches('.project')) button('full').addEventListener('click', () => { minimize(false); full(!win.classList.contains('full')); });
  reopen.addEventListener('click', () => { reopen.hidden = true; win.hidden = false; button('close').focus(); });
  return { win, full, open: () => { if (win.hidden) { reopen.hidden = true; win.hidden = false; } minimize(false); } };
});
addEventListener('keydown', (e) => { if (e.key === 'Escape') windows.forEach((w) => w.full(false)); });
/* Tabbing out of a full-screen window returns it to the page */
document.addEventListener('focusin', (e) => windows.forEach((w) => { if (!w.win.contains(e.target)) w.full(false); }));

/* ---------- Text: split into words that come in as you scroll ---------- */
const splitWords = (el) => {
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), nodes = [];
  while (walk.nextNode()) nodes.push(walk.currentNode);
  let n = 0;
  nodes.forEach((node) => node.replaceWith(...node.data.split(/(\s+)/).filter(Boolean).map((part) => {
    if (!part.trim()) return part;
    const w = span('w', part);
    w.style.setProperty('--n', n++);
    return w;
  })));
};
/* The heading is typed letter by letter once, then stays.
   Screen readers get it as one still sentence. */
const TYPING = { letter: 80, start: 500 }; /* milliseconds */
const typeHeading = (el) => {
  el.setAttribute('aria-label', el.innerText.replace(/\s+/g, ' ').trim());
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), nodes = [];
  while (walk.nextNode()) nodes.push(walk.currentNode);
  nodes.forEach((node) => node.replaceWith(...[...node.data].map((part) => span(part.trim() ? 'ch off' : 'ch space off', part))));
  const letters = all('.ch', el);
  let count = 0, timer = 0, inView = false;
  const next = () => {
    count++;
    letters.forEach((ch, n) => { ch.classList.toggle('off', n >= count); ch.classList.toggle('now', n === count - 1); });
    if (count < letters.length) timer = setTimeout(next, TYPING.letter + Math.random() * 40);
    else el.classList.add('resting');
  };
  /* Runs only while the heading can be seen, so the start is never missed */
  const update = () => {
    clearTimeout(timer);
    if (inView && !document.hidden && count < letters.length) timer = setTimeout(next, TYPING.start);
  };
  document.addEventListener('visibilitychange', update);
  new IntersectionObserver((entries) => { inView = entries.at(-1).isIntersecting; update(); }).observe(el);
};
let texts = [], boxes = [];
if (!calm.matches) {
  all('.step .card > p:last-child').forEach(splitWords); /* these follow their own number */
  typeHeading(document.querySelector('h1'));
  boxes = all('.slot, .edu');
  boxes.forEach((el) => el.classList.add('rise'));
  texts = all('.about-text, .profile-role, .quote, .fact h3 ~ p, .project-body > p, .contact-value');
  texts.forEach((el) => { splitWords(el); el.classList.add('tx'); });
  void root.offsetHeight; /* start hidden, so the first screen animates too */
}

/* ---------- Scroll: active link and journey line ---------- */
const sections = all('main > section[id]'), links = all('.main-nav a, .section-links a');
let queued = false, reached = 0;
const onScroll = () => {
  queued = false;
  const vh = innerHeight;
  const box = $('timeline').getBoundingClientRect();
  const end = steps[4].offsetTop / $('timeline').offsetHeight + .04;
  /* Everything appears once and then stays, so scrolling back up never hides what someone is reading */
  const w = reached = calm.matches ? end : Math.min(end, Math.max(reached, (vh * .7 - box.top) / box.height));
  $('timeline').style.setProperty('--w', w.toFixed(3));
  steps.forEach((s) => s.classList.toggle('on', s.offsetTop / box.height <= w - .02));
  steps[5].classList.toggle('up', w >= end - .001); /* the next step shows once the line has arrived */
  const atEnd = scrollY + vh >= root.scrollHeight - 4;
  /* Measured without the slide-in offset, so a box never flickers at the edge */
  const tops = boxes.map((el) => (el.offsetParent ? el.offsetParent.getBoundingClientRect().top + el.offsetTop : Infinity));
  let col = 0;
  boxes.forEach((el, n) => {
    col = n && tops[n] === tops[n - 1] ? col + 1 : 0;
    el.style.setProperty('--c', col);
    if (atEnd || tops[n] < vh * .85) el.classList.add('on');
  });
  texts.map((el) => {
    const inBox = el.closest('.rise');
    return atEnd || calm.matches || (inBox ? inBox.classList.contains('on') : el.getBoundingClientRect().top < vh * .85);
  }).forEach((on, n) => { if (on) texts[n].classList.add('on'); });
  const current = atEnd ? sections.at(-1) : sections.filter((s) => s.getBoundingClientRect().top < vh * .4).at(-1) || sections[0];
  links.forEach((a) => (a.hash === '#' + current.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
};
const queue = () => { if (!queued) { queued = true; requestAnimationFrame(onScroll); } };
addEventListener('scroll', queue, { passive: true });
addEventListener('resize', queue);
new ResizeObserver(queue).observe(document.body); /* closing or shrinking a window moves what is below it */
onScroll();

/* ---------- Kathmandu clock and degree timeline ---------- */
const clockFormat = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kathmandu', hour: '2-digit', minute: '2-digit' });
const tick = () => { $('clock').textContent = `${clockFormat.format(new Date())} (UTC+05:45)`; };
tick();
setInterval(tick, 10000);
const now = new Date();
const degree = [new Date(2025, 0, 1), new Date(2029, 0, 1)];
const passed = Math.min(97, Math.max(3, (now - degree[0]) / (degree[1] - degree[0]) * 100));

/* ---------- Education row: loads once each time it comes into view ---------- */
const eduText = all('.mono-label, h3, div > p, .status-pill', $('edu'));
let textLoaded = false;
const drawLoad = (part) => { /* part runs from 0 to 1 */
  const at = passed * part;
  $('years').style.setProperty('--load', at.toFixed(2));
  document.querySelector('.track b').textContent = part < 1 ? `Loading ${Math.round(at)}%` : `Now ${Math.round(at)}%`;
  all('li', $('years')).forEach((li, n) => li.classList.toggle('lit', at >= n * 25));
  $('years').classList.toggle('loading', part < 1);
  /* The text loads the first time only; later visits just refill the bar */
  if (!textLoaded) eduText.forEach((el, n) => el.classList.toggle('sk', part < (n + 1) / (eduText.length + 1)));
  if (part === 1) textLoaded = true;
};
$('years').setAttribute('aria-label', `Degree timeline from 2025 to 2029: ${Math.round(passed)}% of the time has passed`);
drawLoad(calm.matches ? 1 : 0);
if (!calm.matches) {
  const FILL = 3500; /* milliseconds */
  let inView = false, timer = 0;
  const update = () => {
    clearInterval(timer);
    if (!inView) return;
    if (document.hidden) return drawLoad(1);
    const start = performance.now();
    drawLoad(0);
    timer = setInterval(() => {
      const p = Math.min(1, (performance.now() - start) / FILL);
      drawLoad(p);
      if (p === 1) clearInterval(timer);
    }, 16);
  };
  /* Switching tabs finishes the bar instead of starting it again */
  document.addEventListener('visibilitychange', () => { if (document.hidden && inView) update(); });
  new IntersectionObserver((entries) => {
    inView = entries.at(-1).isIntersecting;
    update();
  }, { rootMargin: '0px 0px -20% 0px' }).observe($('edu')); /* starts as the box appears */
}

/* ---------- Demo: inventory ---------- */
let items = [['Laptop', 1], ['Notebook', 6], ['Headphones', 2], ['USB drive', 3]];
const drawItems = () => {
  const q = $('inv-q').value.trim().toLowerCase();
  const shown = items.filter(([n]) => n.toLowerCase().includes(q));
  $('inv-list').replaceChildren(...shown.map((item) => {
    const li = document.createElement('li');
    const name = document.createElement('span'), qty = document.createElement('b');
    name.textContent = item[0];
    qty.textContent = item[1];
    const button = (sign, label, step) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = sign;
      b.setAttribute('aria-label', `${label} ${item[0]}`);
      b.addEventListener('click', () => { item[1] = Math.max(0, item[1] + step); qty.textContent = item[1]; });
      return b;
    };
    li.append(name, button('−', 'One fewer', -1), qty, button('+', 'One more', 1));
    return li;
  }));
  if (!shown.length) {
    const li = document.createElement('li');
    li.textContent = 'No matching items. Add it below.';
    $('inv-list').append(li);
  }
};
$('inv-q').addEventListener('input', drawItems);
$('inv-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const name = $('inv-new').value.trim();
  if (!name) return $('inv-new').focus();
  items = [[name, 1], ...items];
  $('inv-new').value = $('inv-q').value = '';
  drawItems();
});
drawItems();

/* ---------- Demo: expenses ---------- */
const kinds = [['Food', 'var(--primary)'], ['Transport', 'var(--mock-strong)'], ['Study', 'var(--cyan)']];
const week = [['M', 180, 60, 0], ['T', 220, 60, 120], ['W', 150, 40, 0], ['T', 260, 80, 200], ['F', 210, 60, 0], ['S', 320, 120, 60], ['S', 190, 0, 0]];
const drawExpenses = (pick) => {
  all('#exp-bars i').forEach((bar) => bar.style.setProperty('--h', pick < 0 || +bar.dataset.k === pick ? bar.dataset.v / 540 * 100 : 0));
  const sum = week.reduce((s, d) => s + d.slice(1).reduce((a, v, k) => a + (pick < 0 || k === pick ? v : 0), 0), 0);
  $('exp-total').textContent = 'Rs ' + sum.toLocaleString('en-US');
  all('#exp-seg button').forEach((b, i) => b.setAttribute('aria-pressed', i - 1 === pick));
};
$('exp-bars').innerHTML = week.map(([d, ...v]) => `<div>${v.map((n, k) => `<i data-k="${k}" data-v="${n}" style="--b:${kinds[k][1]};--h:0"></i>`).join('')}${d}</div>`).join('');
$('exp-seg').innerHTML = ['All', ...kinds.map((k) => k[0])].map((n) => `<button type="button">${n}</button>`).join('');
all('#exp-seg button').forEach((b, i) => b.addEventListener('click', () => drawExpenses(i - 1)));
drawExpenses(-1);

/* ---------- Demo: responsive preview ---------- */
all('#resp button').forEach((b) => b.addEventListener('click', () => {
  $('resp').dataset.size = b.dataset.s;
  all('#resp button').forEach((x) => x.setAttribute('aria-pressed', x === b));
}));

/* ---------- Contact form: prepares an email, never claims it was sent ---------- */
const form = $('form');
const rules = {
  name: (v) => (v ? '' : 'Please enter your name.'),
  email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'Please enter a valid email address.'),
  subject: (v) => (v ? '' : 'Please add a subject.'),
  message: (v) => (v.length >= 10 ? '' : 'Please write at least 10 characters.'),
};
const check = (key) => {
  const input = form.elements[key], error = rules[key](input.value.trim());
  $(key + '-error').textContent = error;
  if (error) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid');
  return !error;
};
form.addEventListener('input', (e) => { if (e.target.hasAttribute('aria-invalid')) check(e.target.name); });
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const bad = Object.keys(rules).filter((k) => !check(k));
  if (bad.length) return form.elements[bad[0]].focus();
  const get = (k) => form.elements[k].value.trim();
  const body = `${get('message')}\n\nFrom: ${get('name')} (${get('email')})`;
  const note = document.createElement('p');
  note.textContent = `Your message is ready but not sent yet. Press send in your email app. If no app opened, copy the message and email it to ${EMAIL}.`;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'btn btn-sm';
  button.textContent = 'Copy message';
  button.addEventListener('click', () => copy(body, 'Message copied'));
  $('status').replaceChildren(note, button);
  location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(get('subject'))}&body=${encodeURIComponent(body)}`;
});

/* ---------- CV: a plain download, or the host's save dialog on claude.ai ---------- */
const cv = document.querySelector('[data-cv]');
let saver = null;
window.claude?.use?.('downloads').then((d) => { saver = d; }).catch(() => {});
cv.addEventListener('click', async (e) => {
  if (!saver) return;
  e.preventDefault();
  try {
    const res = await fetch(cv.getAttribute('href'));
    if (!res.ok) throw new Error(res.status);
    await saver.save({ filename: 'Suresh-Tharu-CV.pdf', data: await res.blob() });
  } catch { toast('The CV was not downloaded.'); }
});

/* ---------- Quick search: Command or Control + K ---------- */
const go = (id) => () => { location.hash = id; };
const goals = [
  ['Go to', 'Home', 'i-arrow', go('home'), 'top start'],
  ['Go to', 'About', 'i-arrow', go('about'), 'profile location interests'],
  ['Go to', 'Education', 'i-arrow', go('education'), 'degree college csit study'],
  ['Go to', 'Skills', 'i-arrow', go('skills'), 'frontend backend ai database tools python javascript'],
  ['Go to', 'Projects', 'i-arrow', go('projects'), 'work selected'],
  ['Go to', 'Code editor and terminal', 'i-arrow', go('playground'), 'playground run'],
  ['Go to', 'Learning Journey', 'i-arrow', go('journey'), 'timeline'],
  ['Go to', 'Contact', 'i-arrow', go('contact'), 'message hire form'],
  ['Actions', 'Copy email address', 'i-mail', () => copy(EMAIL, 'Email address copied'), 'contact'],
  ['Actions', 'Download CV', 'i-download', () => cv.click(), 'resume pdf'],
  ['Actions', () => (isDark() ? 'Switch to light mode' : 'Switch to dark mode'), 'i-sun', () => setMode(isDark() ? 'light' : 'dark'), 'theme colour color'],
  ['Actions', 'Open LinkedIn', 'i-linkedin', () => window.open('https://www.linkedin.com/in/suresh-tharu', '_blank', 'noopener'), 'social'],
  ['Demos', 'Try the inventory demo', 'i-layout', () => document.querySelector('[data-open=inv][data-tab="0"]').click(), 'project python'],
  ['Demos', 'Try the expense tracker demo', 'i-layout', () => document.querySelector('[data-open=exp][data-tab="0"]').click(), 'project python chart'],
].map(([group, name, icon, run, words]) => ({ group, icon, run, words, name: () => (typeof name === 'function' ? name() : name) }));
const palette = $('palette'), palIn = $('pal-in'), palList = $('pal-list');
let shown = [], at = 0;
const pick = (n) => {
  at = n;
  all('[role=option]', palList).forEach((o, k) => o.setAttribute('aria-selected', k === n));
  if (shown[n]) { palIn.setAttribute('aria-activedescendant', `pal-${n}`); $(`pal-${n}`).scrollIntoView({ block: 'nearest' }); }
  else palIn.removeAttribute('aria-activedescendant');
};
const runGoal = (n) => { const goal = shown[n]; if (goal) { palette.close(); goal.run(); } };
const search = () => {
  const terms = palIn.value.toLowerCase().split(/\s+/).filter(Boolean);
  shown = goals.filter((g) => terms.every((term) => `${g.group} ${g.name()} ${g.words}`.toLowerCase().includes(term)));
  palList.replaceChildren(...shown.flatMap((g, n) => {
    const row = document.createElement('div');
    row.id = `pal-${n}`;
    row.setAttribute('role', 'option');
    row.innerHTML = `<svg class="icon" aria-hidden="true"><use href="#${g.icon}"/></svg>`;
    row.append(g.name());
    row.addEventListener('pointermove', () => { if (at !== n) pick(n); });
    row.addEventListener('click', () => runGoal(n));
    if (n && shown[n - 1].group === g.group) return [row];
    const title = document.createElement('p');
    title.setAttribute('role', 'presentation');
    title.textContent = g.group;
    return [title, row];
  }));
  $('pal-none').textContent = shown.length ? '' : 'Nothing found. Try "skills" or "email".';
  pick(0);
  palList.scrollTop = 0;
};
const openPalette = () => {
  if (document.querySelector('dialog[open]')) return;
  palIn.value = '';
  palette.showModal();
  search();
  palIn.focus();
};
$('find').addEventListener('click', openPalette);
$('pal-close').addEventListener('click', () => palette.close());
palette.addEventListener('click', (e) => { if (e.target === palette) palette.close(); });
palIn.addEventListener('input', search);
palIn.addEventListener('keydown', (e) => {
  const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
  if (step && shown.length) { e.preventDefault(); pick((at + step + shown.length) % shown.length); }
  if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); runGoal(at); }
});
addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    if (palette.open) palette.close(); else openPalette();
  }
});
if (!/Mac|iPhone|iPad/.test(navigator.platform)) document.querySelector('#find kbd').textContent = 'Ctrl K';

/* ---------- Hero drawing leans towards the pointer ---------- */
if (!calm.matches) {
  const hero = $('home'), visual = document.querySelector('.visual');
  const lean = (x, y) => { visual.style.setProperty('--px', x.toFixed(3)); visual.style.setProperty('--py', y.toFixed(3)); };
  hero.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const box = hero.getBoundingClientRect();
    lean((e.clientX - box.left) / box.width * 2 - 1, (e.clientY - box.top) / box.height * 2 - 1);
  });
  hero.addEventListener('pointerleave', () => lean(0, 0));
}
}
