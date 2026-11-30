/* =====================================================================
   SOULMATESCAN FREE — ГЛАВНЫЙ КОНТРОЛЛЕР ПРИЛОЖЕНИЯ
   - WebRTC онлайн-комнаты (PeerJS) с кодом, ссылкой и QR
   - Асинхронный режим по зашифрованной ссылке (LZ-String)
   - Локальный режим на одном устройстве
   - Интерактивный тест (48 вопросов), анимация 6 нейросетей и настройки AI
   ===================================================================== */

(function () {
  'use strict';

  const PEER_PREFIX = 'soulmatescan-free-v1-';
  const AI_STORAGE_KEY = 'soulmatescan_free_ai_cfg';
  const TOTAL_Q = window.SOULMATE_QUESTIONS.length;

  // ===================================================================
  // СОСТОЯНИЕ ПРИЛОЖЕНИЯ
  // ===================================================================
  const state = {
    mode: null, // 'host' | 'guest' | 'async_p1' | 'async_p2' | 'local_p1' | 'local_p2' | 'demo' | 'shared'
    roomCode: '',
    peer: null,
    conn: null,
    me: { name: '', gender: 'M', answers: {}, done: false },
    partner: { name: '', gender: 'F', answers: {}, progress: 0, done: false, connected: false },
    localP1: null,
    asyncInviter: null,
    quizIndex: 0,
    autoAdvanceTimer: null,
    setupGender: 'M',
    handoffGender: 'F',
    currentReport: null,
    currentP1Raw: null,
    currentP2Raw: null
  };

  // Быстрый доступ к DOM
  const $ = (id) => document.getElementById(id);

  // ===================================================================
  // УТИЛИТЫ (ТОСТЫ, ЭКРАНЫ, БУФЕР, QR, СЖАТИЕ ССЫЛОК)
  // ===================================================================

  function showToast(message, duration = 3200) {
    const container = $('toast-container');
    if (!container) return;
    const el = document.createElement('div');
    el.className = 'toast-item';
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(8px)';
      el.style.transition = 'all 0.25s ease';
      setTimeout(() => el.remove(), 260);
    }, duration);
  }

  function showView(viewId) {
    document.querySelectorAll('.view-section').forEach((sec) => {
      sec.classList.add('hidden');
    });
    const target = $(viewId);
    if (target) {
      target.classList.remove('hidden');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function showTransitionPanel(panelId) {
    ['panel-waiting-online', 'panel-handoff-local', 'panel-async-share'].forEach((id) => {
      $(id)?.classList.add('hidden');
    });
    $(panelId)?.classList.remove('hidden');
    showView('view-transition');
  }

  function generateRoomCode() {
    const chars = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
    let out = '';
    for (let i = 0; i < 6; i++) {
      out += chars[Math.floor(Math.random() * chars.length)];
    }
    return out;
  }

  async function copyToClipboard(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (_) {
      // Переходим на резервный способ
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      return true;
    } catch (_) {
      return false;
    }
  }

  function renderQR(containerEl, text, size = 148) {
    if (!containerEl || typeof QRCode === 'undefined') return;
    containerEl.innerHTML = '';
    try {
      new QRCode(containerEl, {
        text,
        width: size,
        height: size,
        colorDark: '#0B0B14',
        colorLight: '#FFFFFF',
        correctLevel: QRCode.CorrectLevel.L
      });
    } catch (_) {
      containerEl.innerHTML = '<div class="text-[11px] text-slate-600 p-2 text-center">Ссылка слишком длинная для QR — используй кнопку копирования</div>';
    }
  }

  function getBaseUrl() {
    return `${window.location.origin}${window.location.pathname}`;
  }

  // Компактная упаковка ответов для URL (экономит ~45% длины ссылки)
  function packPerson(person) {
    const arr = window.SOULMATE_QUESTIONS.map((q) => {
      const v = person.answers[q.id];
      return v === undefined ? null : v;
    });
    return { n: person.name, g: person.gender, a: arr };
  }

  function unpackPerson(packed) {
    const answers = {};
    if (Array.isArray(packed.a)) {
      window.SOULMATE_QUESTIONS.forEach((q, idx) => {
        if (packed.a[idx] !== null && packed.a[idx] !== undefined) {
          answers[q.id] = packed.a[idx];
        }
      });
    }
    return { name: packed.n || 'Партнёр', gender: packed.g || 'M', answers };
  }

  function encodePayload(obj) {
    return LZString.compressToEncodedURIComponent(JSON.stringify(obj));
  }

  function decodePayload(str) {
    const json = LZString.decompressFromEncodedURIComponent(str);
    if (!json) throw new Error('Не удалось расшифровать ссылку');
    return JSON.parse(json);
  }

  function cleanupPeer() {
    if (state.conn) {
      try { state.conn.close(); } catch (_) {}
      state.conn = null;
    }
    if (state.peer) {
      try { state.peer.destroy(); } catch (_) {}
      state.peer = null;
    }
  }

  function resetToHome() {
    clearTimeout(state.autoAdvanceTimer);
    cleanupPeer();
    state.mode = null;
    state.roomCode = '';
    state.me = { name: '', gender: 'M', answers: {}, done: false };
    state.partner = { name: '', gender: 'F', answers: {}, progress: 0, done: false, connected: false };
    state.localP1 = null;
    state.asyncInviter = null;
    state.quizIndex = 0;
    if (window.location.search || window.location.hash) {
      try {
        window.history.replaceState(null, '', getBaseUrl());
      } catch (_) {}
    }
    showView('view-home');
  }

  // ===================================================================
  // НАСТРОЙКИ GEMINI AI (LOCALSTORAGE)
  // ===================================================================

  function loadAiConfig() {
    try {
      const raw = localStorage.getItem(AI_STORAGE_KEY);
      if (!raw) return { enabled: false, apiKey: '', model: 'gemini-2.5-flash' };
      const parsed = JSON.parse(raw);
      return {
        enabled: Boolean(parsed.enabled),
        apiKey: String(parsed.apiKey || ''),
        model: String(parsed.model || 'gemini-2.5-flash')
      };
    } catch (_) {
      return { enabled: false, apiKey: '', model: 'gemini-2.5-flash' };
    }
  }

  function saveAiConfig(cfg) {
    localStorage.setItem(AI_STORAGE_KEY, JSON.stringify(cfg));
    updateAiStatusUI();
  }

  function updateAiStatusUI() {
    const cfg = loadAiConfig();
    const dot = $('ai-status-dot');
    if (!dot) return;
    if (cfg.enabled && cfg.apiKey.trim()) {
      dot.className = 'w-2 h-2 rounded-full bg-[#22F08B] shadow-[0_0_8px_#22F08B]';
    } else {
      dot.className = 'w-2 h-2 rounded-full bg-slate-500';
    }
  }

  function openAiModal() {
    const cfg = loadAiConfig();
    $('ai-enabled-toggle').checked = cfg.enabled;
    $('ai-api-key').value = cfg.apiKey;
    $('ai-model-select').value = cfg.model;
    $('modal-ai').classList.remove('hidden');
  }

  function closeAiModal() {
    $('modal-ai').classList.add('hidden');
  }

  // ===================================================================
  // НАСТРОЙКА ПРОФИЛЯ ПЕРЕД СТАРТОМ (VIEW-SETUP)
  // ===================================================================

  function setGenderButtons(groupId, gender) {
    const group = $(groupId);
    if (!group) return;
    group.querySelectorAll('.gender-btn').forEach((btn) => {
      btn.classList.toggle('selected', btn.dataset.gender === gender);
    });
  }

  function openSetup(mode, options = {}) {
    state.mode = mode;
    state.me = { name: '', gender: state.setupGender, answers: {}, done: false };
    state.quizIndex = 0;

    $('setup-name').value = '';
    setGenderButtons('setup-gender-group', state.setupGender);

    $('setup-inviter-banner').classList.add('hidden');
    $('setup-room-code-wrap').classList.add('hidden');

    if (mode === 'host') {
      $('setup-badge').textContent = '⚡ Онлайн-комната • Хост';
      $('setup-title').textContent = 'Создать комнату для двоих';
      $('setup-subtitle').textContent = 'Введи имя — на следующем шаге получишь 6-значный код, ссылку и QR для партнёра.';
      $('btn-setup-continue').textContent = 'Создать комнату →';
    } else if (mode === 'guest') {
      $('setup-badge').textContent = '⚡ Онлайн-комната • Подключение';
      $('setup-title').textContent = 'Войти в комнату партнёра';
      $('setup-subtitle').textContent = 'Подключимся напрямую по P2P и синхронизируем ваш тест в реальном времени.';
      $('setup-room-code-wrap').classList.remove('hidden');
      $('setup-room-code').value = (options.roomCode || '').toUpperCase();
      $('btn-setup-continue').textContent = 'Подключиться к комнате →';
    } else if (mode === 'async_p1') {
      $('setup-badge').textContent = '🔗 По ссылке • Партнёр 1';
      $('setup-title').textContent = 'Пройди свою часть теста';
      $('setup-subtitle').textContent = 'После 48 вопросов ты получишь зашифрованную ссылку для партнёра.';
      $('btn-setup-continue').textContent = 'Начать тест →';
    } else if (mode === 'async_p2') {
      $('setup-badge').textContent = '🔗 Ответ на приглашение';
      $('setup-title').textContent = 'Твоя очередь пройти сканирование!';
      $('setup-subtitle').textContent = 'Твои ответы объединятся с ответами партнёра — и сразу откроется полный отчёт.';
      $('setup-inviter-banner').classList.remove('hidden');
      $('setup-inviter-name').textContent = state.asyncInviter?.name || 'Партнёр';
      // По умолчанию ставим противоположный пол для удобства, но пользователь может сменить
      state.setupGender = state.asyncInviter?.gender === 'M' ? 'F' : 'M';
      setGenderButtons('setup-gender-group', state.setupGender);
      $('btn-setup-continue').textContent = 'Начать тест и открыть отчёт →';
    } else if (mode === 'local_p1') {
      $('setup-badge').textContent = '📱 На одном экране • Партнёр 1';
      $('setup-title').textContent = 'Кто проходит первым?';
      $('setup-subtitle').textContent = 'Первый партнёр отвечает на 48 вопросов, затем экран скрывает ответы для второго.';
      $('btn-setup-continue').textContent = 'Начать первую часть →';
    }

    showView('view-setup');
    setTimeout(() => $('setup-name')?.focus(), 120);
  }

  function handleSetupSubmit() {
    const name = $('setup-name').value.trim();
    if (!name) {
      showToast('Введи своё имя, чтобы мы оформили персональный отчёт');
      $('setup-name').focus();
      return;
    }

    state.me.name = name;
    state.me.gender = state.setupGender;
    state.me.answers = {};
    state.me.done = false;

    if (state.mode === 'host') {
      startOnlineHost();
    } else if (state.mode === 'guest') {
      const code = $('setup-room-code').value.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (code.length !== 6) {
        showToast('Введи корректный 6-значный код комнаты');
        $('setup-room-code').focus();
        return;
      }
      startOnlineGuest(code);
    } else {
      startQuiz();
    }
  }

  // ===================================================================
  // WEBRTC ОНЛАЙН-КОМНАТА (PEERJS)
  // ===================================================================

  function updateLobbyUI() {
    $('lobby-p1-name').textContent = state.me.name;
    $('lobby-p1-avatar').textContent = state.me.gender === 'F' ? '👩' : '👨';

    const p2Card = $('lobby-p2-card');
    const startBtn = $('btn-lobby-start');

    if (state.partner.connected) {
      $('lobby-status-dot').className = 'w-2.5 h-2.5 rounded-full bg-[#22F08B]';
      $('lobby-status-text').textContent = 'Оба партнёра в комнате! Можно начинать';
      $('lobby-p2-name').textContent = state.partner.name || 'Партнёр';
      $('lobby-p2-name').classList.remove('text-slate-400');
      $('lobby-p2-avatar').textContent = state.partner.gender === 'F' ? '👩' : '👨';
      $('lobby-p2-state').textContent = '● Подключён(а)';
      $('lobby-p2-state').className = 'text-[11px] text-emerald-400 font-semibold';
      p2Card.classList.remove('border-dashed', 'border-white/20');
      p2Card.classList.add('border-emerald-500/40');

      startBtn.disabled = false;
      startBtn.textContent = 'Начать тест вдвоём 🚀';
    } else {
      $('lobby-p2-name').textContent = 'Ожидаем партнёра...';
      $('lobby-p2-name').classList.add('text-slate-400');
      $('lobby-p2-avatar').textContent = '⏳';
      $('lobby-p2-state').textContent = state.mode === 'host' ? 'Отправь код или ссылку' : 'Соединяемся...';
      $('lobby-p2-state').className = 'text-[11px] text-slate-400';
      p2Card.classList.add('border-dashed', 'border-white/20');
      p2Card.classList.remove('border-emerald-500/40');

      startBtn.disabled = true;
      startBtn.textContent = 'Начать тест (ждём партнёра...)';
    }
  }

  function startOnlineHost() {
    cleanupPeer();
    state.roomCode = generateRoomCode();
    state.partner = { name: '', gender: 'F', answers: {}, progress: 0, done: false, connected: false };

    const inviteUrl = `${getBaseUrl()}?room=${state.roomCode}`;
    $('lobby-room-code').textContent = state.roomCode;
    $('lobby-invite-link').value = inviteUrl;
    $('lobby-invite-block').classList.remove('hidden');
    renderQR($('lobby-qr-code'), inviteUrl, 136);

    $('lobby-status-dot').className = 'w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse';
    $('lobby-status-text').textContent = 'Создаём защищённый P2P-канал...';
    updateLobbyUI();
    showView('view-lobby');

    if (typeof Peer === 'undefined') {
      showToast('Не удалось загрузить PeerJS. Попробуй режим «По ссылке».');
      return;
    }

    const peer = new Peer(`${PEER_PREFIX}${state.roomCode}`, { debug: 0 });
    state.peer = peer;

    peer.on('open', () => {
      $('lobby-status-text').textContent = 'Комната открыта — ждём партнёра по коду или ссылке';
    });

    peer.on('connection', (conn) => {
      if (state.conn && state.conn.open) {
        conn.close();
        return;
      }
      bindPeerConnection(conn);
    });

    peer.on('error', (err) => {
      if (err.type === 'unavailable-id') {
        startOnlineHost();
        return;
      }
      $('lobby-status-dot').className = 'w-2.5 h-2.5 rounded-full bg-rose-500';
      $('lobby-status-text').textContent = 'Ошибка P2P-сети. Проверь интернет или используй режим «По ссылке».';
      showToast('Сбой онлайн-комнаты — можно пройти в режиме «По ссылке»');
    });
  }

  function startOnlineGuest(code) {
    cleanupPeer();
    state.roomCode = code;
    state.partner = { name: '', gender: 'M', answers: {}, progress: 0, done: false, connected: false };

    $('lobby-room-code').textContent = code;
    $('lobby-invite-link').value = `${getBaseUrl()}?room=${code}`;
    $('lobby-invite-block').classList.add('hidden');
    $('lobby-status-dot').className = 'w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse';
    $('lobby-status-text').textContent = `Подключаемся к комнате ${code}...`;
    updateLobbyUI();
    showView('view-lobby');

    if (typeof Peer === 'undefined') {
      showToast('Не удалось загрузить PeerJS. Попробуй режим «По ссылке».');
      return;
    }

    const peer = new Peer({ debug: 0 });
    state.peer = peer;

    let connectTimeout = null;

    peer.on('open', () => {
      const conn = peer.connect(`${PEER_PREFIX}${code}`, { reliable: true });
      bindPeerConnection(conn);

      connectTimeout = setTimeout(() => {
        if (!state.partner.connected) {
          $('lobby-status-dot').className = 'w-2.5 h-2.5 rounded-full bg-rose-500';
          $('lobby-status-text').textContent = 'Комната не найдена или хост закрыл вкладку';
          showToast('Не удалось найти комнату. Проверь код или попроси партнёра не сворачивать вкладку.');
        }
      }, 11000);
    });

    peer.on('error', () => {
      clearTimeout(connectTimeout);
      $('lobby-status-dot').className = 'w-2.5 h-2.5 rounded-full bg-rose-500';
      $('lobby-status-text').textContent = 'Комната недоступна. Проверь 6-значный код.';
      showToast('Не удалось подключиться к комнате');
    });
  }

  function bindPeerConnection(conn) {
    state.conn = conn;

    conn.on('open', () => {
      sendPeer({ type: 'HELLO', name: state.me.name, gender: state.me.gender });
    });

    conn.on('data', (msg) => {
      if (!msg || typeof msg !== 'object') return;

      if (msg.type === 'HELLO') {
        state.partner.name = msg.name || 'Партнёр';
        state.partner.gender = msg.gender || 'F';
        state.partner.connected = true;
        updateLobbyUI();
        showToast(`${state.partner.name} подключился(ась) к комнате!`);
      } else if (msg.type === 'START_QUIZ') {
        if ($('view-quiz').classList.contains('hidden')) {
          startQuiz();
        }
      } else if (msg.type === 'PROGRESS') {
        state.partner.progress = msg.count || 0;
        updatePartnerProgressUI();
      } else if (msg.type === 'FINISH') {
        state.partner.name = msg.name || state.partner.name;
        state.partner.gender = msg.gender || state.partner.gender;
        state.partner.answers = msg.answers || {};
        state.partner.progress = TOTAL_Q;
        state.partner.done = true;
        updatePartnerProgressUI();
        showToast(`${state.partner.name} завершил(а) тест!`);
        checkBothOnlineDone();
      }
    });

    conn.on('close', () => {
      if (!state.partner.done) {
        state.partner.connected = false;
        showToast('Соединение с партнёром прервалось');
        if (!$('view-lobby').classList.contains('hidden')) {
          $('lobby-status-dot').className = 'w-2.5 h-2.5 rounded-full bg-rose-500';
          $('lobby-status-text').textContent = 'Партнёр отключился от комнаты';
          updateLobbyUI();
        }
      }
    });
  }

  function sendPeer(payload) {
    if (state.conn && state.conn.open) {
      try {
        state.conn.send(payload);
      } catch (_) {}
    }
  }

  function updatePartnerProgressUI() {
    const doneCount = Math.min(TOTAL_Q, state.partner.progress || 0);
    const pct = Math.round((doneCount / TOTAL_Q) * 100);

    $('hud-partner-name').textContent = state.partner.name || 'Партнёр';
    $('hud-partner-status').textContent = state.partner.done
      ? 'завершил(а) тест и ждёт тебя!'
      : `отвечает на вопрос ${Math.min(TOTAL_Q, doneCount + 1)}/${TOTAL_Q}`;
    $('hud-partner-bar').style.width = `${pct}%`;

    $('wait-partner-name').textContent = state.partner.name || 'партнёр';
    $('wait-partner-progress-text').textContent = `${doneCount} / ${TOTAL_Q}`;
    $('wait-partner-bar').style.width = `${pct}%`;
  }

  function checkBothOnlineDone() {
    if (state.me.done && state.partner.done) {
      // Фиксируем одинаковый порядок P1/P2 на обоих устройствах (Host = P1, Guest = P2)
      const p1 = state.mode === 'host'
        ? { name: state.me.name, gender: state.me.gender, answers: state.me.answers }
        : { name: state.partner.name, gender: state.partner.gender, answers: state.partner.answers };
      const p2 = state.mode === 'host'
        ? { name: state.partner.name, gender: state.partner.gender, answers: state.partner.answers }
        : { name: state.me.name, gender: state.me.gender, answers: state.me.answers };

      runAnalyzingAndShowReport(p1, p2);
    }
  }

  // ===================================================================
  // ИНТЕРФЕЙС ПРОХОЖДЕНИЯ ТЕСТА (48 ВОПРОСОВ)
  // ===================================================================

  function startQuiz() {
    state.quizIndex = 0;
    const isOnline = state.mode === 'host' || state.mode === 'guest';
    $('quiz-partner-hud').classList.toggle('hidden', !isOnline);
    if (isOnline) {
      updatePartnerProgressUI();
    }
    showView('view-quiz');
    renderCurrentQuestion();
  }

  function renderCurrentQuestion() {
    clearTimeout(state.autoAdvanceTimer);
    const q = window.SOULMATE_QUESTIONS[state.quizIndex];
    if (!q) return;

    const stage = window.QUIZ_STAGES.find((s) => s.id === q.stage) || window.QUIZ_STAGES[0];
    const currentAns = state.me.answers[q.id];

    $('quiz-player-badge').textContent = `${state.me.gender === 'F' ? '👩' : '👨'} ${state.me.name}`;
    $('quiz-stage-badge').textContent = `${stage.icon} ${stage.title}`;
    $('quiz-counter').textContent = `${state.quizIndex + 1} / ${TOTAL_Q}`;
    $('quiz-progress-bar').style.width = `${Math.round(((state.quizIndex + 1) / TOTAL_Q) * 100)}%`;

    $('quiz-question-text').textContent = q.text;
    const hintEl = $('quiz-question-hint');
    if (q.hint) {
      hintEl.textContent = q.hint;
      hintEl.classList.remove('hidden');
    } else {
      hintEl.classList.add('hidden');
    }

    $('btn-quiz-prev').disabled = state.quizIndex === 0;
    const nextBtn = $('btn-quiz-next');
    const isLast = state.quizIndex === TOTAL_Q - 1;
    nextBtn.textContent = isLast ? 'Завершить тест ✨' : 'Далее →';

    const container = $('quiz-options-container');
    container.innerHTML = '';

    // 1. Одиночный выбор
    if (q.type === 'choice') {
      const letters = ['A', 'B', 'C', 'D'];
      q.options.forEach((opt, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `quiz-option ${currentAns === opt.id ? 'selected' : ''}`;
        btn.innerHTML = `
          <span class="quiz-option-badge">${letters[idx] || idx + 1}</span>
          <span>${opt.text}</span>
        `;
        btn.addEventListener('click', () => {
          state.me.answers[q.id] = opt.id;
          container.querySelectorAll('.quiz-option').forEach((b) => b.classList.remove('selected'));
          btn.classList.add('selected');
          syncOnlineProgress();
          nextBtn.classList.remove('hidden');
          state.autoAdvanceTimer = setTimeout(() => goNextQuestion(), 220);
        });
        container.appendChild(btn);
      });
      nextBtn.classList.toggle('hidden', currentAns === undefined);
    }

    // 2. Шкала 1–5
    else if (q.type === 'scale') {
      const wrap = document.createElement('div');
      wrap.className = 'space-y-3 pt-2';

      const grid = document.createElement('div');
      grid.className = 'grid grid-cols-5 gap-2 sm:gap-3';

      for (let val = 1; val <= 5; val++) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `scale-btn ${Number(currentAns) === val ? 'selected' : ''}`;
        btn.textContent = String(val);
        btn.addEventListener('click', () => {
          state.me.answers[q.id] = val;
          grid.querySelectorAll('.scale-btn').forEach((b) => b.classList.remove('selected'));
          btn.classList.add('selected');
          syncOnlineProgress();
          nextBtn.classList.remove('hidden');
          state.autoAdvanceTimer = setTimeout(() => goNextQuestion(), 220);
        });
        grid.appendChild(btn);
      }

      const labels = document.createElement('div');
      labels.className = 'flex justify-between gap-4 text-[11px] sm:text-xs text-slate-400';
      labels.innerHTML = `
        <span class="max-w-[46%]">1 — ${q.minLabel}</span>
        <span class="max-w-[46%] text-right">5 — ${q.maxLabel}</span>
      `;

      wrap.appendChild(grid);
      wrap.appendChild(labels);
      container.appendChild(wrap);
      nextBtn.classList.toggle('hidden', currentAns === undefined);
    }

    // 3. Ползунок (либидо 1–10)
    else if (q.type === 'slider') {
      const initialVal = currentAns !== undefined ? Number(currentAns) : (q.defaultValue || 7);
      state.me.answers[q.id] = initialVal;

      const wrap = document.createElement('div');
      wrap.className = 'space-y-5 py-3';
      wrap.innerHTML = `
        <div class="text-center">
          <span id="slider-live-val" class="font-display font-black text-5xl text-gradient">${initialVal}</span>
          <span class="font-display font-bold text-xl text-slate-400"> / ${q.max}</span>
        </div>
        <input id="quiz-range-input" type="range" min="${q.min}" max="${q.max}" step="1" value="${initialVal}" class="ss-slider" />
        <div class="flex justify-between text-xs text-slate-400">
          <span>${q.minLabel}</span>
          <span>${q.maxLabel}</span>
        </div>
      `;
      container.appendChild(wrap);

      const rangeEl = $('quiz-range-input');
      const liveEl = $('slider-live-val');
      rangeEl.addEventListener('input', () => {
        const v = Number(rangeEl.value);
        state.me.answers[q.id] = v;
        liveEl.textContent = String(v);
        syncOnlineProgress();
      });

      nextBtn.classList.remove('hidden');
    }

    // 4. Множественный выбор (до 3 вариантов)
    else if (q.type === 'multi') {
      const maxSel = q.maxSelect || 3;
      const selectedSet = new Set(Array.isArray(currentAns) ? currentAns : []);

      const counterEl = document.createElement('div');
      counterEl.className = 'text-xs font-semibold text-pink-300 mb-2';
      const updateCounter = () => {
        counterEl.textContent = `Выбрано: ${selectedSet.size} из ${maxSel}`;
        nextBtn.classList.toggle('hidden', selectedSet.size === 0);
      };
      container.appendChild(counterEl);

      q.options.forEach((opt) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `quiz-option ${selectedSet.has(opt.id) ? 'selected' : ''}`;
        btn.innerHTML = `
          <span class="quiz-option-badge">${selectedSet.has(opt.id) ? '✓' : '+'}</span>
          <span>${opt.text}</span>
        `;
        btn.addEventListener('click', () => {
          if (selectedSet.has(opt.id)) {
            selectedSet.delete(opt.id);
            btn.classList.remove('selected');
            btn.querySelector('.quiz-option-badge').textContent = '+';
          } else {
            if (selectedSet.size >= maxSel) {
              showToast(`Можно выбрать максимум ${maxSel} варианта`);
              return;
            }
            selectedSet.add(opt.id);
            btn.classList.add('selected');
            btn.querySelector('.quiz-option-badge').textContent = '✓';
          }
          state.me.answers[q.id] = Array.from(selectedSet);
          syncOnlineProgress();
          updateCounter();
        });
        container.appendChild(btn);
      });

      updateCounter();
    }
  }

  function syncOnlineProgress() {
    if (state.mode === 'host' || state.mode === 'guest') {
      const answeredCount = Object.keys(state.me.answers).length;
      sendPeer({ type: 'PROGRESS', count: answeredCount, total: TOTAL_Q });
    }
  }

  function goNextQuestion() {
    const q = window.SOULMATE_QUESTIONS[state.quizIndex];
    const ans = state.me.answers[q.id];
    if (ans === undefined || (Array.isArray(ans) && ans.length === 0)) {
      showToast('Выбери ответ, чтобы двигаться дальше');
      return;
    }

    if (state.quizIndex < TOTAL_Q - 1) {
      state.quizIndex++;
      renderCurrentQuestion();
    } else {
      finishCurrentPlayerQuiz();
    }
  }

  function finishCurrentPlayerQuiz() {
    state.me.done = true;

    // 1. Онлайн-комната (Host / Guest)
    if (state.mode === 'host' || state.mode === 'guest') {
      sendPeer({
        type: 'FINISH',
        name: state.me.name,
        gender: state.me.gender,
        answers: state.me.answers
      });

      if (state.partner.done) {
        checkBothOnlineDone();
      } else {
        updatePartnerProgressUI();
        showTransitionPanel('panel-waiting-online');
      }
      return;
    }

    // 2. Асинхронный режим — Партнёр 1 закончил -> генерируем ссылку
    if (state.mode === 'async_p1') {
      const encoded = encodePayload(packPerson(state.me));
      const inviteUrl = `${getBaseUrl()}#invite=${encoded}`;
      $('async-share-link').value = inviteUrl;
      renderQR($('async-qr-code'), inviteUrl, 168);
      showTransitionPanel('panel-async-share');
      return;
    }

    // 3. Асинхронный режим — Партнёр 2 закончил -> сразу полный отчёт!
    if (state.mode === 'async_p2') {
      const p1 = state.asyncInviter;
      const p2 = { name: state.me.name, gender: state.me.gender, answers: state.me.answers };
      runAnalyzingAndShowReport(p1, p2);
      return;
    }

    // 4. На одном устройстве — Партнёр 1 закончил -> экран передачи телефона
    if (state.mode === 'local_p1') {
      state.localP1 = {
        name: state.me.name,
        gender: state.me.gender,
        answers: { ...state.me.answers }
      };
      $('handoff-p1-name').textContent = state.localP1.name;
      $('handoff-p2-name').value = '';
      state.handoffGender = state.localP1.gender === 'M' ? 'F' : 'M';
      setGenderButtons('handoff-gender-group', state.handoffGender);
      showTransitionPanel('panel-handoff-local');
      return;
    }

    // 5. На одном устройстве — Партнёр 2 закончил -> полный отчёт!
    if (state.mode === 'local_p2') {
      const p1 = state.localP1;
      const p2 = { name: state.me.name, gender: state.me.gender, answers: state.me.answers };
      runAnalyzingAndShowReport(p1, p2);
    }
  }

  // ===================================================================
  // АНИМАЦИЯ СПОРА 6 НЕЙРОСЕТЕЙ + ОТКРЫТИЕ ПОЛНОГО ОТЧЁТА
  // ===================================================================

  async function runAnalyzingAndShowReport(p1Raw, p2Raw) {
    state.currentP1Raw = p1Raw;
    state.currentP2Raw = p2Raw;
    showView('view-analyzing');

    const statusSteps = [
      'Сверяем 48 ответов и ищем скрытые противоречия...',
      'Нейросеть №2 пересчитывает ваши ГРИН и РЕД флаги...',
      'Анализируем сексуальный ритм и вероятность измены...',
      'Судья баттла определяет, кто из вас душнила и драма-квин...',
      'Прогоняем вашу пару через 7 жизненных испытаний...',
      '6 нейросетей финализируют вердикт и открывают все 17 блоков!'
    ];

    const pills = document.querySelectorAll('.ai-node-pill');
    pills.forEach((p) => p.classList.remove('active'));
    $('analyzing-bar').style.width = '5%';

    // Сразу считаем базовый 100% рабочий локальный отчёт
    let report = window.SoulmateEngine.generateReport(p1Raw, p2Raw);

    // Если включён Gemini AI и задан ключ — запускаем усиление параллельно анимации
    const aiCfg = loadAiConfig();
    let aiPromise = null;
    if (aiCfg.enabled && aiCfg.apiKey.trim()) {
      aiPromise = window.SoulmateEngine
        .enhanceWithGemini(report, p1Raw, p2Raw, aiCfg.apiKey.trim(), aiCfg.model)
        .catch((err) => {
          showToast(`Gemini AI не ответил (${err.message}). Показываем локальный отчёт.`);
          return report;
        });
    }

    for (let i = 0; i < statusSteps.length; i++) {
      $('analyzing-status-text').textContent = statusSteps[i];
      $('analyzing-bar').style.width = `${Math.round(((i + 1) / statusSteps.length) * 95)}%`;
      const pill = document.querySelector(`.ai-node-pill[data-node="${i}"]`);
      if (pill) pill.classList.add('active');
      await new Promise((r) => setTimeout(r, 480));
    }

    if (aiPromise) {
      $('analyzing-status-text').textContent = '✨ Gemini AI дописывает персональный разбор...';
      report = await aiPromise;
    }

    $('analyzing-bar').style.width = '100%';
    await new Promise((r) => setTimeout(r, 220));

    openReportScreen(report);
  }

  function openReportScreen(report) {
    state.currentReport = report;
    showView('view-report');

    window.SoulmateReport.renderReport(report, {
      onPdf: handleExportPdf,
      onStories: handleExportStories,
      onShare: openShareReportModal
    });
  }

  // ===================================================================
  // ДЕЙСТВИЯ НА ЭКРАНЕ ОТЧЁТА (PDF, STORIES, SHARE, GEMINI AI)
  // ===================================================================

  function handleExportPdf() {
    showToast('Открываем диалог сохранения PDF (выбери «Сохранить как PDF»)');
    setTimeout(() => window.SoulmateReport.exportPDF(), 250);
  }

  async function handleExportStories() {
    if (!state.currentReport) return;
    showToast('Генерируем вертикальную карточку Stories (1080×1920 PNG)...');
    try {
      await window.SoulmateReport.exportStoriesPNG(state.currentReport);
      showToast('Карточка Stories сохранена!');
    } catch (err) {
      showToast(`Ошибка экспорта Stories: ${err.message}`);
    }
  }

  function openShareReportModal() {
    if (!state.currentP1Raw || !state.currentP2Raw) return;
    const encoded = encodePayload({
      p1: packPerson(state.currentP1Raw),
      p2: packPerson(state.currentP2Raw)
    });
    const shareUrl = `${getBaseUrl()}#report=${encoded}`;
    $('share-report-url').value = shareUrl;
    renderQR($('share-report-qr'), shareUrl, 160);
    $('modal-share-report').classList.remove('hidden');
  }

  async function handleEnhanceReportNow() {
    const cfg = loadAiConfig();
    if (!cfg.apiKey.trim()) {
      openAiModal();
      showToast('Вставь свой бесплатный Gemini API Key, чтобы усилить отчёт');
      return;
    }
    if (!state.currentReport || !state.currentP1Raw || !state.currentP2Raw) return;

    const btn = $('btn-enhance-ai');
    const prevText = btn.textContent;
    btn.disabled = true;
    btn.textContent = '⏳ Gemini думает...';
    showToast('Подключаем Gemini AI к вашему отчёту...');

    try {
      const enhanced = await window.SoulmateEngine.enhanceWithGemini(
        state.currentReport,
        state.currentP1Raw,
        state.currentP2Raw,
        cfg.apiKey.trim(),
        cfg.model
      );
      openReportScreen(enhanced);
      showToast('Отчёт успешно усилен через Gemini AI!');
    } catch (err) {
      showToast(`Ошибка Gemini: ${err.message}`);
    } finally {
      btn.disabled = false;
      btn.textContent = prevText;
    }
  }

  // ===================================================================
  // РОУТИНГ ВХОДЯЩИХ ССЫЛОК (?room= / #invite= / #report=)
  // ===================================================================

  function handleIncomingUrl() {
    const params = new URLSearchParams(window.location.search);
    const roomFromQuery = params.get('room');
    const hash = window.location.hash || '';

    // 1. Вход в онлайн-комнату по прямой ссылке
    if (roomFromQuery) {
      openSetup('guest', { roomCode: roomFromQuery.trim().toUpperCase() });
      return;
    }

    // 2. Асинхронное приглашение от Партнёра 1 (#invite=...)
    if (hash.startsWith('#invite=')) {
      try {
        const raw = hash.slice('#invite='.length);
        const inviter = unpackPerson(decodePayload(raw));
        state.asyncInviter = inviter;
        openSetup('async_p2');
        return;
      } catch (_) {
        showToast('Ссылка-приглашение повреждена или неполная');
      }
    }

    // 3. Ссылка на готовый отчёт (#report=...)
    if (hash.startsWith('#report=')) {
      try {
        const raw = hash.slice('#report='.length);
        const decoded = decodePayload(raw);
        const p1 = unpackPerson(decoded.p1);
        const p2 = unpackPerson(decoded.p2);
        state.currentP1Raw = p1;
        state.currentP2Raw = p2;
        const report = window.SoulmateEngine.generateReport(p1, p2);
        openReportScreen(report);
        showToast('Полный отчёт пары загружен из ссылки!');
        return;
      } catch (_) {
        showToast('Не удалось открыть отчёт из ссылки');
      }
    }

    showView('view-home');
  }

  // ===================================================================
  // ПРИВЯЗКА ВСЕХ СОБЫТИЙ ИНТЕРФЕЙСА
  // ===================================================================

  function bindEvents() {
    // Шапка
    $('btn-logo-home').addEventListener('click', resetToHome);
    $('btn-ai-settings').addEventListener('click', openAiModal);

    // Главная — 3 режима + быстрый вход + демо
    $('btn-create-room').addEventListener('click', () => openSetup('host'));
    $('btn-open-join').addEventListener('click', () => {
      $('quick-join-panel').classList.remove('hidden');
      $('quick-join-code').focus();
    });
    $('btn-close-join').addEventListener('click', () => {
      $('quick-join-panel').classList.add('hidden');
    });
    $('btn-quick-join-go').addEventListener('click', () => {
      const code = $('quick-join-code').value.trim().toUpperCase();
      openSetup('guest', { roomCode: code });
    });
    $('quick-join-code').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') $('btn-quick-join-go').click();
    });

    $('btn-start-async').addEventListener('click', () => openSetup('async_p1'));
    $('btn-start-local').addEventListener('click', () => openSetup('local_p1'));

    $('btn-demo-report').addEventListener('click', () => {
      const demo = window.SoulmateEngine.getDemoData();
      state.mode = 'demo';
      runAnalyzingAndShowReport(demo.p1, demo.p2);
    });

    // Настройка профиля
    $('btn-setup-back').addEventListener('click', resetToHome);
    $('setup-gender-group').querySelectorAll('.gender-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.setupGender = btn.dataset.gender;
        setGenderButtons('setup-gender-group', state.setupGender);
      });
    });
    $('btn-setup-continue').addEventListener('click', handleSetupSubmit);
    $('setup-name').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') handleSetupSubmit();
    });

    // Онлайн-лобби
    $('btn-lobby-leave').addEventListener('click', resetToHome);
    $('btn-copy-code').addEventListener('click', async () => {
      if (await copyToClipboard(state.roomCode)) showToast(`Код ${state.roomCode} скопирован!`);
    });
    $('btn-copy-link').addEventListener('click', async () => {
      if (await copyToClipboard($('lobby-invite-link').value)) showToast('Ссылка-приглашение скопирована!');
    });
    $('btn-share-link').addEventListener('click', async () => {
      const url = $('lobby-invite-link').value;
      if (navigator.share) {
        try {
          await navigator.share({
            title: 'SoulmateScan Free — Пройди тест со мной!',
            text: `Заходи в мою комнату ${state.roomCode}, пройдём бесплатное сканирование нашей пары!`,
            url
          });
          return;
        } catch (_) {}
      }
      if (await copyToClipboard(url)) showToast('Ссылка скопирована — отправь её в Telegram/WhatsApp!');
    });
    $('btn-lobby-start').addEventListener('click', () => {
      sendPeer({ type: 'START_QUIZ' });
      startQuiz();
    });

    // Тест
    $('btn-quiz-prev').addEventListener('click', () => {
      if (state.quizIndex > 0) {
        state.quizIndex--;
        renderCurrentQuestion();
      }
    });
    $('btn-quiz-next').addEventListener('click', goNextQuestion);

    // Передача телефона (локальный режим)
    $('handoff-gender-group').querySelectorAll('.gender-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.handoffGender = btn.dataset.gender;
        setGenderButtons('handoff-gender-group', state.handoffGender);
      });
    });
    $('btn-handoff-start').addEventListener('click', () => {
      const p2Name = $('handoff-p2-name').value.trim();
      if (!p2Name) {
        showToast('Введи имя второго партнёра');
        $('handoff-p2-name').focus();
        return;
      }
      state.mode = 'local_p2';
      state.me = { name: p2Name, gender: state.handoffGender, answers: {}, done: false };
      startQuiz();
    });

    // Асинхронная ссылка
    $('btn-copy-async-link').addEventListener('click', async () => {
      if (await copyToClipboard($('async-share-link').value)) {
        showToast('Ссылка с твоими ответами скопирована!');
      }
    });
    $('btn-native-share-async').addEventListener('click', async () => {
      const url = $('async-share-link').value;
      if (navigator.share) {
        try {
          await navigator.share({
            title: 'SoulmateScan Free — Твоя очередь!',
            text: 'Я уже прошёл(шла) нашу часть сканирования пары — открой ссылку и посмотрим полный отчёт!',
            url
          });
          return;
        } catch (_) {}
      }
      if (await copyToClipboard(url)) showToast('Ссылка скопирована — отправь партнёру!');
    });
    $('btn-async-home').addEventListener('click', resetToHome);

    // Панель отчёта
    $('btn-report-home').addEventListener('click', resetToHome);
    $('btn-enhance-ai').addEventListener('click', handleEnhanceReportNow);
    $('btn-export-stories').addEventListener('click', handleExportStories);
    $('btn-export-pdf').addEventListener('click', handleExportPdf);
    $('btn-share-report').addEventListener('click', openShareReportModal);

    // Модалка настроек Gemini AI
    $('btn-close-ai').addEventListener('click', closeAiModal);
    $('modal-ai').addEventListener('click', (e) => {
      if (e.target.id === 'modal-ai') closeAiModal();
    });
    $('btn-save-ai').addEventListener('click', () => {
      saveAiConfig({
        enabled: $('ai-enabled-toggle').checked,
        apiKey: $('ai-api-key').value.trim(),
        model: $('ai-model-select').value
      });
      closeAiModal();
      showToast('Настройки Gemini AI сохранены');
    });
    $('btn-clear-ai').addEventListener('click', () => {
      saveAiConfig({ enabled: false, apiKey: '', model: 'gemini-2.5-flash' });
      $('ai-enabled-toggle').checked = false;
      $('ai-api-key').value = '';
      showToast('Ключ Gemini удалён из браузера');
    });

    // Модалка «Поделиться отчётом»
    $('btn-close-share-report').addEventListener('click', () => {
      $('modal-share-report').classList.add('hidden');
    });
    $('modal-share-report').addEventListener('click', (e) => {
      if (e.target.id === 'modal-share-report') $('modal-share-report').classList.add('hidden');
    });
    $('btn-copy-report-url').addEventListener('click', async () => {
      if (await copyToClipboard($('share-report-url').value)) {
        showToast('Ссылка на готовый отчёт скопирована!');
      }
    });
  }

  // ===================================================================
  // ИНИЦИАЛИЗАЦИЯ
  // ===================================================================
  document.addEventListener('DOMContentLoaded', () => {
    updateAiStatusUI();
    bindEvents();
    handleIncomingUrl();
  });
})();