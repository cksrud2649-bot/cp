/* 60초 모션 브리핑 iframe 제어 & 극장(Theater) 모달 연동 */
window.initMotionEmbed = function initMotionEmbed() {
  const inlineFrame = document.getElementById('motionInlineFrame');
  const modal = document.getElementById('theaterModal');
  const modalFrame = document.getElementById('motionModalFrame');
  const openBtn = document.getElementById('openTheaterBtn');
  const openHeroBtn = document.getElementById('heroMotionBtn');
  const closeBtn = document.getElementById('closeTheaterBtn');
  const inlineMuteBtn = document.getElementById('inlineMuteBtn');
  const inlineStopBtn = document.getElementById('inlineStopBtn');
  const statusEl = document.getElementById('motionStatus');

  if (!inlineFrame) return;

  let muted = false;

  function send(targetFrame, action, value) {
    if (!targetFrame || !targetFrame.contentWindow) return;
    targetFrame.contentWindow.postMessage({ type: 'motion-control', action, value }, '*');
  }

  function openTheater() {
    send(inlineFrame, 'pause');
    if (modal) {
      if (!modalFrame.getAttribute('src')) {
        modalFrame.setAttribute('src', 'motion.html');
      }
      modal.classList.add('open');
      document.body.style.overflow = 'hidden';
      setTimeout(() => send(modalFrame, 'fit'), 120);
    }
  }

  function closeTheater() {
    send(modalFrame, 'pause');
    if (modal) {
      modal.classList.remove('open');
      document.body.style.overflow = '';
    }
    setTimeout(() => send(inlineFrame, 'fit'), 120);
  }

  if (openBtn) openBtn.addEventListener('click', openTheater);
  if (openHeroBtn) openHeroBtn.addEventListener('click', () => {
    const target = document.getElementById('motion');
    if (target) target.scrollIntoView({ behavior: 'smooth' });
  });
  if (closeBtn) closeBtn.addEventListener('click', closeTheater);

  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeTheater();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal && modal.classList.contains('open')) {
      closeTheater();
    }
  });

  if (inlineMuteBtn) {
    inlineMuteBtn.addEventListener('click', () => {
      muted = !muted;
      send(inlineFrame, muted ? 'mute' : 'unmute');
      send(modalFrame, muted ? 'mute' : 'unmute');
      inlineMuteBtn.textContent = muted ? '음소거 해제' : '음소거';
    });
  }

  if (inlineStopBtn) {
    inlineStopBtn.addEventListener('click', () => {
      send(inlineFrame, 'stop');
      send(modalFrame, 'stop');
    });
  }

  window.addEventListener('message', (e) => {
    const d = e.data;
    if (!d || d.type !== 'motion-state') return;
    if (statusEl) {
      const mm = String(Math.floor(d.t / 60)).padStart(2, '0');
      const ss = String(Math.floor(d.t % 60)).padStart(2, '0');
      statusEl.textContent = `Scene ${d.scene + 1}/5 · ${mm}:${ss} / 01:00 ${d.playing ? '(재생 중)' : '(대기)'}`;
    }
  });
};
