/* ==========================================================
   Jayvee Ardina — personal site interactions
   - live Quezon City clock
   - DXC tenure computed from start date (no hard-coded numbers)
   - interactive terminal (help, whoami, skills, ...)
   - skill filters, copy-email, active nav, scroll progress
   ========================================================== */

(function () {
  'use strict';

  const EMAIL = 'jayveeardina2@gmail.com';
  const LINKEDIN = 'https://www.linkedin.com/in/jayvee-ardina';
  const RESUME = 'assets/Jayvee-Ardina-Resume.pdf';
  const DXC_START = new Date(2022, 9, 1); // Oct 2022 (months are 0-based)

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /* ---------- Year + tenure ---------- */
  function monthsSince(start) {
    const now = new Date();
    return (now.getFullYear() - start.getFullYear()) * 12 + (now.getMonth() - start.getMonth());
  }
  function tenureLabel() {
    const m = monthsSince(DXC_START);
    const y = Math.floor(m / 12), r = m % 12;
    return `${y} yr${y === 1 ? '' : 's'}${r ? ` ${r} mo` : ''}`;
  }
  $('#year').textContent = new Date().getFullYear();
  $('#tenure').textContent = tenureLabel();
  $('#tenureYears').textContent = `${tenureLabel()} at DXC`;

  /* ---------- Live clock (Asia/Manila) ---------- */
  const clockEl = $('#clock');
  const fmt = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Manila', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false
  });
  const tick = () => { clockEl.textContent = fmt.format(new Date()); };
  tick(); setInterval(tick, 1000);

  /* ---------- Scroll progress + active nav ---------- */
  const progress = $('#progress');
  window.addEventListener('scroll', () => {
    const h = document.documentElement;
    const pct = h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight);
    progress.style.width = `${(pct * 100).toFixed(2)}%`;
  }, { passive: true });

  const navLinks = $$('.strip__nav a');
  const sections = navLinks.map(a => $(a.getAttribute('href'))).filter(Boolean);
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      navLinks.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === `#${e.target.id}`));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach(s => io.observe(s));

  /* ---------- Toast + copy email ---------- */
  const toast = $('#toast');
  let toastTimer;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-on'), 1800);
  }
  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(EMAIL);
      showToast(`Copied ${EMAIL}`);
      return true;
    } catch {
      window.location.href = `mailto:${EMAIL}`;
      return false;
    }
  }
  $('#copyEmail').addEventListener('click', copyEmail);

  /* ---------- Skill filters ---------- */
  const filterBtns = $$('.filter');
  const skillRows = $$('.skills tbody tr');
  function applyFilter(level) {
    filterBtns.forEach(b => {
      const on = b.dataset.filter === level;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', String(on));
    });
    skillRows.forEach(r => r.classList.toggle('is-hidden', level !== 'all' && r.dataset.level !== level));
  }
  filterBtns.forEach(b => b.addEventListener('click', () => applyFilter(b.dataset.filter)));

  /* ---------- Terminal ---------- */
  const out = $('#termOut');
  const form = $('#termForm');
  const input = $('#termIn');
  const status = $('#termStatus');
  const history = [];
  let hIndex = -1;

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function print(html, cls = 'ln-out') {
    const div = document.createElement('div');
    div.className = cls;
    div.innerHTML = html;
    out.appendChild(div);
    out.scrollTop = out.scrollHeight;
  }
  function printCmd(cmd) {
    print(`<span class="prompt__user">jayvee@ardina</span>:~$ ${esc(cmd)}`, 'ln-cmd');
  }

  const COMMANDS = {
    help: {
      desc: 'list commands',
      run() {
        const rows = Object.entries(COMMANDS)
          .filter(([, c]) => !c.hidden)
          .map(([name, c]) => `  ${name.padEnd(12)} ${c.desc}`).join('\n');
        print(rows);
        print('Tip: try  ticket &lt;your message&gt;  to open an email draft.', 'ln-dim');
      }
    },
    whoami: {
      desc: 'short intro',
      run() {
        print('Jayvee Ardina — IT Service Desk Specialist, DXC Technology');
        print(`Quezon City, PH · ${tenureLabel()} at DXC · customer-facing since 2019`, 'ln-dim');
        print('Focus: resolving enterprise IT issues fast, with clear documentation.');
      }
    },
    skills: {
      desc: 'what I work with',
      run() {
        print('<span class="ln-ok">daily   </span> ServiceNow · Windows 10/11 · Microsoft 365 · Active Directory · VPN · hardware');
        print('working  root cause analysis · documentation · new-hire training');
        print('<span class="ln-warn">learning</span> PowerShell · Python · AWS (IAM, EC2, S3, VPC)');
      }
    },
    experience: {
      desc: 'work history',
      run() {
        print('2022-10 → now   IT Service Desk Specialist   DXC Technology');
        print('2022-04 → 09    Customer Service Rep         Sykes');
        print('2019-12 → 21-03 Customer Service Rep         TaskUs');
        print('Full detail: <a href="#experience">/experience</a>', 'ln-dim');
      }
    },
    certs: {
      desc: 'certifications',
      run() {
        print('<span class="ln-ok">✓</span> AWS Certified Cloud Practitioner                    2026');
        print('<span class="ln-ok">✓</span> Microsoft Security, Compliance & Identity Fundamentals 2026');
        print('<span class="ln-ok">✓</span> Civil Service Professional Examination              2023');
      }
    },
    projects: {
      desc: 'project queue',
      run() {
        print('PRJ-0001  <span class="ln-warn">in progress</span>  This website (HTML, CSS, JavaScript)');
        print('PRJ-0002  <span class="ln-warn">planned</span>  PowerShell help desk toolkit');
        print('PRJ-0003  open     next project');
      }
    },
    contact: {
      desc: 'how to reach me',
      run() {
        print(`email     <a href="mailto:${EMAIL}">${EMAIL}</a>`);
        print(`linkedin  <a href="${LINKEDIN}" target="_blank" rel="noopener">linkedin.com/in/jayvee-ardina</a>`);
        print('Type  copy  to copy the email address.', 'ln-dim');
      }
    },
    copy: {
      desc: 'copy my email',
      async run() {
        const ok = await copyEmail();
        print(ok ? `<span class="ln-ok">copied</span> ${EMAIL}` : 'clipboard blocked — opening mail app instead', ok ? 'ln-out' : 'ln-warn');
      }
    },
    resume: {
      desc: 'download résumé PDF',
      run() {
        print(`Downloading… <a href="${RESUME}" download>résumé.pdf</a>`);
        const a = document.createElement('a');
        a.href = RESUME; a.download = ''; document.body.appendChild(a); a.click(); a.remove();
      }
    },
    ticket: {
      desc: 'open a ticket (email draft)',
      run(args) {
        const msg = args.join(' ').trim();
        if (!msg) {
          print('usage: ticket &lt;short description&gt;', 'ln-warn');
          print('e.g.   ticket Need help setting up VPN for a small office', 'ln-dim');
          return;
        }
        const id = 'INC' + String(Date.now()).slice(-7);
        print(`<span class="ln-ok">${id}</span> created · priority P3 · assigned to Jayvee`);
        print('Opening your mail app with the ticket details…', 'ln-dim');
        const subject = encodeURIComponent(`${id}: ${msg.slice(0, 80)}`);
        const body = encodeURIComponent(`Hi Jayvee,\n\n${msg}\n\n— sent from your website`);
        setTimeout(() => { window.location.href = `mailto:${EMAIL}?subject=${subject}&body=${body}`; }, 600);
      }
    },
    goto: {
      desc: 'jump to a section',
      run(args) {
        const target = (args[0] || '').replace(/^\//, '');
        const el = target && document.getElementById(target);
        if (!el) { print('usage: goto about|console|experience|skills|projects|certs|contact', 'ln-warn'); return; }
        el.scrollIntoView({ behavior: 'smooth' });
        print(`→ /${esc(target)}`, 'ln-dim');
      }
    },
    date: {
      desc: 'local time in Quezon City',
      run() {
        print(new Intl.DateTimeFormat('en-PH', { timeZone: 'Asia/Manila', dateStyle: 'full', timeStyle: 'medium' }).format(new Date()));
      }
    },
    clear: { desc: 'clear the screen', run() { out.innerHTML = ''; } },
    sudo: {
      hidden: true,
      run(args) {
        if (args.join(' ').toLowerCase().includes('hire')) {
          print('<span class="ln-ok">[sudo] permission granted.</span> Smart move. Type  contact  to finish the job.');
        } else {
          print('jayvee is not in the sudoers file. This incident will be reported. (Kidding — try  sudo hire jayvee)', 'ln-warn');
        }
      }
    }
  };

  async function run(raw) {
    const line = raw.trim();
    if (!line) return;
    printCmd(line);
    history.unshift(line); hIndex = -1;
    const [name, ...args] = line.split(/\s+/);
    const cmd = COMMANDS[name.toLowerCase()];
    status.textContent = 'running';
    if (cmd) await cmd.run(args);
    else print(`command not found: ${esc(name)} — type  help`, 'ln-warn');
    status.textContent = 'ready';
  }

  form.addEventListener('submit', e => {
    e.preventDefault();
    const v = input.value;
    input.value = '';
    run(v);
  });

  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowUp') {
      if (hIndex < history.length - 1) { hIndex++; input.value = history[hIndex]; }
      e.preventDefault();
    } else if (e.key === 'ArrowDown') {
      if (hIndex > 0) { hIndex--; input.value = history[hIndex]; }
      else { hIndex = -1; input.value = ''; }
      e.preventDefault();
    } else if (e.key === 'Tab') {
      const partial = input.value.trim().toLowerCase();
      const matches = Object.keys(COMMANDS).filter(k => !COMMANDS[k].hidden && k.startsWith(partial));
      if (partial && matches.length === 1) input.value = matches[0] + ' ';
      else if (partial && matches.length > 1) print(matches.join('   '), 'ln-dim');
      e.preventDefault();
    }
  });

  // Click anywhere in the terminal to focus the prompt
  $('#term').addEventListener('click', e => { if (e.target.tagName !== 'A') input.focus({ preventScroll: true }); });

  // Suggested command chips
  $$('.chip').forEach(c => c.addEventListener('click', () => run(c.dataset.cmd)));

  // Press "/" anywhere to jump into the terminal
  document.addEventListener('keydown', e => {
    const typing = ['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName);
    if (e.key === '/' && !typing) {
      e.preventDefault();
      $('#console').scrollIntoView({ behavior: 'smooth' });
      input.focus({ preventScroll: true });
    }
  });

  // Boot message: types once when the terminal first scrolls into view
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let booted = false;
  function boot() {
    if (booted) return; booted = true;
    print('Last login: ' + fmt.format(new Date()) + ' PHT on ttys001', 'ln-dim');
    const demo = 'whoami';
    if (reduce) { run(demo); print('Type  help  for more.', 'ln-dim'); return; }
    let i = 0;
    status.textContent = 'typing';
    const t = setInterval(() => {
      input.value = demo.slice(0, ++i);
      if (i === demo.length) {
        clearInterval(t);
        setTimeout(() => { input.value = ''; run(demo); print('Type  help  for more.', 'ln-dim'); }, 250);
      }
    }, 90);
  }
  new IntersectionObserver((entries, obs) => {
    if (entries[0].isIntersecting) { boot(); obs.disconnect(); }
  }, { threshold: 0.4 }).observe($('#term'));

  /* ---------- One entrance for the hero ---------- */
  document.body.classList.add('is-ready');
})();
