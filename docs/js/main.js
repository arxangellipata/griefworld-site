const SERVER_IP = '185.9.145.8:43020';
const STATUS_API = 'https://api.mcsrvstat.us/2/' + SERVER_IP;

function setStatus(state, label, extra) {
  const dots = document.querySelectorAll('#statusDot, #statusDot2');
  dots.forEach(d => {
    d.classList.remove('online', 'offline');
    if (state === 'online') d.classList.add('online');
    else if (state === 'offline') d.classList.add('offline');
  });
  document.getElementById('statusText').textContent = label;
  document.getElementById('statusText2').textContent = label;
  if (extra) document.getElementById('statusMotd').textContent = extra;
}

async function checkStatus() {
  document.getElementById('statusText').textContent = 'Проверяем статус сервера...';
  document.getElementById('statusText2').textContent = 'Проверяем статус...';
  try {
    const res = await fetch(STATUS_API, { cache: 'no-store' });
    const data = await res.json();
    if (data && data.online) {
      const on = data.players ? (data.players.online || 0) : 0;
      const max = data.players ? (data.players.max || '—') : '—';
      const ver = data.version || '1.16.5';
      document.getElementById('statPlayers').textContent = on;
      document.getElementById('statusPlayers2').textContent = on;
      document.getElementById('statusMax2').textContent = max;
      document.getElementById('statusVersion').textContent = 'Версия: ' + ver;
      let motd = '';
      if (data.motd && data.motd.clean) {
        motd = Array.isArray(data.motd.clean) ? data.motd.clean.join(' · ') : data.motd.clean;
      }
      setStatus('online', 'Сервер онлайн', motd);
    } else {
      document.getElementById('statPlayers').textContent = '—';
      document.getElementById('statusPlayers2').textContent = '—';
      document.getElementById('statusMax2').textContent = '—';
      document.getElementById('statusVersion').textContent = 'Версия: —';
      setStatus('offline', 'Сервер оффлайн или недоступен');
    }
  } catch (e) {
    document.getElementById('statPlayers').textContent = '—';
    document.getElementById('statusPlayers2').textContent = '—';
    document.getElementById('statusMax2').textContent = '—';
    document.getElementById('statusVersion').textContent = 'Версия: —';
    setStatus('offline', 'Не удалось получить статус');
  }
}

/* copy IP */
document.getElementById('copyIp').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(SERVER_IP);
  } catch (e) {
    const ta = document.createElement('textarea');
    ta.value = SERVER_IP;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
  }
  const btn = document.getElementById('copyIp');
  const old = btn.textContent;
  btn.textContent = 'Скопировано!';
  setTimeout(() => btn.textContent = old, 1600);
});

/* buy modal */
document.getElementById('refreshStatus').addEventListener('click', checkStatus);

const modal = document.getElementById('buyModal');
const modalTier = document.getElementById('modalTier');
document.querySelectorAll('[data-buy]').forEach(btn => {
  btn.addEventListener('click', () => {
    modalTier.textContent = btn.getAttribute('data-buy');
    modal.hidden = false;
  });
});
document.getElementById('modalClose').addEventListener('click', () => modal.hidden = true);
modal.addEventListener('click', e => { if (e.target === modal) modal.hidden = true; });
document.getElementById('modalContact').href = '#top';

/* burger menu */
const burger = document.getElementById('burger');
const menu = document.querySelector('.menu');
burger.addEventListener('click', () => menu.classList.toggle('open'));
menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => menu.classList.remove('open')));

/* reveal on scroll */
const io = new IntersectionObserver(entries => {
  entries.forEach(en => {
    if (en.isIntersecting) {
      en.target.classList.add('visible');
      io.unobserve(en.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('.card, .step, .rules li, .status-card').forEach(el => {
  el.classList.add('reveal');
  io.observe(el);
});

checkStatus();
setInterval(checkStatus, 60000);
