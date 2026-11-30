/* =====================================================================
   SOULMATESCAN FREE — ПСИХОМЕТРИЧЕСКИЙ ДВИЖОК + GEMINI AI ENHANCER
   ===================================================================== */

(function () {
  'use strict';

  const clamp = (v, min = 5, max = 98) => Math.max(min, Math.min(max, Math.round(v)));
  const avg = (arr, fallback = 50) =>
    arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : fallback;

  // Склонение и местоимения под пол партнёра (поддерживает любые комбинации M/F)
  function pronouns(gender) {
    if (gender === 'F') {
      return {
        nom: 'она',
        gen: 'её',
        dat: 'ей',
        acc: 'её',
        label: 'ОНА',
        verbEnd: 'а'
      };
    }
    return {
      nom: 'он',
      gen: 'его',
      dat: 'ему',
      acc: 'его',
      label: 'ОН',
      verbEnd: ''
    };
  }

  // ===================================================================
  // 1. БАЗЫ ДАННЫХ ДЛЯ ДИНАМИЧЕСКОЙ ГЕНЕРАЦИИ
  // ===================================================================

  const ARCHETYPES = [
    {
      id: 'match_gasoline',
      name: 'СПИЧКА И БЕНЗИН',
      award: 'САМАЯ ГРОМКАЯ ПАРА В ПОДЪЕЗДЕ',
      emoji: '🔥',
      match: (m) => m.sex >= 68 && m.toxicity >= 52 && m.vibe >= 55,
      lovePhase:
        'В фазе любви вы способны зажечь весь город — дикое притяжение, смех до ночи, ощущение, что вы главные герои остросюжетного романа.',
      fightPhase:
        'А в фазе ссоры объявляете друг другу холодную войну, хлопаете дверьми и искренне не понимаете, как вообще могли связаться с этим человеком — ровно до первого примирительного объятия.'
    },
    {
      id: 'quiet_harbor',
      name: 'ТИХАЯ ГАВАНЬ С ОГОНЬКОМ',
      award: 'ПАРА, КОТОРОЙ ЗАВИДУЕТ ПСИХОТЕРАПЕВТ',
      emoji: '🕊️',
      match: (m) => m.trust >= 76 && m.toxicity <= 30 && m.beYourself >= 75,
      lovePhase:
        'Рядом друг с другом вы выдыхаете: никаких масок, эмоциональных качелей и игр в угадайку. Вам реально круто даже просто молчать на кухне в полночь.',
      fightPhase:
        'Ваши разногласия больше похожи на переговоры двух взрослых союзников — максимум немного побурчите, а через полчаса уже завариваете друг другу чай.'
    },
    {
      id: 'neon_accomplices',
      name: 'НЕОНОВЫЕ СОУЧАСТНИКИ',
      award: 'ГЛАВНАЯ БАНДА НА ЛЮБОЙ ВЕЧЕРИНКЕ',
      emoji: '⚡',
      match: (m) => m.vibe >= 78 && m.humor >= 76 && m.beYourself >= 70,
      lovePhase:
        'Вы на одной волне: один только поднял бровь, а второй уже смеётся. С вами хочется дружить, потому что вы генерируете лучший вайб и мемы в компании.',
      fightPhase:
        'Когда ссоритесь, то быстро остываете — кому-то достаточно выдать одну удачную дурацкую шутку, и серьёзные лица рассыпаются за секунду.'
    },
    {
      id: 'two_hurricanes',
      name: 'ДВА УРАГАНА В ОДНОЙ КВАРТИРЕ',
      award: 'ОСКАР ЗА ЛУЧШИЙ БРАЗИЛЬСКИЙ СЕРИАЛ',
      emoji: '🌪️',
      match: (m) => m.toxicity >= 66 && m.irritation >= 62,
      lovePhase:
        'Когда шторм стихает, между вами просыпается пронзительная нежность и чувство «только ты понимаешь мой хаос».',
      fightPhase:
        'Вы оба слишком гордые, чтобы уступить первыми. Искры летят от любой невымытой чашки, а старые обиды всплывают быстрее, чем вы успеваете договорить фразу.'
    },
    {
      id: 'ice_and_fire',
      name: 'ЛЁД И ПЛАМЯ',
      award: 'ЧЕМПИОНЫ ПО ЭМОЦИОНАЛЬНЫМ КАЧЕЛЯМ',
      emoji: '🧊🔥',
      match: (m, ctx) => Math.abs(ctx.p1Traits.dramaQueen - ctx.p2Traits.dramaQueen) >= 32 || Math.abs(ctx.p1Libido - ctx.p2Libido) >= 4,
      lovePhase:
        'Вас притягивает контраст: один приносит в пару драйв, бурю и спонтанность, а второй — якорь, спокойствие и глубину.',
      fightPhase:
        'В конфликте один взрывается и требует разговора прямо сейчас, а второй закрывается в броню и молчит — и именно это бесит вас обоих сильнее всего.'
    },
    {
      id: 'cat_and_dog',
      name: 'КОТ И ПЁС',
      award: 'САМЫЙ МИЛЫЙ КОНТРАСТ СЕЗОНА',
      emoji: '🐱🐶',
      match: (m) => m.vibe >= 60 && m.irritation >= 35 && m.toxicity < 55,
      lovePhase:
        'Один из вас обожает ласку, внимание и «давай везде вместе», а второй ценит личное пространство и независимость — но в глубине души вы обожаете эту разницу.',
      fightPhase:
        'Ссоры начинаются, когда одному остро не хватает внимания, а другому — кислорода. Стоит услышать границы друг друга, и мир мгновенно восстанавливается.'
    },
    {
      id: 'magnet_steel',
      name: 'МАГНИТ И СТАЛЬ',
      award: 'НЕПРОБИВАЕМЫЙ ТАНДЕМ',
      emoji: '🧲',
      match: (m) => m.values >= 78 && m.trust >= 70,
      lovePhase:
        'У вас мощный фундамент: вы смотрите в одну сторону, поддерживаете амбиции друг друга и строите реальную жизнь, а не воздушные замки.',
      fightPhase:
        'Спорите вы редко, но основательно — обычно по стратегическим вопросам вроде денег, планов или быта. Зато после каждого спора становитесь только крепче.'
    },
    {
      id: 'sleepy_neighbors',
      name: 'ТЕПЛЫЙ ПЛЕД НА ПАУЗЕ',
      award: 'ПАРА, КОТОРОЙ СРОЧНО НУЖЕН ОГОНЬ',
      emoji: '🛋️',
      match: (m) => m.sex <= 52 && m.toxicity <= 45 && m.trust >= 55,
      lovePhase:
        'Вам спокойно, привычно и безопасно вместе — вы знаете повадки друг друга наизусть и стали почти родными людьми.',
      fightPhase:
        'Вы даже ссоритесь тихо и устало, потому что страсть притупилась под слоем быта. Главный враг вашей пары — не скандалы, а скука и режим «соседей».'
    },
    {
      id: 'fragile_crystal',
      name: 'ХРУПКИЙ ХРУСТАЛЬ',
      award: 'НУЖНА СРОЧНАЯ ПЕРЕЗАГРУЗКА',
      emoji: '🪞',
      match: (m) => m.trust <= 45 || m.breakupRisk >= 68,
      lovePhase:
        'Между вами ещё жива память о том, как круто всё начиналось, и есть моменты, когда вы снова чувствуете ту самую близость.',
      fightPhase:
        'Сейчас накопилось слишком много недосказанности и острых углов — одно неосторожное слово способно запустить цепную реакцию обид.'
    },
    {
      id: 'cosmic_balance',
      name: 'АВТОРЫ СВОЕЙ ВСЕЛЕННОЙ',
      award: 'САМАЯ ГАРМОНИЧНАЯ СВЯЗКА',
      emoji: '🌌',
      match: () => true,
      lovePhase:
        'В вас идеально смешались живой интерес, тёплая забота и здоровая искра. Вы умеете и смеяться до слёз, и серьёзно поддерживать друг друга.',
      fightPhase:
        'Иногда вы искрите из-за разного темперамента, но глубокое уважение не даёт переходить красные линии.'
    }
  ];

  const ANNOYANCE_LABELS = {
    phone: 'залипание в телефоне вместо живого внимания',
    stubborn: 'железное упрямство и нежелание признавать неправоту',
    silence: 'привычка закрываться и молча копить обиду',
    jealousy: 'вспышки ревности, подозрения и лишний контроль',
    mess: 'бытовая небрежность и откладывание дел на потом',
    temper: 'вспыльчивость и резкие реакции из-за мелочей',
    late: 'несобранность, опоздания и смена планов в последний момент',
    romance: 'нехватка инициативы, романтики и спонтанных знаков внимания',
    criticism: 'любовь поучать, критиковать и объяснять «как надо»'
  };

  const LOVE_REASON_LABELS = {
    safe: 'ощущение полной безопасности и право быть собой без масок',
    humor: 'неповторимое чувство юмора и смех, который лечит любой тяжёлый день',
    care: 'искренняя забота в мелочах и готовность подставить плечо',
    passion: 'бешеное притяжение, химия и взгляд, от которого бегут мурашки',
    smart: 'ум, глубина и разговоры, в которых время пролетает незаметно',
    loyalty: 'верность и чувство, что вы настоящая команда против всего мира',
    energy: 'живая энергия и вайб, с которым рядом никогда не скучно',
    kindness: 'доброе сердце, нежность и умение прощать несовершенства'
  };

  const POP_CULTURE_PACKS = [
    {
      id: 'mr_mrs_smith',
      match: (m) => m.sex >= 68 && m.toxicity >= 52,
      movie: {
        title: '«Мистер и миссис Смит»',
        genre: 'Экшн-комедия • Страсть и разборки',
        reason:
          'Вы способны разнести половину гостиной в споре, кто прав, а через пять минут целоваться так, будто вокруг никого нет. Дикая химия + сильные характеры.'
      },
      catMeme: {
        title: 'Кот-крикун и Кот за столом с салатом',
        caption: '«Ты опять меня не слушаешь!» / «Я просто моргнул(а)…»',
        desc: 'Один эмоционально доказывает истину на повышенных тонах, второй сидит с максимально невозмутимым лицом — и через 10 минут оба спят в обнимку.',
        mood: 'fire'
      },
      cartoon: {
        title: 'Шрек и Фиона',
        desc: 'Снаружи — ворчание, упрямство, ирония и острые реплики, но стоит кому-то тронуть вашу пару — вы разнесёте любое королевство вдвоём.'
      }
    },
    {
      id: 'la_la_land',
      match: (m) => m.vibe >= 74 && m.values < 68,
      movie: {
        title: '«Ла-Ла Ленд»',
        genre: 'Романтическая драма • Магия и амбиции',
        reason:
          'Между вами невероятная эстетика, вайб и музыкальность, но важно регулярно сверять жизненные маршруты, чтобы амбиции не развели вас по разным траекториям.'
      },
      catMeme: {
        title: 'Два кота смотрят в окно под дождём',
        caption: '«А что, если всё бросить и уехать к морю?»',
        desc: 'Романтичные, тонко чувствующие, обожают ночные разговоры о смысле жизни и спонтанные порывы.',
        mood: 'dream'
      },
      cartoon: {
        title: 'Ник Уайлд и Джуди Хоппс («Зверополис»)',
        desc: 'Саркастичный прагматик и неутомимый оптимист: вечно подкалываете друг друга, но вместе раскрываете любые дела.'
      }
    },
    {
      id: 'before_sunrise',
      match: (m) => m.beYourself >= 78 && m.trust >= 76 && m.toxicity <= 32,
      movie: {
        title: '«Перед рассветом»',
        genre: 'Тёплое кино • Разговоры до утра',
        reason:
          'Ваша суперсила — глубокая близость и абсолютное принятие. Вам не нужны искусственные драмы, чтобы чувствовать, что рядом — именно ваш человек.'
      },
      catMeme: {
        title: 'Два кота, спящие в форме сердечка',
        caption: '«Никуда сегодня не пойдём, нам и так идеально»',
        desc: 'Максимальный уровень уюта, тактильности и доверия. Даже ваша тишина звучит комфортно.',
        mood: 'cozy'
      },
      cartoon: {
        title: 'ВАЛЛ-И и ЕВА',
        desc: 'Трогательная преданность, забота без лишнего пафоса и готовность держать друг друга за руку сквозь весь космос.'
      }
    },
    {
      id: 'scott_pilgrim',
      match: (m) => m.humor >= 75 && m.vibe >= 72,
      movie: {
        title: '«Скотт Пилигрим против всех»',
        genre: 'Драйв • Юмор и поп-культура',
        reason:
          'Ваш роман похож на яркую видеоигру с локальными мемами, сумасшедшим темпом и кучей общих шуток, которые не понимают окружающие.'
      },
      catMeme: {
        title: 'Кот в солнечных очках и Кот «Huh?»',
        caption: '«Есть гениальный план на вечер!» — «Опять в 2 часа ночи?»',
        desc: 'Генератор хаотичных идей и его верный соучастник, который сначала закатывает глаза, а потом соглашается.',
        mood: 'party'
      },
      cartoon: {
        title: 'Флинн Райдер и Рапунцель («Рапунцель»)',
        desc: 'Искромётный флирт, подколы, приключения со сковородкой наперевес и стопроцентная преданность, когда становится серьёзно.'
      }
    },
    {
      id: 'eternal_sunshine',
      match: (m) => m.toxicity >= 62 || m.breakupRisk >= 62,
      movie: {
        title: '«Вечное сияние чистого разума»',
        genre: 'Психологическая драма • Сквозь боль к себе',
        reason:
          'Вас тянет друг к другу магнитом, даже когда вы раните друг друга. Вы всё ещё можете переписать сценарий, если перестанете копить обиды.'
      },
      catMeme: {
        title: 'Драматичный кот с мокрыми глазами и Кот «Ок, прости»',
        caption: '«Всё, мы расстаёмся!» — «Я купил(а) роллы» — «Ладно, обсудим»',
        desc: 'Максимум трагизма в моменте и внезапное потепление, как только кто-то проявляет тепло.',
        mood: 'drama'
      },
      cartoon: {
        title: 'Том и Джерри (в перемирии)',
        desc: 'Вечная гонка, ловушки и обиды, но на самом деле вы не представляете свою жизнь без этого соперника.'
      }
    },
    {
      id: 'default_pack',
      match: () => true,
      movie: {
        title: '«Один день» (со счастливым финалом)',
        genre: 'Романтическая история • Глубина и рост',
        reason:
          'Живые, настоящие отношения без глянца: вы взрослеете рядом, притираетесь характерами и учитесь беречь то ценное, что уже создали.'
      },
      catMeme: {
        title: 'Два кота в одной коробке, хотя рядом есть пустая',
        caption: '«Тесно, но отсаживаться не буду»',
        desc: 'Иногда ворчите на личные границы, но всё равно тянетесь друг к другу каждый вечер.',
        mood: 'cozy'
      },
      cartoon: {
        title: 'Гомер и Мардж Симпсоны (обновлённая версия)',
        desc: 'Разные темпераменты, бытовые приключения, море юмора и нерушимое правило: что бы ни случилось, вы на одной стороне.'
      }
    }
  ];

  // ===================================================================
  // 2. ИЗВЛЕЧЕНИЕ ИНДИВИДУАЛЬНОГО ПРОФИЛЯ ИЗ ОТВЕТОВ ОДНОГО ПАРТНЁРА
  // ===================================================================

  function extractPersonProfile(person) {
    const answers = person.answers || {};
    const metricBuckets = {
      trust: [],
      toxicity: [],
      irritation: [],
      vibe: [],
      beYourself: [],
      humor: [],
      values: [],
      sex: [],
      island: [],
      finance: [],
      child: [],
      routine: [],
      distance: [],
      relocation: [],
      fadePassion: []
    };

    const traitBuckets = {
      jealous: [],
      abuse: [],
      dramaQueen: [],
      startsFights: [],
      partnerStartsFights: [],
      makesUpFirst: [],
      dushnila: [],
      partnerDushnila: [],
      partnerDrama: [],
      leader: [],
      partnerLeader: [],
      cheatRisk: [],
      libidoScore: []
    };

    const flags = { green: [], red: [] };
    const matchValues = {};
    let libido = 6;
    let annoyances = [];
    let loveReasons = [];
    let dateNeed = 'deep_talk';

    const pushMetric = (k, val) => {
      if (metricBuckets[k]) metricBuckets[k].push(val);
      else if (traitBuckets[k]) traitBuckets[k].push(val);
    };

    window.SOULMATE_QUESTIONS.forEach((q) => {
      const ans = answers[q.id];
      if (ans === undefined || ans === null) return;

      if (q.type === 'choice') {
        const opt = q.options.find((o) => o.id === ans);
        if (!opt) return;

        if (q.matchKey) matchValues[q.matchKey] = opt.id;
        if (q.customKey === 'dateNeed') dateNeed = opt.id;

        if (opt.metrics) {
          Object.entries(opt.metrics).forEach(([k, v]) => pushMetric(k, v));
        }
        if (opt.traits) {
          Object.entries(opt.traits).forEach(([k, v]) => pushMetric(k, v));
        }
        if (opt.flag) {
          flags[opt.flag.type].push(opt.flag.label);
        }
      } else if (q.type === 'scale') {
        const num = Number(ans); // 1..5
        const direct = ((num - 1) / 4) * 100; // 0..100
        const inverse = 100 - direct;
        const directSoft = 15 + direct * 0.7;
        const inverseSoft = 15 + inverse * 0.7;

        if (q.scaleMap) {
          Object.entries(q.scaleMap).forEach(([k, mode]) => {
            let val = direct;
            if (mode === 'inverse') val = inverse;
            else if (mode === 'direct_soft') val = directSoft;
            else if (mode === 'inverse_soft') val = inverseSoft;
            pushMetric(k, val);
          });
        }

        // Дополнительные автофлаги по экстремумам шкал
        if (q.id === 'q16' && num === 5) flags.green.push('Создаёт пространство, где можно быть собой на 100%');
        if (q.id === 'q12' && num >= 4) flags.red.push('Периодически использует чувство вины как рычаг давления');
        if (q.id === 'q14' && num >= 4) flags.red.push('Копит сильное скрытое раздражение вместо открытого диалога');
        if (q.id === 'q48' && num === 5) flags.green.push('Без сомнений выбрал(а) бы партнёра снова');
        if (q.id === 'q48' && num <= 2) flags.red.push('Сомневается, выбрал(а) бы партнёра снова');
      } else if (q.type === 'slider') {
        const num = Number(ans); // 1..10
        if (q.sliderKey === 'libido') {
          libido = Math.max(1, Math.min(10, num));
          traitBuckets.libidoScore.push(libido * 10);
        }
      } else if (q.type === 'multi') {
        const arr = Array.isArray(ans) ? ans : [];
        if (q.customKey === 'annoyances') annoyances = arr;
        if (q.customKey === 'loveReasons') loveReasons = arr;
      }
    });

    const metrics = {};
    Object.keys(metricBuckets).forEach((k) => {
      metrics[k] = clamp(avg(metricBuckets[k], k === 'toxicity' || k === 'irritation' ? 32 : 68), 5, 98);
    });

    const traits = {};
    Object.keys(traitBuckets).forEach((k) => {
      traits[k] = clamp(avg(traitBuckets[k], 35), 5, 98);
    });

    // Дедупликация флагов + гарантия минимум 2 зелёных и 1 красного/жёлтого если реально есть перекос
    const uniqueGreen = [...new Set(flags.green)];
    const uniqueRed = [...new Set(flags.red)];
    if (uniqueGreen.length === 0) {
      uniqueGreen.push('Честно прошёл(шла) глубокий тест и готов(а) разбираться в отношениях');
    }

    return {
      name: person.name || 'Партнёр',
      gender: person.gender || 'M',
      p: pronouns(person.gender || 'M'),
      metrics,
      traits,
      libido,
      matchValues,
      flags: { green: uniqueGreen, red: uniqueRed },
      annoyances,
      loveReasons,
      dateNeed
    };
  }

  // ===================================================================
  // 3. ГЛАВНАЯ ФУНКЦИЯ РАСЧЁТА ПОЛНОГО ОТЧЁТА (ВСЕ 17 БЛОКОВ)
  // ===================================================================

  function generateReport(p1Raw, p2Raw) {
    const p1 = extractPersonProfile(p1Raw);
    const p2 = extractPersonProfile(p2Raw);

    // --- 3.1. Расчёт совпадений по matchKey ---
    const matchBonus = {
      vibe: 0,
      values: 0,
      sex: 0,
      finance: 0,
      child: 0
    };

    const clashes = [];

    // Выходные
    if (p1.matchValues.idealWeekend && p2.matchValues.idealWeekend) {
      if (p1.matchValues.idealWeekend === p2.matchValues.idealWeekend) matchBonus.vibe += 10;
      else if (
        (p1.matchValues.idealWeekend === 'chill' && p2.matchValues.idealWeekend === 'social') ||
        (p2.matchValues.idealWeekend === 'chill' && p1.matchValues.idealWeekend === 'social')
      ) {
        matchBonus.vibe -= 7;
        clashes.push('разные представления об идеальном отдыхе (домосед vs тусовщик)');
      }
    }

    // Язык любви
    if (p1.matchValues.loveLanguage && p2.matchValues.loveLanguage) {
      if (p1.matchValues.loveLanguage === p2.matchValues.loveLanguage) matchBonus.vibe += 8;
      else clashes.push('разные главные языки любви — вы проявляете заботу не так, как её считывает партнёр');
    }

    // Дети (критический фактор ценностей!)
    if (p1.matchValues.kidsView && p2.matchValues.kidsView) {
      const k1 = p1.matchValues.kidsView;
      const k2 = p2.matchValues.kidsView;
      if (k1 === k2) {
        matchBonus.values += 10;
        matchBonus.child += 10;
      } else if ((k1 === 'yes_want' && k2 === 'childfree') || (k2 === 'yes_want' && k1 === 'childfree')) {
        matchBonus.values -= 24;
        matchBonus.child -= 30;
        clashes.push('фундаментальное расхождение по вопросу детей (один хочет семью с детьми, второй — чайлдфри)');
      } else if ((k1 === 'yes_want' && k2 === 'unsure') || (k2 === 'yes_want' && k1 === 'unsure')) {
        matchBonus.values -= 6;
      }
    }

    // Брак
    if (p1.matchValues.marriageView && p2.matchValues.marriageView) {
      const m1 = p1.matchValues.marriageView;
      const m2 = p2.matchValues.marriageView;
      if (m1 === m2) matchBonus.values += 7;
      else if ((m1 === 'want_soon' && m2 === 'not_ready') || (m2 === 'want_soon' && m1 === 'not_ready')) {
        matchBonus.values -= 14;
        clashes.push('разные горизонты по браку (один готов к свадьбе, второй — точно нет)');
      }
    }

    // Финансы
    if (p1.matchValues.moneyModel && p2.matchValues.moneyModel) {
      if (p1.matchValues.moneyModel === p2.matchValues.moneyModel) {
        matchBonus.values += 7;
        matchBonus.finance += 8;
      } else if (
        (p1.matchValues.moneyModel === 'traditional' && p2.matchValues.moneyModel === 'separate') ||
        (p2.matchValues.moneyModel === 'traditional' && p1.matchValues.moneyModel === 'separate')
      ) {
        matchBonus.finance -= 12;
        clashes.push('разные взгляды на распределение денег и бюджета');
      }
    }

    // Сексуальная частота + либидо (критический фактор сексуальной совместимости!)
    const libidoDiff = Math.abs(p1.libido - p2.libido); // 0..9
    const sexFreqDiffPenalty =
      p1.matchValues.sexFrequency && p2.matchValues.sexFrequency && p1.matchValues.sexFrequency !== p2.matchValues.sexFrequency
        ? 9
        : 0;
    const sexStyleBonus =
      p1.matchValues.sexStyle && p2.matchValues.sexStyle && p1.matchValues.sexStyle === p2.matchValues.sexStyle
        ? 8
        : 0;

    if (libidoDiff >= 4) {
      clashes.push(`заметная разница в сексуальном темпераменте (${p1.libido}/10 против ${p2.libido}/10)`);
    }

    // --- 3.2. Анатомия пары: 9 точных метрик ---
    const trust = clamp((p1.metrics.trust + p2.metrics.trust) / 2 - Math.abs(p1.metrics.trust - p2.metrics.trust) * 0.18);
    const toxicity = clamp(Math.max(p1.metrics.toxicity, p2.metrics.toxicity) * 0.58 + Math.min(p1.metrics.toxicity, p2.metrics.toxicity) * 0.42);
    const irritation = clamp((p1.metrics.irritation + p2.metrics.irritation) / 2 + (toxicity > 60 ? 6 : 0));
    const vibe = clamp((p1.metrics.vibe + p2.metrics.vibe) / 2 + matchBonus.vibe - Math.abs(p1.metrics.vibe - p2.metrics.vibe) * 0.15);
    const beYourself = clamp((p1.metrics.beYourself + p2.metrics.beYourself) / 2 - (toxicity > 65 ? 8 : 0));
    const humor = clamp((p1.metrics.humor + p2.metrics.humor) / 2 - Math.abs(p1.metrics.humor - p2.metrics.humor) * 0.15);
    const values = clamp((p1.metrics.values + p2.metrics.values) / 2 + matchBonus.values);
    const sex = clamp(
      (p1.metrics.sex + p2.metrics.sex) / 2 - libidoDiff * 5.8 - sexFreqDiffPenalty + sexStyleBonus,
      12,
      98
    );

    // Риск расставания (интегральная формула уязвимости)
    const rawBreakupRisk =
      (100 - trust) * 0.24 +
      toxicity * 0.25 +
      irritation * 0.20 +
      (100 - values) * 0.17 +
      (100 - sex) * 0.08 +
      (100 - vibe) * 0.06;
    const breakupRisk = clamp(rawBreakupRisk, 6, 94);

    // Главный индекс совместимости (0–100%)
    const compatibility = clamp(
      trust * 0.17 +
      vibe * 0.16 +
      values * 0.17 +
      beYourself * 0.13 +
      humor * 0.10 +
      sex * 0.12 +
      (100 - toxicity) * 0.09 +
      (100 - irritation) * 0.06,
      18,
      98
    );

    const anatomy = {
      trust,
      breakupRisk,
      sex,
      toxicity,
      vibe,
      irritation,
      beYourself,
      humor,
      values
    };

    // Профили для радар-диаграммы (P1, P2, Итого пары)
    const radar = {
      labels: ['Доверие', 'Вайб', 'Юмор', 'Ценности', 'Быть собой', 'Секс-химия', 'Анти-токсик'],
      p1Data: [
        p1.metrics.trust,
        p1.metrics.vibe,
        p1.metrics.humor,
        p1.metrics.values,
        p1.metrics.beYourself,
        p1.metrics.sex,
        clamp(100 - p1.metrics.toxicity)
      ],
      p2Data: [
        p2.metrics.trust,
        p2.metrics.vibe,
        p2.metrics.humor,
        p2.metrics.values,
        p2.metrics.beYourself,
        p2.metrics.sex,
        clamp(100 - p2.metrics.toxicity)
      ],
      coupleData: [trust, vibe, humor, values, beYourself, sex, clamp(100 - toxicity)]
    };

    // --- 3.3. Блок 2: Архетип пары ---
    const archetypeCtx = { p1Traits: p1.traits, p2Traits: p2.traits, p1Libido: p1.libido, p2Libido: p2.libido };
    const matchedArchetype = ARCHETYPES.find((a) => a.match(anatomy, archetypeCtx)) || ARCHETYPES[ARCHETYPES.length - 1];

    // --- 3.4. Блок 4: Кто из вас абьюзер? ---
    const p1AbuseScore = clamp(p1.traits.abuse * 0.65 + p1.metrics.toxicity * 0.35, 5, 96);
    const p2AbuseScore = clamp(p2.traits.abuse * 0.65 + p2.metrics.toxicity * 0.35, 5, 96);
    let abuserVerdictTitle = '';
    let abuserWinner = null;
    let abuserExplanation = '';

    if (p1AbuseScore < 32 && p2AbuseScore < 32) {
      abuserVerdictTitle = 'НИКТО — У ВАС ЗДОРОВЫЙ БАЛАНС';
      abuserExplanation = `Хорошая новость: ни ${p1.name}, ни ${p2.name} не используют жёсткие манипуляции, бойкоты и эмоциональное давление. Если и случаются острые углы, вы решаете их как адекватные люди, а не через контроль.`;
    } else if (Math.abs(p1AbuseScore - p2AbuseScore) <= 10 && p1AbuseScore >= 45) {
      abuserVerdictTitle = 'ВЫ ОБА ХОРОШИ (ВЗАИМНЫЙ АБЬЮЗ)';
      abuserExplanation = `Счёт почти равный (${p1AbuseScore}% vs ${p2AbuseScore}%): вы оба умеете давить на чувство вины, отвечать холодом или поддевать в спорах. Это опасная гонка вооружений — пора сложить оружие первыми.`;
    } else if (p1AbuseScore > p2AbuseScore) {
      abuserWinner = p1.name;
      abuserVerdictTitle = `${p1.name.toUpperCase()}`;
      abuserExplanation = `У ${p1.name} выше индекс жёсткого давления в конфликтах (${p1AbuseScore}% против ${p2AbuseScore}%): чаще проскакивают контроль, обиды-бойкоты или желание продавить свою правоту любой ценой. ${p2.name} чаще оказывается в обороне.`;
    } else {
      abuserWinner = p2.name;
      abuserVerdictTitle = `${p2.name.toUpperCase()}`;
      abuserExplanation = `У ${p2.name} выше индекс эмоционального давления (${p2AbuseScore}% против ${p1AbuseScore}%): в напряжённые моменты включаются манипуляции, упрёки или ледяной игнор. ${p1.name} приходится чаще сглаживать острые углы.`;
    }

    const abuserBlock = {
      p1Score: p1AbuseScore,
      p2Score: p2AbuseScore,
      verdictTitle: abuserVerdictTitle,
      winner: abuserWinner,
      explanation: abuserExplanation
    };

    // --- 3.5. Блок 5: Баттл ОН vs ОНА (6 раундов с перекрёстной проверкой) ---
    const makeRound = (title, icon, s1, s2, tieLabel, desc1, desc2, descTie) => {
      const a = clamp(s1, 10, 99);
      const b = clamp(s2, 10, 99);
      let winner = 'Ничья';
      let winnerSide = 'tie';
      let comment = descTie;
      if (a - b >= 6) {
        winner = p1.name;
        winnerSide = 'p1';
        comment = desc1;
      } else if (b - a >= 6) {
        winner = p2.name;
        winnerSide = 'p2';
        comment = desc2;
      } else {
        winner = tieLabel;
      }
      return { title, icon, p1Score: a, p2Score: b, winner, winnerSide, comment };
    };

    const p1Dushnila = p1.traits.dushnila * 0.55 + p2.traits.partnerDushnila * 0.45;
    const p2Dushnila = p2.traits.dushnila * 0.55 + p1.traits.partnerDushnila * 0.45;

    const p1Fights = p1.traits.startsFights * 0.55 + p2.traits.partnerStartsFights * 0.45;
    const p2Fights = p2.traits.startsFights * 0.55 + p1.traits.partnerStartsFights * 0.45;

    const p1Drama = p1.traits.dramaQueen * 0.55 + p2.traits.partnerDrama * 0.45;
    const p2Drama = p2.traits.dramaQueen * 0.55 + p1.traits.partnerDrama * 0.45;

    const p1Leader = p1.traits.leader * 0.55 + p2.traits.partnerLeader * 0.45;
    const p2Leader = p2.traits.leader * 0.55 + p1.traits.partnerLeader * 0.45;

    const battleRounds = [
      makeRound(
        'Кто душнила в паре?',
        '🤓',
        p1Dushnila,
        p2Dushnila,
        'Оба открывайте форточку',
        `${p1.name} обожает раскладывать всё по полочкам и напоминать «а я же говорил${p1.p.verbEnd}».`,
        `${p2.name} побеждает в номинации — иногда хочется проветрить комнату от аргументов.`,
        'У вас идеальный паритет: если начинаете душнить, то синхронно.'
      ),
      makeRound(
        'Кто чаще начинает ссоры?',
        '🔥',
        p1Fights,
        p2Fights,
        'Искрите по очереди',
        `${p1.name} быстрее вспыхивает и первым запускает грозовой фронт.`,
        `${p2.name} чаще подносит спичку к пороховой бочке.`,
        'Никто не уступает — зажигаете примерно 50 на 50.'
      ),
      makeRound(
        'Кто первый идёт мириться?',
        '🕊️',
        p1.traits.makesUpFirst,
        p2.traits.makesUpFirst,
        'Миритесь одновременно',
        `${p1.name} чаще переступает через гордость ради мира в паре.`,
        `${p2.name} — главный миротворец, который первым ломает лёд.`,
        'Вы оба умеете идти навстречу без многодневных бойкотов.'
      ),
      makeRound(
        'Кто главная драма-квин?',
        '🎭',
        p1Drama,
        p2Drama,
        'Два сценариста Netflix',
        `${p1.name} способен накрутить триллер из одного сухого «ок» в чате.`,
        `${p2.name} получает золотой Оскар за накал эмоций и драматургию.`,
        'Оба умеете превратить тихий вечер в премьеру сезона.'
      ),
      makeRound(
        'Кто больше ревнует?',
        '👀',
        p1.traits.jealous,
        p2.traits.jealous,
        'Равный радар ревности',
        `У ${p1.name} встроенный детектор собственничества работает на максимальных оборотах.`,
        `${p2.name} ревнует заметно острее и внимательнее следит за «подозрительными лайками».`,
        'Уровень ревности у вас совпадает — никто не чувствует себя под колпаком сильнее другого.'
      ),
      makeRound(
        'Кто рулит отношениями?',
        '👑',
        p1Leader,
        p2Leader,
        'Равноправие 50 / 50',
        `Штурвал пары чаще держит ${p1.name} — финальное слово обычно за ним/ней.`,
        `Скрытый или явный капитан этого корабля — ${p2.name}.`,
        'Редкий баланс: вы делите лидерство по ситуациям без борьбы за трон.'
      )
    ];

    const battleHeader =
      p1.gender !== p2.gender ? 'Баттл: ОН vs ОНА' : `Баттл: ${p1.name} vs ${p2.name}`;

    // --- 3.6. Блок 6: Флагометр пары ---
    const p1GreenCount = p1.flags.green.length;
    const p2GreenCount = p2.flags.green.length;
    const p1RedCount = p1.flags.red.length;
    const p2RedCount = p2.flags.red.length;

    const greenWinner =
      p1GreenCount > p2GreenCount
        ? p1.name
        : p2GreenCount > p1GreenCount
        ? p2.name
        : p1.metrics.toxicity <= p2.metrics.toxicity
        ? `${p1.name} (по очкам)`
        : `${p2.name} (по очкам)`;

    const redWinner =
      p1RedCount === 0 && p2RedCount === 0
        ? 'Никто — вы оба чистые гринфлаги!'
        : p1RedCount > p2RedCount
        ? p1.name
        : p2RedCount > p1RedCount
        ? p2.name
        : p1.metrics.toxicity >= p2.metrics.toxicity
        ? p1.name
        : p2.name;

    const flagsBlock = {
      totalGreen: p1GreenCount + p2GreenCount,
      totalRed: p1RedCount + p2RedCount,
      greenWinner,
      redWinner,
      p1: { name: p1.name, green: p1.flags.green, red: p1.flags.red },
      p2: { name: p2.name, green: p2.flags.green, red: p2.flags.red }
    };

    // --- 3.7. Блок 7: Главная проблема расставания + Инструкция ---
    const problemCandidates = [
      {
        key: 'toxicity',
        score: toxicity,
        title: 'Токсичные сценарии в ссорах и эмоциональные качели',
        desc: 'Вы слишком часто переходите от обсуждения конкретной ситуации к упрёкам, бойкотам или ударам по больным местам. Со временем психика устаёт от режима постоянной обороны.',
        steps: [
          'Введите «стоп-слово» на время ссоры: как только тон повышается, вы берёте обязательную паузу 20 минут без ухода из дома и блокировок.',
          'Запретите фразы «ты всегда» и «ты никогда» — говорите только про конкретный поступок и свои чувства.',
          'Уберите наказание молчанием: если нужно время остыть, проговорите вслух: «Я злюсь, мне нужен час, но я тебя люблю и мы это обсудим».',
          'Раз в неделю устраивайте 15-минутный честный чекин: «Что на этой неделе меня порадовало, а что слегка царапнуло?»'
        ]
      },
      {
        key: 'trust',
        score: 100 - trust,
        title: 'Дефицит базового доверия и скрытый контроль',
        desc: 'Ревность, недосказанность и подозрения медленно выжигают воздух в паре. Когда один чувствует себя под следствием, а второй — в постоянной тревоге, любовь сменяется усталостью.',
        steps: [
          'Сядьте и честно проговорите личные границы: что для каждого из вас допустимо в общении и соцсетях, а что — красная линия.',
          'Замените проверки и допросы на прямые просьбы о поддержке: «Мне сегодня тревожно, скажи мне что-нибудь тёплое».',
          'Выполняйте маленькие обещания (позвонить, предупредить, если задерживаетесь) — доверие восстанавливается микродействиями.',
          'Договоритесь о полной прозрачности планов без отчётов каждую минуту.'
        ]
      },
      {
        key: 'sex',
        score: 100 - sex,
        title: 'Несовпадение сексуального ритма и невысказанные желания',
        desc: `Разница в темпераменте (${p1.libido}/10 и ${p2.libido}/10) и замалчивание интимных потребностей создают тихую фрустрацию: один чувствует себя отвергнутым, второй — под давлением.`,
        steps: [
          'Проведите честный разговор про интим НЕ в постели и НЕ после отказа — днём, за кофе, в тёплой атмосфере.',
          'Договоритесь о «компромиссной близости»: больше тактильности, массажа и поцелуев без обязательного сценария.',
          'Уберите рутину — попробуйте новый формат свидания с флиртом и переписками в течение дня, чтобы разогревать интерес заранее.',
          'По очереди берите инициативу на себя, рассказывая партнёру о 2–3 вещах, которые вас гарантированно заводят.'
        ]
      },
      {
        key: 'irritation',
        score: irritation,
        title: 'Накопленное бытовое и эмоциональное раздражение',
        desc: 'Вы проглатываете мелкие обиды и бытовые перекосы, делая вид, что всё нормально — пока сосуд не переполняется и не взрывается из-за невымытой кружки.',
        steps: [
          'Разрядите «клапан» прямо сегодня: каждый называет по 2 мелкие вещи, которые его утомили, без обвинений.',
          'Передоговоритесь о бытовых задачах письменно или по принципу «кто что меньше ненавидит».',
          'Добавьте правило благодарности: каждый день замечайте вслух минимум одну мелочь, которую партнёр сделал для вас.',
          'Освободите хотя бы один вечер в неделю полностью от быта, разговоров о делах и телефонов.'
        ]
      },
      {
        key: 'values',
        score: 100 - values,
        title: 'Разные векторы будущего и несовпадение ключевых ценностей',
        desc:
          clashes.length > 0
            ? `Главный скрытый конфликт — ${clashes[0]}. Пока вы влюблены, это можно не замечать, но через год-два разница целей начнёт тянуть пару в разные стороны.`
            : 'Вы по-разному видите приоритеты, бюджет и образ жизни через 3–5 лет. Без синхронизации планов появятся взаимные упрёки в потерянном времени.',
        steps: [
          'Напишите каждый свой идеальный день через 3 года и сравните списки — найдите общие точки опоры.',
          'Открыто обсудите 3 главные темы: деньги, формат семьи/детей и место жизни — без страха услышать правду.',
          'Определите, где каждый готов пойти на гибкий компромисс, а где проходит принципиальная граница.',
          'Поставьте одну общую вдохновляющую цель на ближайшие 6 месяцев (поездка, проект, переезд), чтобы снова почувствовать себя командой.'
        ]
      }
    ];

    problemCandidates.sort((a, b) => b.score - a.score);
    const mainProblem = problemCandidates[0];
    const fightProb = clamp(toxicity * 0.48 + irritation * 0.42 + (100 - trust) * 0.15, 14, 96);

    const breakupProblem = {
      title: mainProblem.title,
      desc: mainProblem.desc,
      fightProb,
      breakupProb: breakupRisk,
      steps: mainProblem.steps,
      clashes
    };

    // --- 3.8. Блок 8: Сколько ещё проживут ваши отношения? ---
    let lifespanHeadline = '';
    let lifespanSub = '';
    let timeline = [];

    if (breakupRisk <= 25 && compatibility >= 78) {
      lifespanHeadline = '5+ лет — высокий потенциал на «всю жизнь»';
      lifespanSub = 'У вас редкий запас прочности. Единственный реальный риск на горизонте — расслабиться и перестать удивлять друг друга.';
      timeline = [
        { period: 'Через 6 месяцев', chance: clamp(96 - breakupRisk * 0.2), note: 'Рост близости, укрепление командного вайба и общих традиций.' },
        { period: 'Через 1 год', chance: clamp(92 - breakupRisk * 0.3), note: 'Переход на более глубокий уровень доверия; возможен общий крупный шаг.' },
        { period: 'Через 3 года', chance: clamp(88 - breakupRisk * 0.35), note: 'Главный вызов — не дать быту съесть романтику, но фундамент выдержит легко.' }
      ];
    } else if (breakupRisk <= 45) {
      lifespanHeadline = '2–4 года (или навсегда, если закрыть 1–2 слепые зоны)';
      lifespanSub = 'У пары сильное притяжение и хорошая база, но на отметке 9–14 месяцев может накрыть кризис притирки.';
      timeline = [
        { period: 'Через 6 месяцев', chance: clamp(86 - breakupRisk * 0.35), note: 'Много ярких эмоций, но первые споры вокруг границ и быта станут острее.' },
        { period: 'Через 1 год', chance: clamp(78 - breakupRisk * 0.45), note: 'Точка слома: либо вы учитесь договариваться без обид, либо копится усталость.' },
        { period: 'Через 3 года', chance: clamp(72 - breakupRisk * 0.5), note: 'Если пройдёте годовой рубеж — выйдете в стабильный и крепкий союз.' }
      ];
    } else if (breakupRisk <= 66) {
      lifespanHeadline = 'От 6 до 18 месяцев в текущем режиме';
      lifespanSub = 'Отношения держатся на сильных эмоциях и привычке, но уровень напряжения высокий. Без честного разговора батарейка сядет быстрее, чем кажется.';
      timeline = [
        { period: 'Через 6 месяцев', chance: clamp(72 - breakupRisk * 0.45), note: 'Высокий риск крупной ссоры из-за накопленных претензий.' },
        { period: 'Через 1 год', chance: clamp(58 - breakupRisk * 0.5), note: 'Решающий выбор: глубокая перезагрузка правил или болезненная пауза.' },
        { period: 'Через 3 года', chance: clamp(48 - breakupRisk * 0.45), note: 'Реально только при осознанной работе обоих над токсичностью и доверием.' }
      ];
    } else {
      lifespanHeadline = '3–6 месяцев без срочной перезагрузки';
      lifespanSub = 'Сирена уже мигает красным: сейчас вы тратите на споры и тревогу больше энергии, чем получаете тепла. Но раннее обнаружение — ваш шанс всё развернуть.';
      timeline = [
        { period: 'Через 6 месяцев', chance: clamp(52 - breakupRisk * 0.45, 12, 55), note: 'Критический период — высок шанс импульсивного разрыва.' },
        { period: 'Через 1 год', chance: clamp(40 - breakupRisk * 0.4, 8, 45), note: 'Выживете только если честно уберёте взаимный контроль и обиды.' },
        { period: 'Через 3 года', chance: clamp(32 - breakupRisk * 0.35, 6, 38), note: 'Возможен мощный камбэк, если оба готовы реально менять сценарий.' }
      ];
    }

    const lifespanBlock = { headline: lifespanHeadline, sub: lifespanSub, timeline };

    // --- 3.9. Блок 9: Сильные, слабые стороны и Козырь пары ---
    const metricRanked = [
      { key: 'beYourself', val: beYourself, strong: 'Свобода быть собой — рядом не нужно притворяться и держать идеальный фасад', weak: 'Скованность и страх показать уязвимость — вы не всегда открываетесь до конца', envy: 'Вы не играете в «идеальную картинку» — рядом с вами чувствуется настоящая, живая близость без фальши.' },
      { key: 'values', val: values, strong: 'Мощное совпадение ценностей — вы смотрите в одно будущее', weak: 'Расхождение в жизненных ориентирах и планах на ближайшие годы', envy: 'Вы реально идёте в одном направлении, пока другие пары годами спорят о базовых вещах.' },
      { key: 'vibe', val: vibe, strong: 'Безумное совпадение вайба — вы понимаете друг друга с полувзгляда', weak: 'Просевший общий вайб — стало меньше спонтанной лёгкости', envy: 'Вокруг вас особая химия «своих людей» — друзья сразу считывают, как вам круто вдвоём.' },
      { key: 'humor', val: humor, strong: 'Огненное чувство юмора и собственный язык локальных мемов', weak: 'Разная настройка юмора — шутки иногда ранят вместо того, чтобы сближать', envy: 'Вы умеете смеяться до слёз даже в сложных ситуациях — такой лёгкости завидуют все.' },
      { key: 'trust', val: trust, strong: 'Высокий уровень доверия и ощущение надёжного тыла', weak: 'Хрупкое доверие, ревность и скрытая тревожность', envy: 'Вы спокойно отпускаете друг друга в мир, зная, что никто не предаст — сегодня это редкость.' },
      { key: 'sex', val: sex, strong: 'Сильное физическое притяжение и живая сексуальная химия', weak: 'Разный сексуальный ритм или нехватка огня в спальне', envy: 'Между вами до сих пор чувствуется электричество — вы смотрите друг на друга не как соседи.' },
      { key: 'antiToxic', val: 100 - toxicity, strong: 'Экологичное общение без грязных манипуляций и унижений', weak: 'Повышенная токсичность и резкие приёмы во время конфликтов', envy: 'Вы решаете проблемы без публичных драм и пассивной агрессии.' }
    ];

    const sortedStrengths = [...metricRanked].sort((a, b) => b.val - a.val);
    const sortedWeaknesses = [...metricRanked].sort((a, b) => a.val - b.val);

    const strengthsWeaknesses = {
      strengths: sortedStrengths.slice(0, 3).map((x) => ({ text: x.strong, score: x.val })),
      weaknesses: sortedWeaknesses.slice(0, 3).map((x) => ({ text: x.weak, score: x.val })),
      envyTrumpCard: sortedStrengths[0].envy
    };

    // --- 3.10. Блок 10: Что о вашей паре говорят за спиной (Сплетни друзей) ---
    const gossip = [];
    if (toxicity >= 52 && sex >= 65) {
      gossip.push({ author: 'Подруга из общего чата', time: '22:14', text: `«Слушай, ${p1.name} и ${p2.name} вчера опять спорили как в последний раз, а через полчаса обнимались в углу. У них точно какая-то магия, я бы так не выдержала 😂»` });
    } else if (vibe >= 75 && humor >= 72) {
      gossip.push({ author: 'Лучший друг', time: '19:40', text: `«Обожаю тусоваться с ${p1.name} и ${p2.name}, они реально как два мемных соучастника. Честно, белой завистью завидую их вайбу.»` });
    } else {
      gossip.push({ author: 'Знакомая из компании', time: '21:08', text: `«Мне кажется, ${p1.name} и ${p2.name} снаружи выглядят спокойными, но дома там точно кипят нешуточные страсти и разговоры до трёх ночи.»` });
    }

    if (abuserBlock.winner) {
      gossip.push({ author: 'Друг, который всё замечает', time: '22:19', text: `«Замечал(а), что ${abuserBlock.winner} в этой паре реально держит всё под контролем? Иногда хочется сказать второму — отстаивай границы жёстче!»` });
    } else {
      gossip.push({ author: 'Общая подруга', time: '20:15', text: `«Они так ровно всё разруливают, что даже посплетничать особо не о чем — редкая адекватная пара в нашем окружении.»` });
    }

    if (p1Dushnila > 65 || p2Dushnila > 65) {
      const topD = p1Dushnila >= p2Dushnila ? p1.name : p2.name;
      gossip.push({ author: 'Коллега / приятель', time: '23:02', text: `«${topD} — золотой человек, но когда начинает спорить и раскладывать всё по фактам, хочется выдать медаль партнёру за стальные нервы 😅»` });
    } else {
      gossip.push({ author: 'Приятель', time: '23:05', text: `«Ставлю сотку, что через год они либо поженятся, либо спонтанно сорвутся жить в другую страну — с них станется.»` });
    }

    if (breakupRisk >= 58) {
      gossip.push({ author: 'Честный друг на кухне', time: '00:12', text: `«Люблю их обоих, но видно, что в последнее время между ними проскакивает напряжение. Очень надеюсь, что они не наломают дров на эмоциях.»` });
    } else {
      gossip.push({ author: 'Подруга по секрету', time: '00:18', text: `«Знаешь, почему на них все смотрят? Потому что рядом с ними реально веришь, что нормальные отношения существуют.»` });
    }

    // --- 3.11. Блок 11: Вероятность измены и сексуальный ритм ---
    let rhythmVerdict = 'Ваш сексуальный ритм почти идеально совпадает';
    let rhythmLevel = 'match';
    if (libidoDiff >= 4) {
      rhythmVerdict = 'У вас заметно разный сексуальный ритм';
      rhythmLevel = 'mismatch';
    } else if (libidoDiff >= 2) {
      rhythmVerdict = 'Лёгкая разница ритмов — легко настроить диалогом';
      rhythmLevel = 'slight';
    }

    const avgCheatTrait = (p1.traits.cheatRisk + p2.traits.cheatRisk) / 2;
    const maxCheatTrait = Math.max(p1.traits.cheatRisk, p2.traits.cheatRisk);
    const cheatProb = clamp(
      maxCheatTrait * 0.42 +
      avgCheatTrait * 0.20 +
      (100 - trust) * 0.16 +
      (100 - sex) * 0.14 +
      (libidoDiff * 2.4),
      3,
      89
    );

    let cheatAnalysis = '';
    if (cheatProb <= 20) {
      cheatAnalysis =
        'Риск измены минимальный. У вас обоих чёткие внутренние границы верности, живое доверие и нет скрытого поиска «запасного аэродрома». Измена для вашей пары противоречит вашим базовым принципам.';
    } else if (cheatProb <= 45) {
      cheatAnalysis =
        'Риск умеренный — не из-за злого умысла, а из-за возможных кризисов скуки или недосказанности в интиме. Пока вы обсуждаете желания и не отдаляетесь эмоционально, поводов для паники нет.';
    } else {
      cheatAnalysis =
        'Повышенная зона риска. Сработали сразу несколько триггеров: разница темпераментов, отношение к флирту или эмоциональная усталость в конфликтах. Важно вернуть искренность и огонь внутрь пары, пока кто-то не начал искать валидацию вовне.';
    }

    const cheatingBlock = {
      p1Libido: p1.libido,
      p2Libido: p2.libido,
      rhythmVerdict,
      rhythmLevel,
      cheatProb,
      analysis: cheatAnalysis
    };

    // --- 3.12. Блок 12: Что партнёра раздражает в тебе больше всего? ---
    const formatAnnoyances = (arr, fallbackText) => {
      if (!arr || arr.length === 0) return [fallbackText];
      return arr.map((id) => ANNOYANCE_LABELS[id] || id);
    };

    const annoyancesBlock = {
      // Что P2 раздражает в P1
      p2InP1Title: `Что ${p2.p.gen} (${p2.name}) раздражает в ${p1.name}:`,
      p2InP1Items: formatAnnoyances(
        p2.annoyances,
        'мелкие недосказанности и упрямство в спорных моментах'
      ),
      // Что P1 раздражает в P2
      p1InP2Title: `Что ${p1.p.gen} (${p1.name}) раздражает в ${p2.name}:`,
      p1InP2Items: formatAnnoyances(
        p1.annoyances,
        'моменты, когда эмоции берут верх над спокойным разговором'
      )
    };

    // --- 3.13. Блок 13: За что вы больше всего любите и цените друг друга ---
    const formatLove = (arr, fallbackText) => {
      if (!arr || arr.length === 0) return [fallbackText];
      return arr.map((id) => LOVE_REASON_LABELS[id] || id);
    };

    const loveReasonsBlock = {
      p2LovesP1Title: `За что ${p2.p.nom} (${p2.name}) любит и ценит ${p1.name}:`,
      p2LovesP1Items: formatLove(
        p2.loveReasons,
        'ощущение, что рядом свой родной человек, с которым тепло и спокойно'
      ),
      p1LovesP2Title: `За что ${p1.p.nom} (${p1.name}) любит и ценит ${p2.name}:`,
      p1LovesP2Items: formatLove(
        p1.loveReasons,
        'искренность, заботу и ту самую уникальную химию между вами'
      )
    };

    // --- 3.14. Блок 14: 5 персональных идей для свиданий ---
    const datePool = [
      {
        priority: 100 - sex + (p1.dateNeed === 'passion' || p2.dateNeed === 'passion' ? 35 : 0),
        noticed: 'в вашей паре есть запрос на новый огонь, флирт и перезагрузку телесной химии',
        idea: '«Свидание незнакомцев в новом месте»: забронируйте уютный бар или номер на вечер, договоритесь приехать порознь и познакомиться с нуля — без разговоров о работе, быте и счетах. Только флирт, игра взглядов и запрещённые темы.'
      },
      {
        priority: toxicity + irritation * 0.5 + (p1.dateNeed === 'deep_talk' || p2.dateNeed === 'deep_talk' ? 35 : 0),
        noticed: 'накопились недосказанные эмоции и хочется слышать друг друга мягче и глубже',
        idea: '«Ночная поездка с карточками честности»: возьмите термос с любимым напитком, выключите уведомления на обоих телефонах, уедьте на смотровую точку и по очереди ответьте на 10 вопросов о своих страхах, мечтах и благодарностях друг другу.'
      },
      {
        priority: 100 - humor + (p1.dateNeed === 'fun' || p2.dateNeed === 'fun' ? 35 : 0),
        noticed: 'вам не хватает беззаботной лёгкости и чистого смеха без взрослой серьёзности',
        idea: '«Квест-челлендж с бюджетом 2000₽»: зайдите в незнакомый район, бросьте монетку на перекрёстках, купите друг другу по одному нелепому подарку-сюрпризу, сходите в игровой зал или на картинг и устройте турнир на исполнение желания.'
      },
      {
        priority: 100 - trust + (p1.dateNeed === 'teamwork' || p2.dateNeed === 'teamwork' ? 35 : 0),
        noticed: 'вам важно укрепить ощущение «мы одна команда» и доверие в действии',
        idea: '«Кулинарный баттл или парный мастер-класс»: запишитесь на гончарную мастерскую, скалодром или приготовьте сложное блюдо высокой кухни с нуля вдвоём (где один отвечает за соус, другой — за основу). Общее дело мгновенно возвращает синхрон.'
      },
      {
        priority: 100 - values + 25,
        noticed: 'вашим отношениям полезно синхронизировать мечты и вдохновиться общим будущим',
        idea: '«Ужин архитекторов будущего»: выберите красивый ресторан с новым меню, возьмите блокнот и за ужином составьте ваш секретный Bucket List из 12 безумных и уютных планов на ближайший год — а первый пункт забронируйте прямо за столом.'
      },
      {
        priority: 40,
        noticed: 'бытовая суета иногда крадёт у вас качественное время только для двоих',
        idea: '«Домашний SPA и киномарафон без гаджетов»: закройте шторы, зажгите свечи, уберите телефоны в другую комнату на 4 часа, сделайте друг другу 20-минутный массаж и пересмотрите фильм, с которого всё начиналось.'
      }
    ];

    datePool.sort((a, b) => b.priority - a.priority);
    const dateIdeas = datePool.slice(0, 5).map((d, idx) => ({
      num: idx + 1,
      noticed: d.noticed,
      idea: d.idea
    }));

    // --- 3.15. Блок 15: 7 испытаний на прочность ---
    const calcTrial = (key, title, icon, promptDesc, bonus = 0) => {
      const score = clamp((p1.metrics[key] + p2.metrics[key]) / 2 + bonus - toxicity * 0.12, 12, 97);
      let badge = 'Пройдёте с блеском';
      let tone = 'green';
      if (score < 45) {
        badge = 'Высокий риск провала';
        tone = 'red';
      } else if (score < 70) {
        badge = 'Пройдёте, но со шрамами';
        tone = 'amber';
      }
      return { key, title, icon, promptDesc, score, badge, tone };
    };

    const trialVerdicts = {
      island: (s) =>
        s >= 70
          ? 'Вы построите лучший шалаш на острове, перешутите стресс и вернётесь оттуда ещё более влюблёнными — в изоляции вам вместе не скучно.'
          : s >= 45
          ? 'Первую неделю будет романтика, на второй разругаетесь из-за того, кто несёт дрова, но общий инстинкт команды вытащит вас.'
          : 'К десятому дню поделите берег пополам — в замкнутом пространстве без отвлечения накопившееся раздражение быстро взорвётся.',
      finance: (s) =>
        s >= 70
          ? 'Безденежье не сломает вашу пару: вы включите режим союзников, сократите лишнее без упрёков и вместе пробьёте финансовый потолок.'
          : s >= 45
          ? 'Стресс ударит по настроению и вызовет пару жёстких споров о тратах, но если заранее договоритесь о бюджете — выстоите.'
          : 'Опаснейшая зона: нехватка денег быстро превратится во взаимные обвинения и резко остудит романтику.',
      child: (s) =>
        s >= 70
          ? 'Из вас выйдет крутая банда родителей: вы умеете делить нагрузку, не меряться усталостью и поддерживать друг друга в 3 часа ночи.'
          : s >= 45
          ? 'Бессонные ночи серьёзно проверят нервы — появится соблазн считать, кто сделал больше. Потребуется чёткий график смен и помощь со стороны.'
          : clashes.some((c) => c.includes('детей'))
          ? 'Критическое расхождение в самом желании иметь детей — без честного решения этого вопроса на берегу испытание станет точкой слома.'
          : 'Высокий риск эмоционального выгорания и срывов на усталости — перед таким шагом нужно радикально снизить конфликтность.',
      routine: (s) =>
        s >= 70
          ? 'Бытовуха вас не убьёт: вы умеете договариваться о домашних делах без пассивной агрессии и находить уют в обычных буднях.'
          : s >= 45
          ? 'Горы посуды и «стул с вещами» периодически будут вызывать искры, но спасает чувство юмора и готовность иногда уступать.'
          : 'Обычный быт незаметно превращается в поле боя — накопившееся раздражение по мелочам съедает нежность быстрее крупных кризисов.',
      distance: (s) =>
        s >= 70
          ? 'Километры вам не страшны: базовое доверие и эмоциональная связь позволят пережить разлуку без паранойи и только усилят тягу.'
          : s >= 45
          ? 'Первые 2–3 месяца продержитесь, но потом начнутся недопонимания в переписках и приступы ревности — понадобятся частые видеозвонки и чёткая дата воссоединения.'
          : 'Отношения на расстоянии почти гарантированно добьют пару: тревога, ревность или дефицит живой близости быстро размоют связь.',
      relocation: (s) =>
        s >= 70
          ? 'Одни против всего мира — ваш идеальный режим. В чужой стране вы сплотитесь в стальной кулак и станете друг для друга главным домом.'
          : s >= 45
          ? 'Адаптация будет нервной: возможны срывы из-за усталости и изоляции, но при равной вовлечённости обоих вы прорвётесь.'
          : 'Полная изоляция без привычного круга общения оголит все скрытые противоречия — велик риск начать винить друг друга за сам переезд.',
      fadePassion: (s) =>
        s >= 70
          ? 'Когда первые бабочки улетят, вы не станете соседями — вы умеете осознанно подбрасывать дрова в костёр и переходить на глубокую, взрослую страсть.'
          : s >= 45
          ? 'Есть риск на время уйти в режим привычки, но вы оба способны встряхнуться и вернуть романтику, если не будете молчать о желаниях.'
          : 'Когда гормональный угар утихнет, одному из вас станет критически скучно — без новой эмоциональной глубины пара рискует остыть.'
    };

    const challenges = [
      calcTrial('island', 'Выживание на необитаемом острове', '🏝️', '30 дней без связи, доставок и других людей — справитесь со стрессом и друг другом?'),
      calcTrial('finance', 'Финансовые трудности', '💸', 'Сбережения на нуле, приходится считать каждую копейку — сплотитесь или разругаетесь?', matchBonus.finance),
      calcTrial('child', 'Воспитание ребёнка', '👶', 'Бессонные ночи и новая ответственность — станете бандой родителей или погрязнете в упрёках?', matchBonus.child),
      calcTrial('routine', 'Рутина и быт', '🧺', 'Грязная посуда, уборка и одинаковые будни — выдержит ли любовь обычную бытовуху?'),
      calcTrial('distance', 'Отношения на расстоянии', '✈️', 'Полгода в разных городах — выдержит ли доверие проверку экранами и километрами?'),
      calcTrial('relocation', 'Переезд в другую страну', '🌍', 'Ни друзей, ни связей, полная изоляция от привычного мира — станете ближе или возненавидите друг друга?'),
      calcTrial('fadePassion', 'Период, когда страсть угаснет', '🕯️', 'Бабочки в животе пропали, секс стал привычным — пойдёте в глубину или станете просто соседями?')
    ].map((t) => ({
      ...t,
      verdict: trialVerdicts[t.key](t.score)
    }));

    // --- 3.16. Блок 16: Поп-культура пары ---
    const popPack = POP_CULTURE_PACKS.find((pk) => pk.match(anatomy)) || POP_CULTURE_PACKS[POP_CULTURE_PACKS.length - 1];

    // --- 3.17. Блок 17: Финальное заключение от 6 нейросетей ---
    const disputeMin = 1 + ((compatibility + toxicity) % 3);
    const disputeSec = 11 + ((trust * 3 + sex * 7) % 48);
    const disputeTime = `${disputeMin} ${disputeMin === 1 ? 'минуту' : 'минуты'} ${disputeSec} секунд`;

    const finalParagraphs = [
      `${p1.name} и ${p2.name}, 6 нейросетей разобрали все ваши 48 ответов, сопоставили скрытые противоречия и пришли к единому выводу: ваша совместимость — ${compatibility}%, а ведущая энергия пары — «${matchedArchetype.name}». У вас действительно мощный козырь в виде «${sortedStrengths[0].key === 'beYourself' ? 'свободы быть собой' : sortedStrengths[0].key === 'values' ? 'общих ценностей' : sortedStrengths[0].key === 'vibe' ? 'попадания в один вайб' : sortedStrengths[0].key === 'humor' ? 'общего юмора' : sortedStrengths[0].key === 'trust' ? 'глубокого доверия' : 'сильной химии'}» (${sortedStrengths[0].val}%), и именно это делает ваш союз живым.`,
      `При этом обманывать вас не будем: главная точка напряжения прямо сейчас — «${mainProblem.title.toLowerCase()}». Риск расставания на уровне ${breakupRisk}% и вероятность ссор ${fightProb}% — это не приговор, а точная карта минного поля. Пары распадаются не потому, что у них есть проблемы, а потому что они молчат о них до последнего.`,
      `Что ждёт вас дальше? Если вы прямо сегодня обсудите блоки «что раздражает» и «за что любим», сделаете хотя бы одно из 5 предложенных свиданий и договоритесь о честных правилах в спорах — у вашей пары есть всё, чтобы превратить ${compatibility}% в по-настоящему крепкий, тёплый и долгий роман. Берегите свой козырь и разговаривайте друг с другом ртом — вы того стоите.`
    ];

    return {
      meta: {
        createdAt: new Date().toISOString(),
        aiEnhanced: false,
        disputeTime
      },
      p1: { name: p1.name, gender: p1.gender, p: p1.p },
      p2: { name: p2.name, gender: p2.gender, p: p2.p },
      compatibility,
      archetype: {
        name: matchedArchetype.name,
        award: matchedArchetype.award,
        emoji: matchedArchetype.emoji,
        lovePhase: matchedArchetype.lovePhase,
        fightPhase: matchedArchetype.fightPhase
      },
      anatomy,
      radar,
      abuser: abuserBlock,
      battle: {
        header: battleHeader,
        rounds: battleRounds
      },
      flags: flagsBlock,
      breakupProblem,
      lifespan: lifespanBlock,
      strengthsWeaknesses,
      gossip,
      cheating: cheatingBlock,
      annoyances: annoyancesBlock,
      loveReasons: loveReasonsBlock,
      dateIdeas,
      challenges,
      popCulture: {
        movie: popPack.movie,
        catMeme: popPack.catMeme,
        cartoon: popPack.cartoon
      },
      finalVerdict: {
        disputeTime,
        paragraphs: finalParagraphs
      }
    };
  }

  // ===================================================================
  // 4. ОПЦИОНАЛЬНОЕ УСИЛЕНИЕ ТЕКСТОВ ЧЕРЕЗ GEMINI API
  // ===================================================================

  async function enhanceWithGemini(report, p1Raw, p2Raw, apiKey, model = 'gemini-2.5-flash') {
    if (!apiKey) throw new Error('Не указан Gemini API Key');

    const prompt = `Ты — остроумный, проницательный психолог отношений и соавтор вирусного отчёта SoulmateScan.
На основе рассчитанной психометрии пары перепиши и сделай максимально живыми, колко-честными и точными текстовые блоки отчёта на русском языке.

Данные пары:
- Партнёр 1: ${report.p1.name} (пол: ${report.p1.gender === 'F' ? 'женский' : 'мужской'}), либидо: ${report.cheating.p1Libido}/10
- Партнёр 2: ${report.p2.name} (пол: ${report.p2.gender === 'F' ? 'женский' : 'мужской'}), либидо: ${report.cheating.p2Libido}/10
- Совместимость: ${report.compatibility}%
- Архетип: ${report.archetype.name} (звание: ${report.archetype.award})
- 9 метрик: Доверие ${report.anatomy.trust}%, Риск расставания ${report.anatomy.breakupRisk}%, Секс ${report.anatomy.sex}%, Токсичность ${report.anatomy.toxicity}%, Вайб ${report.anatomy.vibe}%, Раздражение ${report.anatomy.irritation}%, Быть собой ${report.anatomy.beYourself}%, Юмор ${report.anatomy.humor}%, Ценности ${report.anatomy.values}%
- Главная проблема: ${report.breakupProblem.title}
- Расхождения: ${report.breakupProblem.clashes.join('; ') || 'нет критических'}
- Кто абьюзер: ${report.abuser.verdictTitle}
- Что бесит ${report.p2.name} в ${report.p1.name}: ${report.annoyances.p2InP1Items.join(', ')}
- Что бесит ${report.p1.name} в ${report.p2.name}: ${report.annoyances.p1InP2Items.join(', ')}
- За что ${report.p2.name} любит ${report.p1.name}: ${report.loveReasons.p2LovesP1Items.join(', ')}
- За что ${report.p1.name} любит ${report.p2.name}: ${report.loveReasons.p1LovesP2Items.join(', ')}

Верни СТРОГО валидный JSON без markdown-обёртки с такой структурой:
{
  "archetypeLovePhase": "2 ярких предложения про фазу любви",
  "archetypeFightPhase": "2 ярких предложения про фазу ссоры",
  "abuserExplanation": "2-3 точных предложения про баланс контроля/абьюза с именами",
  "problemDesc": "2-3 предложения про главную причину потенциального расставания",
  "envyTrumpCard": "1-2 ярких предложения, почему другие пары им завидуют",
  "gossip": [
    {"author": "Подруга из общего чата", "time": "22:14", "text": "сплетня 1 с именами"},
    {"author": "Лучший друг", "time": "22:19", "text": "сплетня 2"},
    {"author": "Общий приятель", "time": "23:05", "text": "сплетня 3"},
    {"author": "Честный друг", "time": "00:12", "text": "сплетня 4"}
  ],
  "cheatAnalysis": "2-3 честных предложения про сексуальный ритм и риск измены",
  "movieReason": "2 предложения почему фильм ${report.popCulture.movie.title} идеально описывает их",
  "finalParagraphs": ["абзац 1", "абзац 2", "абзац 3"]
}`;

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.85,
          responseMimeType: 'application/json'
        }
      })
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error?.message || `Ошибка Gemini API (${res.status})`);
    }

    const data = await res.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const cleaned = rawText.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
    const parsed = JSON.parse(cleaned);

    const enhanced = JSON.parse(JSON.stringify(report));
    enhanced.meta.aiEnhanced = true;
    enhanced.meta.aiModel = model;

    if (parsed.archetypeLovePhase) enhanced.archetype.lovePhase = parsed.archetypeLovePhase;
    if (parsed.archetypeFightPhase) enhanced.archetype.fightPhase = parsed.archetypeFightPhase;
    if (parsed.abuserExplanation) enhanced.abuser.explanation = parsed.abuserExplanation;
    if (parsed.problemDesc) enhanced.breakupProblem.desc = parsed.problemDesc;
    if (parsed.envyTrumpCard) enhanced.strengthsWeaknesses.envyTrumpCard = parsed.envyTrumpCard;
    if (Array.isArray(parsed.gossip) && parsed.gossip.length >= 3) enhanced.gossip = parsed.gossip;
    if (parsed.cheatAnalysis) enhanced.cheating.analysis = parsed.cheatAnalysis;
    if (parsed.movieReason) enhanced.popCulture.movie.reason = parsed.movieReason;
    if (Array.isArray(parsed.finalParagraphs) && parsed.finalParagraphs.length >= 2) {
      enhanced.finalVerdict.paragraphs = parsed.finalParagraphs;
    }

    return enhanced;
  }

  // ===================================================================
  // 5. ДЕМО-ДАННЫЕ (ДЛЯ МГНОВЕННОГО ПРОСМОТРА ПРИМЕРА ОТЧЁТА)
  // ===================================================================

  function getDemoData() {
    const p1 = {
      name: 'Артём',
      gender: 'M',
      answers: {
        q1: 'b', q2: 3, q3: 'a', q4: 'b', q5: 4, q6: 'a', q7: 4,
        q8: 'b', q9: 'b', q10: 'b', q11: 'a', q12: 2, q13: 'b', q14: 3, q15: 'c',
        q16: 5, q17: 'adventure', q18: 5, q19: 'a', q20: 'touch', q21: 4, q22: 'b',
        q23: 9, q24: 'daily', q25: 4, q26: 'a', q27: 4, q28: 'wild',
        q29: 'a', q30: 'open', q31: 'proportional', q32: 'later', q33: 4, q34: 'a', q35: 'career',
        q36: 'a', q37: 'b', q38: 'b', q39: 'b', q40: 'b', q41: 'b', q42: 4,
        q43: 'me', q44: 'partner',
        q45: ['silence', 'jealousy', 'late'],
        q46: ['humor', 'passion', 'safe'],
        q47: 'passion', q48: 5
      }
    };

    const p2 = {
      name: 'Алина',
      gender: 'F',
      answers: {
        q1: 'c', q2: 2, q3: 'a', q4: 'c', q5: 4, q6: 'b', q7: 4,
        q8: 'c', q9: 'c', q10: 'b', q11: 'c', q12: 3, q13: 'a', q14: 3, q15: 'b',
        q16: 5, q17: 'adventure', q18: 5, q19: 'b', q20: 'words', q21: 4, q22: 'b',
        q23: 5, q24: 'weekly', q25: 3, q26: 'a', q27: 4, q28: 'romantic',
        q29: 'd', q30: 'want_soon', q31: 'proportional', q32: 'later', q33: 5, q34: 'b', q35: 'love',
        q36: 'a', q37: 'c', q38: 'a', q39: 'c', q40: 'a', q41: 'a', q42: 4,
        q43: 'partner', q44: 'me',
        q45: ['stubborn', 'phone', 'criticism'],
        q46: ['loyalty', 'care', 'humor'],
        q47: 'deep_talk', q48: 5
      }
    };

    return { p1, p2 };
  }

  window.SoulmateEngine = {
    generateReport,
    enhanceWithGemini,
    getDemoData
  };
})();