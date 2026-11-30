/* =====================================================================
   SOULMATESCAN FREE — РЕНДЕР ВСЕХ 17 БЛОКОВ ОТЧЁТА + ГРАФИКИ + ЭКСПОРТ
   ===================================================================== */

(function () {
  'use strict';

  let radarChartInstance = null;
  let lifespanChartInstance = null;

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function colorByScore(score, invert = false) {
    const effective = invert ? 100 - score : score;
    if (effective >= 72) return { bar: 'from-[#22F08B] to-[#38BDF8]', text: 'text-[#22F08B]', hex: '#22F08B' };
    if (effective >= 46) return { bar: 'from-[#FFB020] to-[#F97316]', text: 'text-[#FFB020]', hex: '#FFB020' };
    return { bar: 'from-[#FF3B5C] to-[#FF2E88]', text: 'text-[#FF3B5C]', hex: '#FF3B5C' };
  }

  // Генератор стилизованной SVG-иллюстрации для мема с котиками (Блок 16)
  function buildCatMemeSvg(mood, p1Name, p2Name) {
    const palettes = {
      fire: { bg1: '#2b0f1e', bg2: '#431407', accent: '#FF3B5C', leftExpr: '😠', rightExpr: '😼', badge: '🔥 ИСКРЫ' },
      dream: { bg1: '#17123a', bg2: '#0f2942', accent: '#38BDF8', leftExpr: '🥺', rightExpr: '😻', badge: '🌧️ ВАЙБ' },
      cozy: { bg1: '#0f2922', bg2: '#1b1636', accent: '#22F08B', leftExpr: '😸', rightExpr: '😽', badge: '💚 УЮТ' },
      party: { bg1: '#2e1065', bg2: '#4a044e', accent: '#F472B6', leftExpr: '😎', rightExpr: '🙀', badge: '⚡ ДВИЖ' },
      drama: { bg1: '#311022', bg2: '#1e1b4b', accent: '#FF2E88', leftExpr: '😿', rightExpr: '🙀', badge: '🎭 ДРАМА' }
    };
    const pal = palettes[mood] || palettes.cozy;

    return `
      <svg viewBox="0 0 420 200" class="w-full h-44 rounded-2xl border border-white/10 shadow-inner" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="catBg-${esc(mood)}" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="${pal.bg1}" />
            <stop offset="100%" stop-color="${pal.bg2}" />
          </linearGradient>
        </defs>
        <rect width="420" height="200" rx="16" fill="url(#catBg-${esc(mood)})" />
        <circle cx="95" cy="100" r="65" fill="${pal.accent}" opacity="0.16" />
        <circle cx="325" cy="100" r="65" fill="#8B5CF6" opacity="0.18" />

        <!-- Кот 1 -->
        <g transform="translate(110, 96)">
          <polygon points="-38,-22 -26,-52 -8,-30" fill="#1f1f38" stroke="${pal.accent}" stroke-width="2.5" />
          <polygon points="38,-22 26,-52 8,-30" fill="#1f1f38" stroke="${pal.accent}" stroke-width="2.5" />
          <circle cx="0" cy="0" r="40" fill="#1b1b32" stroke="${pal.accent}" stroke-width="2.5" />
          <text x="0" y="13" text-anchor="middle" font-size="36">${pal.leftExpr}</text>
          <text x="0" y="64" text-anchor="middle" fill="#e2e8f0" font-size="12" font-family="Inter, sans-serif" font-weight="700">${esc(p1Name)}</text>
        </g>

        <!-- Центр -->
        <g transform="translate(210, 96)">
          <rect x="-38" y="-16" width="76" height="30" rx="15" fill="rgba(255,255,255,0.10)" stroke="rgba(255,255,255,0.22)" />
          <text x="0" y="4" text-anchor="middle" fill="#ffffff" font-size="11" font-family="Unbounded, sans-serif" font-weight="800">${pal.badge}</text>
        </g>

        <!-- Кот 2 -->
        <g transform="translate(310, 96)">
          <polygon points="-38,-22 -26,-52 -8,-30" fill="#1f1f38" stroke="#A855F7" stroke-width="2.5" />
          <polygon points="38,-22 26,-52 8,-30" fill="#1f1f38" stroke="#A855F7" stroke-width="2.5" />
          <circle cx="0" cy="0" r="40" fill="#1b1b32" stroke="#A855F7" stroke-width="2.5" />
          <text x="0" y="13" text-anchor="middle" font-size="36">${pal.rightExpr}</text>
          <text x="0" y="64" text-anchor="middle" fill="#e2e8f0" font-size="12" font-family="Inter, sans-serif" font-weight="700">${esc(p2Name)}</text>
        </g>
      </svg>
    `;
  }

  // ===================================================================
  // ОСНОВНОЙ РЕНДЕР ВСЕХ 17 БЛОКОВ ОТЧЁТА
  // ===================================================================

  function renderReport(report, callbacks = {}) {
    const container = document.getElementById('report-content');
    if (!container) return;

    const p1Name = esc(report.p1.name);
    const p2Name = esc(report.p2.name);
    const p1Avatar = report.p1.gender === 'F' ? '👩' : '👨';
    const p2Avatar = report.p2.gender === 'F' ? '👩' : '👨';

    const ringRadius = 78;
    const ringCircumference = 2 * Math.PI * ringRadius;
    const targetOffset = ringCircumference * (1 - report.compatibility / 100);

    // 9 метрик анатомии строго в порядке оригинального отчёта
    const anatomyCards = [
      { label: 'Доверие', value: report.anatomy.trust, invert: false, icon: '🔐' },
      { label: 'Риск расставания', value: report.anatomy.breakupRisk, invert: true, icon: '💔' },
      { label: 'Сексуальная совместимость', value: report.anatomy.sex, invert: false, icon: '🔥' },
      { label: 'Уровень токсичности', value: report.anatomy.toxicity, invert: true, icon: '☣️' },
      { label: 'Совпадение вайба пары', value: report.anatomy.vibe, invert: false, icon: '⚡' },
      { label: 'Накопленное раздражение', value: report.anatomy.irritation, invert: true, icon: '😤' },
      { label: 'Возможность быть собой', value: report.anatomy.beYourself, invert: false, icon: '🦋' },
      { label: 'Совпадение в юморе', value: report.anatomy.humor, invert: false, icon: '😂' },
      { label: 'Совпадение ценностей', value: report.anatomy.values, invert: false, icon: '🧭' }
    ];

    const p1LibidoPos = ((report.cheating.p1Libido - 1) / 9) * 100;
    const p2LibidoPos = ((report.cheating.p2Libido - 1) / 9) * 100;
    const cheatStyle = colorByScore(report.cheating.cheatProb, true);

    container.innerHTML = `
      <!-- ============================================================= -->
      <!-- БЛОК 1: ШАПКА — РЕЗУЛЬТАТ СКАНИРОВАНИЯ ВАШЕЙ ПАРЫ             -->
      <!-- ============================================================= -->
      <article class="report-block text-center space-y-6 border-pink-500/35">
        <div class="flex flex-wrap items-center justify-center gap-2">
          <span class="report-eyebrow">⚡ 01 / 17 • Полный открытый отчёт</span>
          ${
            report.meta.aiEnhanced
              ? `<span class="px-3 py-1 rounded-full bg-purple-500/20 border border-purple-400/40 text-[11px] font-bold text-purple-200">✨ Усилено ${esc(report.meta.aiModel || 'Gemini AI')}</span>`
              : `<span class="px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-[11px] font-bold text-emerald-300">🔓 100% БЕСПЛАТНО</span>`
          }
        </div>

        <div class="space-y-2">
          <h1 class="font-display font-black text-2xl sm:text-4xl tracking-tight leading-tight">
            РЕЗУЛЬТАТ СКАНИРОВАНИЯ <br />
            <span class="text-gradient">ВАШЕЙ ПАРЫ</span>
          </h1>
          <p class="text-sm sm:text-base text-slate-300">
            ${p1Avatar} <strong class="text-white">${p1Name}</strong> &nbsp;+&nbsp; ${p2Avatar} <strong class="text-white">${p2Name}</strong>
          </p>
          <p class="text-xs sm:text-sm text-slate-400 max-w-md mx-auto">
            6 нейросетей долго спорили и пришли к выводу, что <strong class="text-white">Ваша совместимость</strong>:
          </p>
        </div>

        <!-- Кольцо совместимости -->
        <div class="relative w-48 h-48 mx-auto flex items-center justify-center">
          <svg class="w-48 h-48 -rotate-90" viewBox="0 0 184 184">
            <defs>
              <linearGradient id="compatGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#FF2E88" />
                <stop offset="55%" stop-color="#8B5CF6" />
                <stop offset="100%" stop-color="#22F08B" />
              </linearGradient>
            </defs>
            <circle class="compat-ring-bg" cx="92" cy="92" r="${ringRadius}" />
            <circle
              id="compat-ring-circle"
              class="compat-ring-fg"
              cx="92"
              cy="92"
              r="${ringRadius}"
              stroke="url(#compatGrad)"
              stroke-dasharray="${ringCircumference.toFixed(2)}"
              stroke-dashoffset="${ringCircumference.toFixed(2)}"
              data-target-offset="${targetOffset.toFixed(2)}"
            />
          </svg>
          <div class="absolute inset-0 flex flex-col items-center justify-center">
            <div id="compat-number-anim" class="font-display font-black text-5xl text-gradient">0%</div>
            <div class="text-[10px] uppercase tracking-widest text-slate-400 font-bold mt-1">Совместимость</div>
          </div>
        </div>
      </article>

      <!-- ============================================================= -->
      <!-- БЛОК 2: АРХЕТИП ВАШЕЙ ПАРЫ И ЗВАНИЕ                           -->
      <!-- ============================================================= -->
      <article class="report-block space-y-5">
        <span class="report-eyebrow">🧬 02 / 17 • Архетип вашей пары</span>

        <div class="flex flex-col sm:flex-row sm:items-center gap-4">
          <div class="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#FF2E88]/25 to-[#8B5CF6]/25 border border-pink-500/35 flex items-center justify-center text-4xl shrink-0">
            ${esc(report.archetype.emoji)}
          </div>
          <div>
            <div class="text-xs uppercase tracking-widest text-slate-400 font-bold">Ваш архетип</div>
            <h2 class="font-display font-black text-2xl sm:text-3xl text-gradient-fire mt-0.5">
              ${esc(report.archetype.name)}
            </h2>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          <div class="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-400/25 space-y-1.5">
            <div class="text-xs font-display font-bold text-emerald-300 uppercase">❤️ В фазе любви</div>
            <p class="text-sm text-slate-200 leading-relaxed">${esc(report.archetype.lovePhase)}</p>
          </div>
          <div class="p-4 rounded-2xl bg-rose-500/10 border border-rose-400/25 space-y-1.5">
            <div class="text-xs font-display font-bold text-rose-300 uppercase">⚡ В фазе ссоры</div>
            <p class="text-sm text-slate-200 leading-relaxed">${esc(report.archetype.fightPhase)}</p>
          </div>
        </div>

        <div class="p-4 rounded-2xl bg-gradient-to-r from-[#FF2E88]/15 via-[#8B5CF6]/15 to-transparent border border-pink-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <span class="text-xs uppercase tracking-wider text-pink-200 font-semibold">🏆 Вы получили звание:</span>
          <span class="font-display font-extrabold text-sm sm:text-base text-white">${esc(report.archetype.award)}</span>
        </div>
      </article>

      <!-- ============================================================= -->
      <!-- БЛОК 3: АНАТОМИЯ ВАШЕЙ ПАРЫ (9 МЕТРИК + РАДАР CHART.JS)       -->
      <!-- ============================================================= -->
      <article class="report-block space-y-6">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <span class="report-eyebrow">📊 03 / 17 • Анатомия вашей пары</span>
          <span class="text-xs text-slate-400">9 ключевых показателей совместимости</span>
        </div>

        <!-- 9 карточек-шкал -->
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          ${anatomyCards
            .map((m) => {
              const st = colorByScore(m.value, m.invert);
              return `
                <div class="p-4 rounded-2xl bg-white/[0.04] border border-white/10 space-y-2.5">
                  <div class="flex items-start justify-between gap-2">
                    <span class="text-xs font-semibold text-slate-300 leading-snug">${m.icon} ${esc(m.label)}</span>
                    <span class="font-display font-black text-xl ${st.text} shrink-0">${m.value}%</span>
                  </div>
                  <div class="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                    <div class="h-full rounded-full bg-gradient-to-r ${st.bar}" style="width: ${m.value}%;"></div>
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>

        <!-- Радар-диаграмма сравнения P1 / P2 / Пара -->
        <div class="p-4 sm:p-5 rounded-2xl bg-[#0B0B14]/70 border border-white/10">
          <div class="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3 text-center">
            Сравнительный профиль: ${p1Name} vs ${p2Name} vs Итог пары
          </div>
          <div class="max-w-md mx-auto h-72 sm:h-80">
            <canvas id="anatomy-radar-chart"></canvas>
          </div>
        </div>
      </article>

      <!-- ============================================================= -->
      <!-- БЛОК 4: КТО ИЗ ВАС АБЬЮЗЕР? (VS-БЛОК)                         -->
      <!-- ============================================================= -->
      <article class="report-block space-y-5 border-rose-500/30">
        <span class="report-eyebrow">⚠️ 04 / 17 • Кто из вас абьюзер?</span>

        <div class="grid grid-cols-[1fr_auto_1fr] items-center gap-3 text-center">
          <div class="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1.5">
            <div class="text-3xl">${p1Avatar}</div>
            <div class="font-display font-bold text-sm truncate">${p1Name}</div>
            <div class="font-display font-black text-2xl ${report.abuser.p1Score >= 50 ? 'text-rose-400' : 'text-emerald-400'}">
              ${report.abuser.p1Score}%
            </div>
            <div class="w-full h-2 rounded-full bg-white/10 overflow-hidden">
              <div class="h-full rounded-full bg-gradient-to-r from-amber-400 to-rose-500" style="width:${report.abuser.p1Score}%"></div>
            </div>
            <div class="text-[10px] text-slate-400">Индекс давления</div>
          </div>

          <div class="font-display font-black text-xl sm:text-2xl text-gradient-fire px-1">VS</div>

          <div class="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1.5">
            <div class="text-3xl">${p2Avatar}</div>
            <div class="font-display font-bold text-sm truncate">${p2Name}</div>
            <div class="font-display font-black text-2xl ${report.abuser.p2Score >= 50 ? 'text-rose-400' : 'text-emerald-400'}">
              ${report.abuser.p2Score}%
            </div>
            <div class="w-full h-2 rounded-full bg-white/10 overflow-hidden">
              <div class="h-full rounded-full bg-gradient-to-r from-amber-400 to-rose-500" style="width:${report.abuser.p2Score}%"></div>
            </div>
            <div class="text-[10px] text-slate-400">Индекс давления</div>
          </div>
        </div>

        <div class="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 space-y-1.5">
          <div class="text-xs uppercase tracking-wider text-rose-300 font-bold">Мы выяснили, что абьюзер (главный манипулятор):</div>
          <div class="font-display font-black text-lg sm:text-xl text-white">${esc(report.abuser.verdictTitle)}</div>
          <p class="text-sm text-slate-200 leading-relaxed pt-1">${esc(report.abuser.explanation)}</p>
        </div>
      </article>

      <!-- ============================================================= -->
      <!-- БЛОК 5: БАТТЛ ОН VS ОНА (6 РАУНДОВ)                           -->
      <!-- ============================================================= -->
      <article class="report-block space-y-5">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <span class="report-eyebrow">⚔️ 05 / 17 • ${esc(report.battle.header)}</span>
          <span class="text-xs text-slate-400">6 честных раундов по вашим ответам</span>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          ${report.battle.rounds
            .map((r) => {
              const total = r.p1Score + r.p2Score || 1;
              const p1Pct = Math.round((r.p1Score / total) * 100);
              const p2Pct = 100 - p1Pct;
              return `
                <div class="p-4 rounded-2xl bg-white/[0.04] border border-white/10 space-y-3">
                  <div class="flex items-center justify-between gap-2">
                    <h3 class="font-display font-bold text-sm">${r.icon} ${esc(r.title)}</h3>
                    <span class="px-2.5 py-0.5 rounded-full bg-pink-500/20 border border-pink-500/35 text-[11px] font-bold text-pink-200 shrink-0">
                      ${esc(r.winner)}
                    </span>
                  </div>

                  <div class="space-y-1">
                    <div class="flex justify-between text-[11px] font-semibold">
                      <span class="${r.winnerSide === 'p1' ? 'text-pink-300' : 'text-slate-400'}">${p1Name}: ${r.p1Score}%</span>
                      <span class="${r.winnerSide === 'p2' ? 'text-purple-300' : 'text-slate-400'}">${p2Name}: ${r.p2Score}%</span>
                    </div>
                    <div class="w-full h-2.5 rounded-full overflow-hidden flex bg-white/10">
                      <div class="h-full bg-gradient-to-r from-[#FF2E88] to-[#FB7185]" style="width: ${p1Pct}%"></div>
                      <div class="h-full bg-gradient-to-r from-[#8B5CF6] to-[#38BDF8]" style="width: ${p2Pct}%"></div>
                    </div>
                  </div>

                  <p class="text-xs text-slate-300 leading-relaxed">${esc(r.comment)}</p>
                </div>
              `;
            })
            .join('')}
        </div>
      </article>

      <!-- ============================================================= -->
      <!-- БЛОК 6: ФЛАГОМЕТР ПАРЫ (ГРИН VS РЕД ФЛАГИ)                    -->
      <!-- ============================================================= -->
      <article class="report-block space-y-5">
        <span class="report-eyebrow">🚩 06 / 17 • Флагометр пары</span>
        <p class="text-sm text-slate-300">
          Мы пересчитали все <strong class="text-emerald-400">ГРИН</strong> и <strong class="text-rose-400">РЕД</strong> флаги в ваших ответах — без прикрас.
        </p>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div class="p-5 rounded-2xl bg-emerald-500/10 border border-emerald-400/30 flex items-center justify-between gap-3">
            <div>
              <div class="text-[11px] uppercase tracking-wider text-emerald-300 font-bold">🟢 Звание «ГРИНФЛАГ» получает</div>
              <div class="font-display font-black text-xl text-white mt-1">${esc(report.flags.greenWinner)}</div>
              <div class="text-xs text-emerald-200/80 mt-1">Всего гринфлагов у пары: <strong>${report.flags.totalGreen}</strong></div>
            </div>
            <div class="font-display font-black text-4xl text-emerald-400">${report.flags.totalGreen}</div>
          </div>

          <div class="p-5 rounded-2xl bg-rose-500/10 border border-rose-400/30 flex items-center justify-between gap-3">
            <div>
              <div class="text-[11px] uppercase tracking-wider text-rose-300 font-bold">🚩 Звание «РЕД ФЛАГ» получает</div>
              <div class="font-display font-black text-xl text-white mt-1">${esc(report.flags.redWinner)}</div>
              <div class="text-xs text-rose-200/80 mt-1">Всего редфлагов у пары: <strong>${report.flags.totalRed}</strong></div>
            </div>
            <div class="font-display font-black text-4xl text-rose-400">${report.flags.totalRed}</div>
          </div>
        </div>

        <!-- Детальный разбор флагов каждого партнёра -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          ${[report.flags.p1, report.flags.p2]
            .map(
              (pf) => `
                <div class="p-4 rounded-2xl bg-[#0B0B14]/70 border border-white/10 space-y-3">
                  <div class="font-display font-bold text-sm text-white">${esc(pf.name)}</div>
                  <div class="space-y-1.5">
                    <div class="text-[11px] font-bold uppercase text-emerald-400">Зелёные флаги (${pf.green.length}):</div>
                    <ul class="space-y-1 text-xs text-slate-200">
                      ${pf.green.map((g) => `<li class="flex gap-2"><span class="text-emerald-400 shrink-0">✔</span><span>${esc(g)}</span></li>`).join('')}
                    </ul>
                  </div>
                  <div class="space-y-1.5 pt-2 border-t border-white/10">
                    <div class="text-[11px] font-bold uppercase text-rose-400">Красные флаги (${pf.red.length}):</div>
                    ${
                      pf.red.length
                        ? `<ul class="space-y-1 text-xs text-slate-200">${pf.red.map((r) => `<li class="flex gap-2"><span class="text-rose-400 shrink-0">🚩</span><span>${esc(r)}</span></li>`).join('')}</ul>`
                        : `<div class="text-xs text-emerald-300">Критичных редфлагов не обнаружено — редкий результат!</div>`
                    }
                  </div>
                </div>
              `
            )
            .join('')}
        </div>
      </article>

      <!-- ============================================================= -->
      <!-- БЛОК 7: ПРОБЛЕМА, КОТОРАЯ МОЖЕТ ПРИВЕСТИ К РАССТАВАНИЮ        -->
      <!-- ============================================================= -->
      <article class="report-block space-y-5 border-rose-500/40">
        <span class="report-eyebrow">🚨 07 / 17 • Обнаружена главная проблема</span>

        <div class="space-y-2">
          <h2 class="font-display font-black text-xl sm:text-2xl text-white leading-snug">
            ОБНАРУЖЕНА ПРОБЛЕМА, КОТОРАЯ МОЖЕТ ПРИВЕСТИ К ВАШЕМУ РАССТАВАНИЮ
          </h2>
          <div class="p-4 rounded-2xl bg-rose-500/15 border border-rose-500/35 space-y-1.5">
            <div class="text-xs font-bold uppercase text-rose-300">• Главная причина потенциального расставания:</div>
            <div class="font-display font-bold text-base sm:text-lg text-white">${esc(report.breakupProblem.title)}</div>
            <p class="text-sm text-slate-200 leading-relaxed pt-1">${esc(report.breakupProblem.desc)}</p>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-3.5">
          <div class="p-4 rounded-2xl bg-white/5 border border-amber-400/30 text-center">
            <div class="text-xs text-slate-400 font-semibold">Вероятность поссориться</div>
            <div class="font-display font-black text-3xl sm:text-4xl text-amber-400 mt-1">${report.breakupProblem.fightProb}%</div>
          </div>
          <div class="p-4 rounded-2xl bg-white/5 border border-rose-500/35 text-center">
            <div class="text-xs text-slate-400 font-semibold">Вероятность расстаться</div>
            <div class="font-display font-black text-3xl sm:text-4xl text-rose-400 mt-1">${report.breakupProblem.breakupProb}%</div>
          </div>
        </div>

        <!-- Инструкция: как исправить -->
        <div class="p-5 rounded-2xl bg-emerald-500/10 border border-emerald-400/25 space-y-3">
          <div class="font-display font-bold text-sm sm:text-base text-emerald-300">
            🛠️ Инструкция: как вам исправить ситуацию на ранней стадии
          </div>
          <ol class="space-y-2.5 text-sm text-slate-200">
            ${report.breakupProblem.steps
              .map(
                (step, idx) => `
                  <li class="flex items-start gap-3">
                    <span class="w-6 h-6 rounded-lg bg-emerald-500/25 text-emerald-300 font-display font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">${idx + 1}</span>
                    <span class="leading-relaxed">${esc(step)}</span>
                  </li>
                `
              )
              .join('')}
          </ol>
        </div>
      </article>

      <!-- ============================================================= -->
      <!-- БЛОК 8: ПРОГНОЗ — СКОЛЬКО ЕЩЁ ПРОЖИВУТ ВАШИ ОТНОШЕНИЯ?        -->
      <!-- ============================================================= -->
      <article class="report-block space-y-5">
        <span class="report-eyebrow">⏳ 08 / 17 • Прогноз отношений</span>

        <div class="space-y-2">
          <h2 class="font-display font-black text-xl sm:text-2xl">СКОЛЬКО ЕЩЁ ПРОЖИВУТ ВАШИ ОТНОШЕНИЯ?</h2>
          <div class="font-display font-extrabold text-xl sm:text-2xl text-gradient">${esc(report.lifespan.headline)}</div>
          <p class="text-sm text-slate-300 leading-relaxed">${esc(report.lifespan.sub)}</p>
        </div>

        <div class="p-4 rounded-2xl bg-[#0B0B14]/70 border border-white/10">
          <div class="h-52 sm:h-60">
            <canvas id="lifespan-line-chart"></canvas>
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          ${report.lifespan.timeline
            .map(
              (t) => `
                <div class="p-4 rounded-2xl bg-white/[0.04] border border-white/10 space-y-1.5">
                  <div class="flex items-center justify-between">
                    <span class="text-xs font-bold uppercase text-purple-300">${esc(t.period)}</span>
                    <span class="font-display font-black text-lg text-white">${t.chance}%</span>
                  </div>
                  <p class="text-xs text-slate-300 leading-relaxed">${esc(t.note)}</p>
                </div>
              `
            )
            .join('')}
        </div>
      </article>

      <!-- ============================================================= -->
      <!-- БЛОК 9: СИЛЬНЫЕ И СЛАБЫЕ СТОРОНЫ + КОЗЫРЬ ПАРЫ                -->
      <!-- ============================================================= -->
      <article class="report-block space-y-5">
        <span class="report-eyebrow">💎 09 / 17 • Сильные и слабые стороны</span>
        <h2 class="font-display font-black text-xl sm:text-2xl">ВАШИ СИЛЬНЫЕ И СЛАБЫЕ СТОРОНЫ ПАРЫ</h2>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="p-5 rounded-2xl bg-emerald-500/10 border border-emerald-400/25 space-y-3">
            <div class="font-display font-bold text-sm text-emerald-300 uppercase">💚 Сильные стороны</div>
            <ul class="space-y-2.5 text-sm text-slate-200">
              ${report.strengthsWeaknesses.strengths
                .map(
                  (s) => `
                    <li class="flex items-start justify-between gap-3">
                      <span class="leading-snug">• ${esc(s.text)}</span>
                      <span class="font-display font-bold text-xs text-emerald-400 shrink-0">${s.score}%</span>
                    </li>
                  `
                )
                .join('')}
            </ul>
          </div>

          <div class="p-5 rounded-2xl bg-rose-500/10 border border-rose-400/25 space-y-3">
            <div class="font-display font-bold text-sm text-rose-300 uppercase">💔 Слабые стороны</div>
            <ul class="space-y-2.5 text-sm text-slate-200">
              ${report.strengthsWeaknesses.weaknesses
                .map(
                  (w) => `
                    <li class="flex items-start justify-between gap-3">
                      <span class="leading-snug">• ${esc(w.text)}</span>
                      <span class="font-display font-bold text-xs text-rose-400 shrink-0">${w.score}%</span>
                    </li>
                  `
                )
                .join('')}
            </ul>
          </div>
        </div>

        <div class="p-5 rounded-2xl bg-gradient-to-r from-[#FF2E88]/20 via-[#8B5CF6]/20 to-emerald-500/15 border border-pink-500/35 space-y-1.5">
          <div class="text-xs font-display font-bold uppercase tracking-wider text-pink-200">
            ✨ Почему другие пары вам завидуют? Это ваш козырь — сохраните его!
          </div>
          <p class="text-sm sm:text-base text-white font-medium leading-relaxed">
            ${esc(report.strengthsWeaknesses.envyTrumpCard)}
          </p>
        </div>
      </article>

      <!-- ============================================================= -->
      <!-- БЛОК 10: ЧТО О ВАШЕЙ ПАРЕ ГОВОРЯТ ЗА СПИНОЙ                   -->
      <!-- ============================================================= -->
      <article class="report-block space-y-5">
        <span class="report-eyebrow">👀 10 / 17 • Сплетни окружения</span>
        <div>
          <h2 class="font-display font-black text-xl sm:text-2xl">ЧТО О ВАШЕЙ ПАРЕ ГОВОРЯТ ЗА СПИНОЙ</h2>
          <p class="text-xs sm:text-sm text-slate-400 mt-1">Друзья вам об этом в лицо не скажут...</p>
        </div>

        <div class="space-y-3">
          ${report.gossip
            .map(
              (g) => `
                <div class="gossip-bubble space-y-1.5">
                  <div class="flex items-center justify-between text-[11px]">
                    <span class="font-bold text-pink-300">${esc(g.author)}</span>
                    <span class="text-slate-500">${esc(g.time)}</span>
                  </div>
                  <p class="text-sm text-slate-200 leading-relaxed">${esc(g.text)}</p>
                </div>
              `
            )
            .join('')}
        </div>
      </article>

      <!-- ============================================================= -->
      <!-- БЛОК 11: ВЕРОЯТНОСТЬ ИЗМЕНЫ И СЕКСУАЛЬНЫЙ РИТМ                -->
      <!-- ============================================================= -->
      <article class="report-block space-y-6">
        <span class="report-eyebrow">🔥 11 / 17 • Сексуальный ритм и верность</span>
        <h2 class="font-display font-black text-xl sm:text-2xl">МЫ РАССЧИТАЛИ ВЕРОЯТНОСТЬ ИЗМЕНЫ В ВАШЕЙ ПАРЕ</h2>

        <!-- Шкала сексуального ритма -->
        <div class="p-5 rounded-2xl bg-[#0B0B14]/75 border border-white/10 space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="font-display font-bold text-sm text-white">Ваш сексуальный ритм</span>
            <span class="px-3 py-1 rounded-full text-xs font-bold ${
              report.cheating.rhythmLevel === 'match'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/35'
                : report.cheating.rhythmLevel === 'slight'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-400/35'
                : 'bg-rose-500/20 text-rose-300 border border-rose-400/35'
            }">
              ${esc(report.cheating.rhythmVerdict)}
            </span>
          </div>

          <div class="relative pt-8 pb-3">
            <!-- Метка P1 -->
            <div class="absolute top-0 -translate-x-1/2 flex flex-col items-center" style="left: ${Math.max(7, Math.min(93, p1LibidoPos))}%">
              <span class="px-2 py-0.5 rounded-md bg-pink-500 text-white text-[10px] font-bold whitespace-nowrap shadow">
                ${p1Name} (${report.cheating.p1Libido}/10)
              </span>
              <span class="w-0.5 h-3 bg-pink-400"></span>
            </div>

            <!-- Сама полоса -->
            <div class="w-full h-3 rounded-full bg-gradient-to-r from-blue-500 via-purple-500 to-[#FF2E88]"></div>

            <!-- Метка P2 -->
            <div class="absolute bottom-0 -translate-x-1/2 flex flex-col items-center translate-y-4" style="left: ${Math.max(7, Math.min(93, p2LibidoPos))}%">
              <span class="w-0.5 h-3 bg-cyan-400"></span>
              <span class="px-2 py-0.5 rounded-md bg-cyan-500 text-slate-950 text-[10px] font-extrabold whitespace-nowrap shadow">
                ${p2Name} (${report.cheating.p2Libido}/10)
              </span>
            </div>
          </div>

          <div class="flex justify-between text-[11px] text-slate-400 pt-5">
            <span>❄️ Слабое влечение</span>
            <span>🔥 Сильное влечение</span>
          </div>
        </div>

        <!-- Итоговый % измены -->
        <div class="p-5 rounded-2xl bg-white/[0.04] border border-white/10 flex flex-col sm:flex-row sm:items-center gap-4">
          <div class="text-center sm:text-left shrink-0 sm:pr-5 sm:border-r sm:border-white/10">
            <div class="text-xs uppercase tracking-wider text-slate-400 font-semibold">Вероятность измены</div>
            <div class="font-display font-black text-4xl ${cheatStyle.text} mt-1">${report.cheating.cheatProb}%</div>
          </div>
          <p class="text-sm text-slate-200 leading-relaxed">${esc(report.cheating.analysis)}</p>
        </div>
      </article>

      <!-- ============================================================= -->
      <!-- БЛОК 12: ЧТО ПАРТНЁРА РАЗДРАЖАЕТ В ТЕБЕ БОЛЬШЕ ВСЕГО?         -->
      <!-- ============================================================= -->
      <article class="report-block space-y-5">
        <span class="report-eyebrow">😤 12 / 17 • Триггеры раздражения</span>
        <h2 class="font-display font-black text-xl sm:text-2xl">ЧТО ПАРТНЁРА РАЗДРАЖАЕТ В ТЕБЕ БОЛЬШЕ ВСЕГО?</h2>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="p-5 rounded-2xl bg-rose-500/10 border border-rose-400/25 space-y-3">
            <div class="font-display font-bold text-sm text-rose-300">${esc(report.annoyances.p2InP1Title)}</div>
            <ul class="space-y-2 text-sm text-slate-200">
              ${report.annoyances.p2InP1Items
                .map((item) => `<li class="flex gap-2.5"><span class="text-rose-400 shrink-0">⚡</span><span>${esc(item)}</span></li>`)
                .join('')}
            </ul>
          </div>

          <div class="p-5 rounded-2xl bg-amber-500/10 border border-amber-400/25 space-y-3">
            <div class="font-display font-bold text-sm text-amber-300">${esc(report.annoyances.p1InP2Title)}</div>
            <ul class="space-y-2 text-sm text-slate-200">
              ${report.annoyances.p1InP2Items
                .map((item) => `<li class="flex gap-2.5"><span class="text-amber-400 shrink-0">⚡</span><span>${esc(item)}</span></li>`)
                .join('')}
            </ul>
          </div>
        </div>
      </article>

      <!-- ============================================================= -->
      <!-- БЛОК 13: ЗА ЧТО ВЫ БОЛЬШЕ ВСЕГО ЛЮБИТЕ И ЦЕНИТЕ ДРУГ ДРУГА    -->
      <!-- ============================================================= -->
      <article class="report-block space-y-5 border-pink-500/35">
        <span class="report-eyebrow">❤️ 13 / 17 • Самый эмоциональный блок</span>
        <h2 class="font-display font-black text-xl sm:text-2xl text-gradient">
          ЗА ЧТО ВЫ БОЛЬШЕ ВСЕГО ЛЮБИТЕ И ЦЕНИТЕ ДРУГ ДРУГА
        </h2>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="p-5 rounded-2xl bg-gradient-to-br from-pink-500/15 to-purple-500/10 border border-pink-400/30 space-y-3">
            <div class="font-display font-bold text-sm text-pink-200">${esc(report.loveReasons.p2LovesP1Title)}</div>
            <ul class="space-y-2 text-sm text-white">
              ${report.loveReasons.p2LovesP1Items
                .map((item) => `<li class="flex gap-2.5"><span class="text-pink-400 shrink-0">💖</span><span>${esc(item)}</span></li>`)
                .join('')}
            </ul>
          </div>

          <div class="p-5 rounded-2xl bg-gradient-to-br from-purple-500/15 to-cyan-500/10 border border-purple-400/30 space-y-3">
            <div class="font-display font-bold text-sm text-purple-200">${esc(report.loveReasons.p1LovesP2Title)}</div>
            <ul class="space-y-2 text-sm text-white">
              ${report.loveReasons.p1LovesP2Items
                .map((item) => `<li class="flex gap-2.5"><span class="text-purple-400 shrink-0">💖</span><span>${esc(item)}</span></li>`)
                .join('')}
            </ul>
          </div>
        </div>
      </article>

      <!-- ============================================================= -->
      <!-- БЛОК 14: ПЯТЬ ИДЕЙ ДЛЯ СВИДАНИЙ-ЛЕКАРСТВ                      -->
      <!-- ============================================================= -->
      <article class="report-block space-y-5">
        <span class="report-eyebrow">🎟️ 14 / 17 • Персональный рецепт</span>
        <div>
          <h2 class="font-display font-black text-xl sm:text-2xl">
            ПЯТЬ ИДЕЙ ДЛЯ СВИДАНИЙ, КОТОРЫЕ ПОМОГУТ РЕШИТЬ ВАШИ ГЛАВНЫЕ ПРОБЛЕМЫ
          </h2>
        </div>

        <div class="space-y-3">
          ${report.dateIdeas
            .map(
              (d) => `
                <div class="p-4 sm:p-5 rounded-2xl bg-white/[0.04] border border-white/10 space-y-2">
                  <div class="flex items-center gap-2.5">
                    <span class="w-7 h-7 rounded-xl bg-gradient-to-br from-[#FF2E88] to-[#8B5CF6] font-display font-extrabold text-xs flex items-center justify-center shrink-0">
                      ${d.num}
                    </span>
                    <span class="text-xs font-semibold text-pink-300">
                      Мы заметили, ${esc(d.noticed)}.
                    </span>
                  </div>
                  <p class="text-sm text-slate-200 leading-relaxed pl-0 sm:pl-9">
                    <strong class="text-white">Поэтому предлагаем идеальное «свидание»:</strong> ${esc(d.idea)}
                  </p>
                </div>
              `
            )
            .join('')}
        </div>
      </article>

      <!-- ============================================================= -->
      <!-- БЛОК 15: СМОГЛИ БЫ ВЫ ПРОЙТИ ЭТИ 7 ИСПЫТАНИЙ?                 -->
      <!-- ============================================================= -->
      <article class="report-block space-y-5">
        <span class="report-eyebrow">🌪️ 15 / 17 • Стресс-тест пары (7 испытаний)</span>
        <h2 class="font-display font-black text-xl sm:text-2xl">СМОГЛИ БЫ ВЫ ПРОЙТИ ЭТИ ИСПЫТАНИЯ?</h2>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          ${report.challenges
            .map((ch) => {
              const badgeCls =
                ch.tone === 'green'
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/35'
                  : ch.tone === 'amber'
                  ? 'bg-amber-500/20 text-amber-300 border-amber-400/35'
                  : 'bg-rose-500/20 text-rose-300 border-rose-400/35';
              const barCls =
                ch.tone === 'green'
                  ? 'from-[#22F08B] to-[#38BDF8]'
                  : ch.tone === 'amber'
                  ? 'from-[#FFB020] to-[#F97316]'
                  : 'from-[#FF3B5C] to-[#FF2E88]';

              return `
                <div class="p-4 sm:p-5 rounded-2xl bg-white/[0.04] border border-white/10 space-y-3 flex flex-col justify-between">
                  <div class="space-y-2">
                    <div class="flex items-start justify-between gap-2">
                      <h3 class="font-display font-bold text-sm sm:text-base text-white">
                        ${ch.icon} ${esc(ch.title)}
                      </h3>
                      <span class="font-display font-black text-lg text-white shrink-0">${ch.score}%</span>
                    </div>
                    <p class="text-xs text-slate-400 leading-relaxed">${esc(ch.promptDesc)}</p>
                    <div class="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                      <div class="h-full rounded-full bg-gradient-to-r ${barCls}" style="width: ${ch.score}%"></div>
                    </div>
                  </div>
                  <div class="pt-2 border-t border-white/10 space-y-1.5">
                    <span class="inline-block px-2.5 py-0.5 rounded-full border text-[10px] font-bold uppercase ${badgeCls}">
                      Вердикт: ${esc(ch.badge)}
                    </span>
                    <p class="text-xs sm:text-sm text-slate-200 leading-relaxed">${esc(ch.verdict)}</p>
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>
      </article>

      <!-- ============================================================= -->
      <!-- БЛОК 16: ПОП-КУЛЬТУРА ВАШЕЙ ПАРЫ (ФИЛЬМ + КОТИКИ + МУЛЬТ)     -->
      <!-- ============================================================= -->
      <article class="report-block space-y-5">
        <span class="report-eyebrow">🎬 16 / 17 • Поп-культура вашей пары</span>

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <!-- Карточка 1: Фильм -->
          <div class="p-5 rounded-2xl bg-gradient-to-b from-purple-500/15 to-white/[0.03] border border-purple-400/25 flex flex-col justify-between space-y-3">
            <div class="space-y-2">
              <div class="text-[11px] font-display font-bold uppercase tracking-wider text-purple-300">
                🎥 В каком фильме ваши отношения?
              </div>
              <h3 class="font-display font-black text-xl text-white">${esc(report.popCulture.movie.title)}</h3>
              <div class="inline-block px-2.5 py-1 rounded-lg bg-white/10 text-[11px] text-purple-200 font-semibold">
                ${esc(report.popCulture.movie.genre)}
              </div>
            </div>
            <p class="text-xs sm:text-sm text-slate-200 leading-relaxed">${esc(report.popCulture.movie.reason)}</p>
          </div>

          <!-- Карточка 2: Мем с котиками -->
          <div class="p-5 rounded-2xl bg-gradient-to-b from-pink-500/15 to-white/[0.03] border border-pink-400/25 space-y-3">
            <div class="text-[11px] font-display font-bold uppercase tracking-wider text-pink-300">
              🐱 Какой мем с котиками описывает вашу пару?
            </div>
            ${buildCatMemeSvg(report.popCulture.catMeme.mood, report.p1.name, report.p2.name)}
            <div class="space-y-1">
              <h3 class="font-display font-bold text-sm text-white">${esc(report.popCulture.catMeme.title)}</h3>
              <div class="text-xs italic text-pink-200 font-medium">${esc(report.popCulture.catMeme.caption)}</div>
              <p class="text-xs text-slate-300 leading-relaxed pt-1">${esc(report.popCulture.catMeme.desc)}</p>
            </div>
          </div>

          <!-- Карточка 3: Мультфильм -->
          <div class="p-5 rounded-2xl bg-gradient-to-b from-emerald-500/15 to-white/[0.03] border border-emerald-400/25 flex flex-col justify-between space-y-3">
            <div class="space-y-2">
              <div class="text-[11px] font-display font-bold uppercase tracking-wider text-emerald-300">
                🧸 Какая вы пара из мультфильмов?
              </div>
              <h3 class="font-display font-black text-xl text-white">${esc(report.popCulture.cartoon.title)}</h3>
            </div>
            <p class="text-xs sm:text-sm text-slate-200 leading-relaxed">${esc(report.popCulture.cartoon.desc)}</p>
          </div>
        </div>
      </article>

      <!-- ============================================================= -->
      <!-- БЛОК 17: ФИНАЛЬНОЕ ЗАКЛЮЧЕНИЕ ОТ 6 НЕЙРОСЕТЕЙ + ЭКСПОРТ       -->
      <!-- ============================================================= -->
      <article class="report-block space-y-6 border-pink-500/40">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="report-eyebrow">🧠 17 / 17 • Финальное заключение от 6 нейросетей</span>
          <span class="px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-semibold text-pink-200">
            ⏱️ Спорили между собой ${esc(report.finalVerdict.disputeTime)}, чтобы дать этот ответ!
          </span>
        </div>

        <h2 class="font-display font-black text-2xl sm:text-3xl text-gradient">
          ЧТО ЖДЁТ ВАШУ ПАРУ ДАЛЬШЕ?
        </h2>

        <div class="space-y-3.5 text-sm sm:text-base text-slate-200 leading-relaxed">
          ${report.finalVerdict.paragraphs.map((p) => `<p>${esc(p)}</p>`).join('')}
        </div>

        <!-- Кнопки экспорта внизу отчёта -->
        <div class="no-print pt-4 border-t border-white/10 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button id="footer-btn-pdf" class="btn-secondary py-3.5 px-4 rounded-2xl font-display font-bold text-xs uppercase tracking-wider hover:bg-emerald-500/20 hover:border-emerald-400/40">
            📄 Скачать отчёт в PDF
          </button>
          <button id="footer-btn-stories" class="btn-primary py-3.5 px-4 rounded-2xl font-display font-bold text-xs uppercase tracking-wider">
            📸 Карточка Stories (PNG)
          </button>
          <button id="footer-btn-share" class="btn-secondary py-3.5 px-4 rounded-2xl font-display font-bold text-xs uppercase tracking-wider hover:bg-purple-500/20 hover:border-purple-400/40">
            🔗 Поделиться отчётом
          </button>
        </div>
      </article>
    `;

    // Привязываем нижние кнопки к тем же колбэкам, что и в шапке
    const fPdf = document.getElementById('footer-btn-pdf');
    const fStories = document.getElementById('footer-btn-stories');
    const fShare = document.getElementById('footer-btn-share');
    if (fPdf && callbacks.onPdf) fPdf.addEventListener('click', callbacks.onPdf);
    if (fStories && callbacks.onStories) fStories.addEventListener('click', callbacks.onStories);
    if (fShare && callbacks.onShare) fShare.addEventListener('click', callbacks.onShare);

    // Анимация кольца и счётчика совместимости
    animateCompatibilityRing(report.compatibility);

    // Построение обоих графиков Chart.js
    renderRadarChart(report);
    renderLifespanChart(report);
  }

  function animateCompatibilityRing(targetValue) {
    const circle = document.getElementById('compat-ring-circle');
    const numEl = document.getElementById('compat-number-anim');
    if (!circle || !numEl) return;

    requestAnimationFrame(() => {
      circle.style.strokeDashoffset = circle.dataset.targetOffset;
    });

    const duration = 1100;
    const start = performance.now();
    function tick(now) {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      numEl.textContent = `${Math.round(eased * targetValue)}%`;
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  function renderRadarChart(report) {
    const canvas = document.getElementById('anatomy-radar-chart');
    if (!canvas || typeof Chart === 'undefined') return;

    if (radarChartInstance) {
      radarChartInstance.destroy();
      radarChartInstance = null;
    }

    radarChartInstance = new Chart(canvas, {
      type: 'radar',
      data: {
        labels: report.radar.labels,
        datasets: [
          {
            label: report.p1.name,
            data: report.radar.p1Data,
            borderColor: '#FF2E88',
            backgroundColor: 'rgba(255, 46, 136, 0.16)',
            borderWidth: 2,
            pointRadius: 3
          },
          {
            label: report.p2.name,
            data: report.radar.p2Data,
            borderColor: '#38BDF8',
            backgroundColor: 'rgba(56, 189, 248, 0.14)',
            borderWidth: 2,
            pointRadius: 3
          },
          {
            label: 'Итог пары',
            data: report.radar.coupleData,
            borderColor: '#22F08B',
            backgroundColor: 'rgba(34, 240, 139, 0.12)',
            borderWidth: 2.5,
            borderDash: [4, 4],
            pointRadius: 3
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          r: {
            min: 0,
            max: 100,
            ticks: { display: false, stepSize: 25 },
            grid: { color: 'rgba(255,255,255,0.10)' },
            angleLines: { color: 'rgba(255,255,255,0.10)' },
            pointLabels: {
              color: '#cbd5e1',
              font: { family: 'Inter', size: 11, weight: '600' }
            }
          }
        },
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              color: '#e2e8f0',
              boxWidth: 12,
              padding: 14,
              font: { family: 'Inter', size: 11 }
            }
          }
        }
      }
    });
  }

  function renderLifespanChart(report) {
    const canvas = document.getElementById('lifespan-line-chart');
    if (!canvas || typeof Chart === 'undefined') return;

    if (lifespanChartInstance) {
      lifespanChartInstance.destroy();
      lifespanChartInstance = null;
    }

    const labels = ['Сейчас', ...report.lifespan.timeline.map((t) => t.period)];
    const values = [report.compatibility, ...report.lifespan.timeline.map((t) => t.chance)];

    lifespanChartInstance = new Chart(canvas, {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: 'Индекс устойчивости пары (%)',
            data: values,
            borderColor: '#22F08B',
            backgroundColor: 'rgba(34, 240, 139, 0.16)',
            fill: true,
            tension: 0.36,
            borderWidth: 3,
            pointBackgroundColor: '#FF2E88',
            pointBorderColor: '#ffffff',
            pointBorderWidth: 2,
            pointRadius: 5
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          y: {
            min: 0,
            max: 100,
            grid: { color: 'rgba(255,255,255,0.07)' },
            ticks: {
              color: '#94a3b8',
              callback: (v) => `${v}%`
            }
          },
          x: {
            grid: { display: false },
            ticks: { color: '#cbd5e1', font: { size: 11, weight: '600' } }
          }
        },
        plugins: {
          legend: { display: false }
        }
      }
    });
  }

  // ===================================================================
  // ЭКСПОРТ В PDF И КАРТОЧКУ STORIES (1080×1920 PNG)
  // ===================================================================

  function exportPDF() {
    window.print();
  }

  async function exportStoriesPNG(report) {
    if (typeof html2canvas === 'undefined') {
      throw new Error('Библиотека html2canvas не загружена');
    }

    const stage = document.getElementById('stories-export-stage');
    if (!stage) return;

    const topMetrics = [
      { label: 'Доверие', val: report.anatomy.trust },
      { label: 'Вайб пары', val: report.anatomy.vibe },
      { label: 'Секс-химия', val: report.anatomy.sex },
      { label: 'Токсичность', val: report.anatomy.toxicity },
      { label: 'Юмор', val: report.anatomy.humor },
      { label: 'Ценности', val: report.anatomy.values }
    ];

    stage.innerHTML = `
      <div id="stories-poster" style="
        width:1080px;
        height:1920px;
        background: radial-gradient(circle at 20% 10%, #3b0d36 0%, #121028 45%, #0B0B14 100%);
        color:#ffffff;
        font-family:'Inter', sans-serif;
        padding:72px 68px;
        display:flex;
        flex-direction:column;
        justify-content:space-between;
        position:relative;
        overflow:hidden;
      ">
        <!-- Верх -->
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <div style="font-family:'Unbounded',sans-serif;font-weight:900;font-size:34px;letter-spacing:-0.02em;">
            SOULMATE<span style="color:#FF2E88;">SCAN</span>
          </div>
          <div style="padding:12px 24px;border-radius:999px;background:rgba(34,240,139,0.16);border:2px solid rgba(34,240,139,0.45);color:#22F08B;font-weight:800;font-size:20px;">
            FULL SCAN • FREE
          </div>
        </div>

        <!-- Центр: Имена + Совместимость + Архетип -->
        <div style="text-align:center;margin-top:20px;">
          <div style="font-size:34px;font-weight:700;color:#cbd5e1;margin-bottom:16px;">
            ${esc(report.p1.name)}  ❤️  ${esc(report.p2.name)}
          </div>
          <div style="font-family:'Unbounded',sans-serif;font-weight:900;font-size:172px;line-height:1;color:#FF2E88;text-shadow:0 16px 60px rgba(255,46,136,0.45);">
            ${report.compatibility}%
          </div>
          <div style="font-size:24px;text-transform:uppercase;letter-spacing:0.22em;color:#94a3b8;font-weight:700;margin-top:10px;">
            СОВМЕСТИМОСТЬ ПАРЫ
          </div>

          <div style="margin-top:46px;padding:34px 36px;border-radius:36px;background:rgba(255,255,255,0.06);border:2px solid rgba(255,46,136,0.45);">
            <div style="font-size:22px;color:#f9a8d4;text-transform:uppercase;letter-spacing:0.14em;font-weight:800;">
              ${esc(report.archetype.emoji)} АРХЕТИП ПАРЫ
            </div>
            <div style="font-family:'Unbounded',sans-serif;font-weight:900;font-size:44px;color:#ffffff;margin-top:12px;">
              ${esc(report.archetype.name)}
            </div>
            <div style="margin-top:16px;font-size:24px;color:#fbbf24;font-weight:700;">
              🏆 Звание: ${esc(report.archetype.award)}
            </div>
          </div>
        </div>

        <!-- 6 ключевых шкал -->
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:22px;margin-top:34px;">
          ${topMetrics
            .map(
              (m) => `
                <div style="padding:26px 28px;border-radius:26px;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.12);">
                  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
                    <span style="font-size:24px;color:#cbd5e1;font-weight:600;">${esc(m.label)}</span>
                    <span style="font-family:'Unbounded',sans-serif;font-weight:900;font-size:34px;color:#ffffff;">${m.val}%</span>
                  </div>
                  <div style="width:100%;height:14px;border-radius:999px;background:rgba(255,255,255,0.12);overflow:hidden;">
                    <div style="width:${m.val}%;height:100%;border-radius:999px;background:linear-gradient(90deg,#FF2E88,#8B5CF6,#22F08B);"></div>
                  </div>
                </div>
              `
            )
            .join('')}
        </div>

        <!-- Флагометр + Кино -->
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:22px;margin-top:24px;">
          <div style="padding:26px 28px;border-radius:26px;background:rgba(34,240,139,0.12);border:2px solid rgba(34,240,139,0.35);">
            <div style="font-size:20px;color:#6ee7b7;font-weight:800;">🟢 ГРИНФЛАГ ПАРЫ</div>
            <div style="font-family:'Unbounded',sans-serif;font-size:30px;font-weight:800;margin-top:8px;">${esc(report.flags.greenWinner)}</div>
          </div>
          <div style="padding:26px 28px;border-radius:26px;background:rgba(255,59,92,0.14);border:2px solid rgba(255,59,92,0.38);">
            <div style="font-size:20px;color:#fda4af;font-weight:800;">🚩 РЕД ФЛАГ ПАРЫ</div>
            <div style="font-family:'Unbounded',sans-serif;font-size:30px;font-weight:800;margin-top:8px;">${esc(report.flags.redWinner)}</div>
          </div>
        </div>

        <!-- Подвал -->
        <div style="display:flex;justify-content:space-between;align-items:center;padding-top:26px;border-top:1px solid rgba(255,255,255,0.15);font-size:22px;color:#94a3b8;">
          <span>🎬 Фильм: <strong style="color:#ffffff;">${esc(report.popCulture.movie.title)}</strong></span>
          <span>💔 Риск измены: <strong style="color:#FF2E88;">${report.cheating.cheatProb}%</strong></span>
        </div>
      </div>
    `;

    const poster = document.getElementById('stories-poster');
    const canvas = await html2canvas(poster, {
      scale: 1,
      useCORS: true,
      backgroundColor: '#0B0B14',
      width: 1080,
      height: 1920
    });

    const link = document.createElement('a');
    const safeName = `${report.p1.name}_${report.p2.name}`.replace(/[^a-zA-Zа-яА-Я0-9_-]/g, '');
    link.download = `SoulmateScan_${safeName || 'Couple'}_Stories.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();

    stage.innerHTML = '';
  }

  window.SoulmateReport = {
    renderReport,
    exportPDF,
    exportStoriesPNG
  };
})();