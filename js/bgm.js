/* 전역 BGM 자동 재생(브라우저 정책 대응 폴백 포함) & 고정 플로팅 컨트롤러 */
window.initSiteBGM = function initSiteBGM() {
  const audio = document.getElementById('siteBgmAudio');
  const player = document.getElementById('bgmPlayer');
  const toggleBtn = document.getElementById('bgmToggleBtn');
  const muteBtn = document.getElementById('bgmMuteBtn');
  const volRange = document.getElementById('bgmVolumeRange');
  const volVal = document.getElementById('bgmVolumeVal');
  const statusEl = document.getElementById('bgmStatusText');
  const dotEl = document.getElementById('bgmDot');

  if (!audio || !player || !toggleBtn || !muteBtn || !volRange) return;

  let userPaused = false;
  let lastVolume = 0.35;
  let awaitingGesture = false;

  audio.loop = true;
  audio.volume = lastVolume;
  volRange.value = String(Math.round(lastVolume * 100));
  if (volVal) volVal.textContent = `${volRange.value}%`;

  function updateUI() {
    const isPlaying = !audio.paused && !audio.ended;
    const isMuted = audio.muted || audio.volume === 0;

    toggleBtn.textContent = isPlaying ? '❚❚' : '▶';
    toggleBtn.setAttribute('aria-label', isPlaying ? 'BGM 일시정지' : 'BGM 재생');
    toggleBtn.title = isPlaying ? '일시정지' : '재생';

    muteBtn.textContent = isMuted ? '🔇' : '🔊';
    muteBtn.setAttribute('aria-label', isMuted ? '음소거 해제' : '음소거');
    muteBtn.title = isMuted ? '음소거 해제' : '음소거';

    if (dotEl) {
      dotEl.classList.remove('playing', 'waiting', 'paused');
      if (isPlaying) dotEl.classList.add('playing');
      else if (awaitingGesture) dotEl.classList.add('waiting');
      else dotEl.classList.add('paused');
    }

    if (statusEl) {
      if (isPlaying) {
        statusEl.textContent = isMuted ? 'BGM 음소거' : 'BGM 재생 중';
      } else if (awaitingGesture) {
        statusEl.textContent = '클릭 시 BGM 재생';
      } else {
        statusEl.textContent = 'BGM 일시정지';
      }
    }
  }

  function removeGestureListeners() {
    ['pointerdown', 'keydown', 'touchstart', 'click'].forEach((evt) => {
      document.removeEventListener(evt, handleFirstGesture, true);
    });
  }

  function handleFirstGesture(e) {
    if (userPaused) {
      removeGestureListeners();
      return;
    }
    // 사용자가 컨트롤러의 일시정지 버튼 등을 직접 누른 경우는 해당 버튼 핸들러에 위임
    if (e && e.target && toggleBtn.contains(e.target)) return;
    tryPlay(false);
  }

  function bindGestureFallback() {
    awaitingGesture = true;
    updateUI();
    ['pointerdown', 'keydown', 'touchstart', 'click'].forEach((evt) => {
      document.addEventListener(evt, handleFirstGesture, { capture: true, passive: true });
    });
  }

  async function tryPlay(isInitialAttempt) {
    try {
      await audio.play();
      awaitingGesture = false;
      removeGestureListeners();
      updateUI();
    } catch (err) {
      if (isInitialAttempt) {
        bindGestureFallback();
      } else {
        updateUI();
      }
    }
  }

  toggleBtn.addEventListener('click', async () => {
    if (audio.paused) {
      userPaused = false;
      awaitingGesture = false;
      removeGestureListeners();
      try {
        await audio.play();
      } catch (err) {
        awaitingGesture = true;
      }
    } else {
      userPaused = true;
      awaitingGesture = false;
      removeGestureListeners();
      audio.pause();
    }
    updateUI();
  });

  muteBtn.addEventListener('click', () => {
    if (audio.muted || audio.volume === 0) {
      audio.muted = false;
      if (audio.volume === 0) {
        audio.volume = lastVolume > 0 ? lastVolume : 0.35;
        volRange.value = String(Math.round(audio.volume * 100));
      }
    } else {
      lastVolume = audio.volume || 0.35;
      audio.muted = true;
    }
    if (volVal) volVal.textContent = audio.muted ? '0%' : `${Math.round(audio.volume * 100)}%`;
    updateUI();
  });

  volRange.addEventListener('input', () => {
    const v = Math.max(0, Math.min(100, Number(volRange.value))) / 100;
    audio.volume = v;
    audio.muted = v === 0;
    if (v > 0) lastVolume = v;
    if (volVal) volVal.textContent = `${Math.round(v * 100)}%`;
    updateUI();
  });

  audio.addEventListener('play', updateUI);
  audio.addEventListener('pause', updateUI);
  audio.addEventListener('volumechange', updateUI);

  updateUI();
  tryPlay(true);
};
