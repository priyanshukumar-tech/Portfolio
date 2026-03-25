document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initNavbar();
  initMobileMenu();
  initTyped();
  initScrollReveal();
  initActiveNav();
  initCounters();
  initSkillFilter();
  initCredTabs();
  initBackToTop();
  initContactForm();
  fetchGitHubStats();
  fetchLeetCodeStats();
});

async function fetchGitHubStats() {
  const container = document.getElementById('github-stats');
  if (!container) return;
  const username = 'priyanshukumar-tech';

  try {

    let repos = '-';
    try {
      const profileRes = await fetch(`https://api.github.com/users/${username}`);
      if (profileRes.ok) {
        const profile = await profileRes.json();
        repos = profile.public_repos ?? 0;
      }
    } catch(e) {}

    const contribRes = await fetch(`https://github-contributions-api.deno.dev/${username}.json`);
    if (!contribRes.ok) throw new Error('Contrib API failed');
    const data       = await contribRes.json();

    const commits = data.totalContributions ?? 0;

    const today = new Date().toISOString().split('T')[0];
    const days  = data.contributions.flat().reverse();
    let streak  = 0;
    for (const d of days) {
      if (d.contributionCount > 0) streak++;
      else if (d.date !== today)   break;
    }

    container.innerHTML = `
      <div class="gh-grid">
        <div class="gh-item">
          <div class="gh-item-val">${commits}</div>
          <div class="gh-item-label">Total Commits</div>
        </div>
        <div class="gh-item">
          <div class="gh-item-val">${streak} &#128293;</div>
          <div class="gh-item-label">Current Streak</div>
        </div>
        <div class="gh-item">
          <div class="gh-item-val">${repos}</div>
          <div class="gh-item-label">Public Repos</div>
        </div>
      </div>
      <div class="gh-bio">
        <a href="https://github.com/${username}" target="_blank" class="gh-profile-link">
          <i class="fab fa-github"></i> View GitHub Profile
        </a>
      </div>`;
  } catch (_) {
    container.innerHTML = `<div class="stat-err"><i class="fas fa-exclamation-circle"></i> Stats unavailable</div>`;
  }
}

function initTheme() {
  const html  = document.documentElement;
  const btn   = document.getElementById('theme-toggle');
  const saved = localStorage.getItem('portfolio-theme') || 'dark';
  html.setAttribute('data-theme', saved);
  btn.addEventListener('click', () => {
    const next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    html.setAttribute('data-theme', next);
    localStorage.setItem('portfolio-theme', next);
  });
}

function initNavbar() {
  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 50);
  }, { passive: true });
}

function initMobileMenu() {
  const toggle = document.getElementById('nav-toggle');
  const menu   = document.getElementById('nav-menu');
  const close  = () => {
    menu.classList.remove('open');
    toggle.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
  };
  toggle.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    toggle.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
  });
  document.querySelectorAll('.nav-link').forEach(l => l.addEventListener('click', close));
  document.addEventListener('click', e => {
    if (!menu.contains(e.target) && !toggle.contains(e.target)) close();
  });
}

function initTyped() {
  const el = document.getElementById('typed-text');
  if (!el) return;
  const words = ['Full Stack Web Developer', 'FrontEnd Developer', 'Backend Developer', 'Ui-Ux Enthusiast'];
  let wi = 0, ci = 0, deleting = false, delay = 120;
  const tick = () => {
    const word = words[wi];
    el.textContent = deleting ? word.slice(0, --ci) : word.slice(0, ++ci);
    delay = deleting ? 55 : 120;
    if (!deleting && ci === word.length) { delay = 1800; deleting = true; }
    if (deleting && ci === 0) { deleting = false; wi = (wi + 1) % words.length; delay = 400; }
    setTimeout(tick, delay);
  };
  tick();
}

function initScrollReveal() {
  const items = document.querySelectorAll('.reveal');
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const siblings = Array.from(entry.target.parentElement.querySelectorAll('.reveal:not(.visible)'));
      const idx = siblings.indexOf(entry.target);
      setTimeout(() => entry.target.classList.add('visible'), Math.min(idx * 80, 300));
      obs.unobserve(entry.target);
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });
  items.forEach(i => obs.observe(i));
}

function initCounters() {
  const cards = document.querySelectorAll('.stat-card');
  if (!cards.length) return;
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const card   = entry.target;
      const target = parseInt(card.getAttribute('data-target'), 10);
      const suffix = card.getAttribute('data-suffix') || '';
      const valEl  = card.querySelector('.stat-value');
      if (!valEl) return;
      let count = 0;
      const step = Math.ceil(target / 40);
      const timer = setInterval(() => {
        count += step;
        if (count >= target) { count = target; clearInterval(timer); }
        valEl.textContent = count + suffix;
      }, 40);
      obs.unobserve(card);
    });
  }, { threshold: 0.3 });
  cards.forEach(c => obs.observe(c));
}

function initSkillFilter() {
  const tabs  = document.querySelectorAll('.skill-tab');
  const items = document.querySelectorAll('.skill-item');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const filter = tab.getAttribute('data-filter');
      items.forEach(item => {
        const cat = item.getAttribute('data-cat');
        item.classList.toggle('hidden', filter !== 'all' && cat !== filter);
      });
    });
  });
}

function initCredTabs() {
  const tabs     = document.querySelectorAll('.cred-tab');
  const contents = document.querySelectorAll('.cred-content');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      contents.forEach(c => c.classList.remove('active'));
      tab.classList.add('active');
      const target = document.getElementById(tab.getAttribute('data-target'));
      if (target) target.classList.add('active');
    });
  });
}

async function fetchLeetCodeStats() {
  const container = document.getElementById('leetcode-stats');
  if (!container) return;

  const username = 'priyanshusingh_01';
  const API_URL  = `https://leetcode-api-faisalshohag.vercel.app/${username}`;

  try {
    const res = await fetch(API_URL);
    if (!res.ok) throw new Error('LeetCode API error');
    const d = await res.json();
    if (d.errors) throw new Error('API returned errors');

    const total  = d.totalSolved  ?? 0;
    const easy   = d.easySolved   ?? 0;
    const medium = d.mediumSolved ?? 0;
    const hard   = d.hardSolved   ?? 0;
    const accept = '55.6%';
    const rank   = d.ranking       != null ? '#' + d.ranking.toLocaleString() : '-';

    const r = 54, cx = 64, cy = 64, C = 2 * Math.PI * r;
    const eLen = total > 0 ? C * (easy / total) : 0;
    const mLen = total > 0 ? C * (medium / total) : 0;
    const hLen = total > 0 ? C * (hard / total) : 0;
    const eOff = -(C * 0.25);
    const mOff = eOff - eLen;
    const hOff = mOff - mLen;

    container.innerHTML = `
      <div class="lc-layout">
        <div class="lc-chart-wrap">
          <svg viewBox="0 0 128 128" class="lc-donut">
            <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="rgba(255,255,255,.06)" stroke-width="14"/>
            <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#22c55e" stroke-width="14"
              stroke-dasharray="${eLen} ${C - eLen}" stroke-dashoffset="${eOff}" stroke-linecap="round"/>
            <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#f59e0b" stroke-width="14"
              stroke-dasharray="${mLen} ${C - mLen}" stroke-dashoffset="${mOff}" stroke-linecap="round"/>
            <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#ef4444" stroke-width="14"
              stroke-dasharray="${hLen} ${C - hLen}" stroke-dashoffset="${hOff}" stroke-linecap="round"/>
            <text x="${cx}" y="${cy - 6}" text-anchor="middle" font-size="22" font-weight="800" fill="var(--text)">${total}</text>
            <text x="${cx}" y="${cy + 14}" text-anchor="middle" font-size="9" fill="var(--muted)">Solved</text>
          </svg>
        </div>
        <div class="lc-right">
          <div class="lc-meta">Acceptance <strong>${accept}</strong> &nbsp; Rank <strong>${rank}</strong></div>
          <div class="lc-rows">
            <div class="lc-row">
              <span class="lc-dot" style="background:#22c55e"></span>
              <span class="lc-rowlabel">Easy</span>
              <span class="lc-rowval" style="color:#22c55e">${easy}</span>
            </div>
            <div class="lc-row">
              <span class="lc-dot" style="background:#f59e0b"></span>
              <span class="lc-rowlabel">Medium</span>
              <span class="lc-rowval" style="color:#f59e0b">${medium}</span>
            </div>
            <div class="lc-row">
              <span class="lc-dot" style="background:#ef4444"></span>
              <span class="lc-rowlabel">Hard</span>
              <span class="lc-rowval" style="color:#ef4444">${hard}</span>
            </div>
          </div>
          <a href="https://leetcode.com/u/${username}" target="_blank" class="lc-link">View Profile</a>
        </div>
      </div>`;
  } catch (_) {
    container.innerHTML = `<p class="stat-err">Live data unavailable.</p>
      <a href="https://leetcode.com/u/${username}" target="_blank" class="lc-link">View LeetCode Profile</a>`;
  }
}

function initActiveNav() {
  const sections = document.querySelectorAll('section[id]');
  const links    = document.querySelectorAll('.nav-link');
  const navH     = document.getElementById('navbar').offsetHeight;
  const update = () => {
    let current = '';
    sections.forEach(s => {
      if (window.scrollY >= s.offsetTop - navH - 80) current = s.id;
    });
    links.forEach(l => {
      l.classList.toggle('active', l.getAttribute('href') === `#${current}`);
    });
  };
  window.addEventListener('scroll', update, { passive: true });
  update();
}

function initBackToTop() {
  const btn = document.getElementById('back-to-top');
  window.addEventListener('scroll', () => {
    btn.classList.toggle('show', window.scrollY > 500);
  }, { passive: true });
  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

function initContactForm() {
  const form     = document.getElementById('contact-form');
  if (!form) return;
  const nameEl   = document.getElementById('name');
  const emailEl  = document.getElementById('email');
  const msgEl    = document.getElementById('message');
  const nameErr  = document.getElementById('name-error');
  const emailErr = document.getElementById('email-error');
  const msgErr   = document.getElementById('message-error');
  const success  = document.getElementById('form-success');
  const submitEl = document.getElementById('submit-btn');

  const ok  = (el, err)      => { err.textContent = ''; el.classList.remove('error'); };
  const bad = (el, err, msg) => { err.textContent = msg; el.classList.add('error'); };
  const isEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

  nameEl.addEventListener('blur',  () => nameEl.value.trim().length < 2   ? bad(nameEl, nameErr, 'At least 2 characters required.') : ok(nameEl, nameErr));
  emailEl.addEventListener('blur', () => !isEmail(emailEl.value.trim())   ? bad(emailEl, emailErr, 'Enter a valid email address.') : ok(emailEl, emailErr));
  msgEl.addEventListener('blur',   () => msgEl.value.trim().length < 10   ? bad(msgEl, msgErr, 'At least 10 characters required.') : ok(msgEl, msgErr));

  form.addEventListener('submit', async e => {
    e.preventDefault();
    let valid = true;
    if (nameEl.value.trim().length < 2)  { bad(nameEl, nameErr, 'At least 2 characters required.'); valid = false; } else { ok(nameEl, nameErr); }
    if (!isEmail(emailEl.value.trim()))  { bad(emailEl, emailErr, 'Enter a valid email address.');  valid = false; } else { ok(emailEl, emailErr); }
    if (msgEl.value.trim().length < 10)  { bad(msgEl, msgErr, 'At least 10 characters required.'); valid = false; } else { ok(msgEl, msgErr); }
    if (!valid) return;

    submitEl.disabled = true;
    submitEl.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';

    try {
      const formData = new FormData(form);
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        body: formData
      });
      const json = await res.json();
      if (json.success) {
        form.reset();
        success.classList.add('show');
        setTimeout(() => success.classList.remove('show'), 6000);
      } else {
        throw new Error(json.message || 'Submission failed');
      }
    } catch (err) {
      alert('Sorry, message could not be sent. Please email me directly at priyanshukr012005@gmail.com');
    } finally {
      submitEl.disabled = false;
      submitEl.innerHTML = '<i class="fas fa-paper-plane"></i> Send Message';
    }
  });
}

function escapeHtml(str) {
  return str.replace(/[&<>"']/g, m =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m])
  );
}
