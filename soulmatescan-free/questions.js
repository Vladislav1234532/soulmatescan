/* =====================================================================
   SOULMATESCAN FREE — БАНК ИЗ 48 ВОПРОСОВ (7 ЭТАПОВ)
   Типы вопросов:
   - choice : одиночный выбор из 4 сценариев
   - scale  : шкала от 1 до 5
   - slider : ползунок от 1 до 10
   - multi  : множественный выбор (от 1 до 3 вариантов)
   ===================================================================== */

window.QUIZ_STAGES = [
  { id: 1, title: 'Этап 1: Доверие, ревность и границы', icon: '🔐' },
  { id: 2, title: 'Этап 2: Конфликты, токсичность и абьюз', icon: '⚡' },
  { id: 3, title: 'Этап 3: Вайб, юмор и право быть собой', icon: '✨' },
  { id: 4, title: 'Этап 4: Химия, либидо и страсть', icon: '🔥' },
  { id: 5, title: 'Этап 5: Ценности, лидерство и будущее', icon: '🧭' },
  { id: 6, title: 'Этап 6: Испытания на прочность', icon: '🌪️' },
  { id: 7, title: 'Этап 7: Честный рентген партнёра', icon: '❤️‍🔥' }
];

window.SOULMATE_QUESTIONS = [
  // ===================================================================
  // ЭТАП 1: ДОВЕРИЕ, РЕВНОСТЬ И ГРАНИЦЫ (Q1–Q7)
  // ===================================================================
  {
    id: 'q1',
    stage: 1,
    type: 'choice',
    text: 'Партнёр ушёл в душ, а на его разблокированный телефон пришло сообщение: «Скучаю, когда увидимся?» от незнакомого контакта. Твои действия?',
    options: [
      {
        id: 'a',
        text: 'Даже не прикоснусь к телефону. Спокойно расскажу, когда выйдет — я доверяю.',
        metrics: { trust: 95, toxicity: 5, distance: 90 },
        traits: { jealous: 10, abuse: 0 },
        flag: { type: 'green', label: 'Уважает личные границы и не роется в телефоне' }
      },
      {
        id: 'b',
        text: 'Не открою, но внутри всё сожмётся — сразу устрою допрос с пристрастием.',
        metrics: { trust: 55, toxicity: 45, irritation: 45, distance: 55 },
        traits: { jealous: 65, dramaQueen: 55, abuse: 20 }
      },
      {
        id: 'c',
        text: 'Быстро открою переписку, пролистаю всё вверх и сделаю вид, что ничего не было.',
        metrics: { trust: 20, toxicity: 75, distance: 25 },
        traits: { jealous: 90, abuse: 60 },
        flag: { type: 'red', label: 'Способен(на) тайком проверять переписки партнёра' }
      },
      {
        id: 'd',
        text: 'Сфотографирую экран, соберу «досье» и устрою громкий скандал прямо у двери ванной.',
        metrics: { trust: 10, toxicity: 95, irritation: 85, distance: 15 },
        traits: { jealous: 100, dramaQueen: 95, startsFights: 90, abuse: 80 },
        flag: { type: 'red', label: 'Вспыхивает от ревности без выяснения обстоятельств' }
      }
    ]
  },
  {
    id: 'q2',
    stage: 1,
    type: 'scale',
    text: 'Насколько спокойно ты отпускаешь партнёра на вечеринку или корпоратив до глубокой ночи без тебя?',
    minLabel: 'Вообще не отпущу / буду звонить каждые 15 минут',
    maxLabel: 'Абсолютно спокойно, пусть отдохнёт',
    scaleMap: {
      trust: 'direct',
      distance: 'direct',
      jealous: 'inverse',
      toxicity: 'inverse',
      abuse: 'inverse_soft'
    }
  },
  {
    id: 'q3',
    stage: 1,
    type: 'choice',
    text: 'Лёгкий флирт в переписке с кем-то симпатичным «просто ради поднятия самооценки» — это норм?',
    options: [
      {
        id: 'a',
        text: 'Категорически нет. Для меня это уже микро-измена и неуважение к паре.',
        metrics: { trust: 95, values: 90 },
        traits: { cheatRisk: 5 },
        flag: { type: 'green', label: 'Чёткие принципы верности даже в мелочах' }
      },
      {
        id: 'b',
        text: 'Нет, мне бы это не понравилось, поэтому сам(а) так не делаю.',
        metrics: { trust: 80, values: 80 },
        traits: { cheatRisk: 20 }
      },
      {
        id: 'c',
        text: 'Если без встреч и перехода границ — ничего страшного, это просто игра.',
        metrics: { trust: 40, values: 45 },
        traits: { cheatRisk: 68 },
        flag: { type: 'red', label: 'Считает флирт на стороне безобидной нормой' }
      },
      {
        id: 'd',
        text: 'Вполне норм, пока партнёр об этом не знает — все так делают.',
        metrics: { trust: 10, toxicity: 75, values: 20 },
        traits: { cheatRisk: 95 },
        flag: { type: 'red', label: 'Допускает двойную игру за спиной партнёра' }
      }
    ]
  },
  {
    id: 'q4',
    stage: 1,
    type: 'choice',
    text: 'Партнёр прочитал(а) твоё важное сообщение и не отвечает уже 3 часа, хотя периодически заходит в сеть.',
    options: [
      {
        id: 'a',
        text: 'Спокойно занимаюсь своими делами — значит, занят(а) на работе или едет.',
        metrics: { trust: 90, irritation: 10, toxicity: 10 },
        traits: { dramaQueen: 10, jealous: 15 },
        flag: { type: 'green', label: 'Не накручивает тревогу из-за задержек в чате' }
      },
      {
        id: 'b',
        text: 'Отправлю смешной стикер или мем, чтобы мягко напомнить о себе.',
        metrics: { trust: 75, humor: 80, vibe: 80, irritation: 25 },
        traits: { dramaQueen: 25 }
      },
      {
        id: 'c',
        text: 'Напишу холодное «Понятно, спасибо за игнор» и обижусь до вечера.',
        metrics: { trust: 35, toxicity: 70, irritation: 75 },
        traits: { dramaQueen: 80, startsFights: 70, abuse: 45 },
        flag: { type: 'red', label: 'Склонен(на) к пассивной агрессии в переписке' }
      },
      {
        id: 'd',
        text: 'Завалю 15 сообщениями, начну звонить и в голове уже расставлю все точки над «i».',
        metrics: { trust: 15, toxicity: 85, irritation: 90 },
        traits: { dramaQueen: 100, jealous: 85, startsFights: 85, abuse: 60 },
        flag: { type: 'red', label: 'Впадает в панику и гиперконтроль при долгом ответе' }
      }
    ]
  },
  {
    id: 'q5',
    stage: 1,
    type: 'scale',
    text: 'Насколько тебя напрягает, если у партнёра есть близкий друг противоположного пола, с которым они периодически пьют кофе вдвоём?',
    minLabel: 'Вообще не напрягает',
    maxLabel: 'Дико бесит и вызывает сильную ревность',
    scaleMap: {
      jealous: 'direct',
      toxicity: 'direct_soft',
      trust: 'inverse',
      distance: 'inverse'
    }
  },
  {
    id: 'q6',
    stage: 1,
    type: 'choice',
    text: 'Максимально честно (партнёр не увидит этот ответ): если бы гарантированно никто никогда не узнал, мог(ла) бы ты поддаться искушению на стороне?',
    options: [
      {
        id: 'a',
        text: 'Ни за что. Я знаю себя — меня бы сожрала совесть, мне нужен только мой человек.',
        metrics: { trust: 98, values: 95 },
        traits: { cheatRisk: 5 },
        flag: { type: 'green', label: 'Абсолютная внутренняя верность без страха разоблачения' }
      },
      {
        id: 'b',
        text: 'Нет, но только пока в отношениях всё хорошо и меня ценят.',
        metrics: { trust: 68, values: 65 },
        traits: { cheatRisk: 38 }
      },
      {
        id: 'c',
        text: 'Не уверен(а): в момент сильной ссоры, алкоголя или скуки всякое бывает.',
        metrics: { trust: 30, values: 35 },
        traits: { cheatRisk: 78 },
        flag: { type: 'red', label: 'Импульсивность в кризисах повышает риск измены' }
      },
      {
        id: 'd',
        text: 'Честно — да, если бы искра была сильной и без риска спалиться.',
        metrics: { trust: 5, toxicity: 75, values: 15 },
        traits: { cheatRisk: 98 },
        flag: { type: 'red', label: 'Высокий личный риск измены при отсутствии контроля' }
      }
    ]
  },
  {
    id: 'q7',
    stage: 1,
    type: 'scale',
    text: 'В глубине души ты уверен(а), что партнёр прикроет тебе спину и не предаст, даже если против вас ополчится весь мир?',
    minLabel: 'Сомневаюсь в этом',
    maxLabel: 'Уверен(а) на все 100%',
    scaleMap: {
      trust: 'direct',
      relocation: 'direct',
      island: 'direct',
      beYourself: 'direct_soft'
    }
  },

  // ===================================================================
  // ЭТАП 2: КОНФЛИКТЫ, ТОКСИЧНОСТЬ И АБЬЮЗ (Q8–Q15)
  // ===================================================================
  {
    id: 'q8',
    stage: 2,
    type: 'choice',
    text: 'В разгар жёсткой ссоры, когда эмоции на пределе, как ты обычно себя ведёшь?',
    options: [
      {
        id: 'a',
        text: 'Прошу паузу на 20 минут, чтобы остыть и не наговорить лишнего.',
        metrics: { toxicity: 8, irritation: 15, routine: 90 },
        traits: { abuse: 5, dramaQueen: 15, makesUpFirst: 80 },
        flag: { type: 'green', label: 'Умеет экологично тормозить конфликт до перехода на личности' }
      },
      {
        id: 'b',
        text: 'Громко спорю и эмоционально доказываю свою позицию, но без оскорблений.',
        metrics: { toxicity: 42, irritation: 45 },
        traits: { abuse: 25, dramaQueen: 55, startsFights: 55 }
      },
      {
        id: 'c',
        text: 'Могу ударить по самому больному месту, припомнить старые грехи и пригрозить расставанием.',
        metrics: { toxicity: 92, irritation: 85, trust: 25 },
        traits: { abuse: 92, dramaQueen: 90, startsFights: 85 },
        flag: { type: 'red', label: 'В ссорах бьёт по больным точкам и угрожает разрывом' }
      },
      {
        id: 'd',
        text: 'Хлопаю дверью, блокирую везде и исчезаю, чтобы партнёр помучился.',
        metrics: { toxicity: 85, irritation: 80, trust: 30 },
        traits: { abuse: 82, dramaQueen: 88, startsFights: 65 },
        flag: { type: 'red', label: 'Наказывает исчезновением и блокировками во время ссор' }
      }
    ]
  },
  {
    id: 'q9',
    stage: 2,
    type: 'choice',
    text: 'Как часто ты используешь «холодный игнор» (надуться и молчать), чтобы партнёр сам(а) догадался, за что извиняться?',
    options: [
      {
        id: 'a',
        text: 'Никогда — я всегда говорю ртом, что именно меня задело.',
        metrics: { toxicity: 10, beYourself: 90, irritation: 15 },
        traits: { abuse: 5, dushnila: 15 },
        flag: { type: 'green', label: 'Говорит о проблемах прямо, без игр в угадайку' }
      },
      {
        id: 'b',
        text: 'Редко, только когда мне реально нужно время переварить обиду.',
        metrics: { toxicity: 35, irritation: 40 },
        traits: { abuse: 25, dramaQueen: 35 }
      },
      {
        id: 'c',
        text: 'Часто. Если любит — сам(а) должен понимать, где накосячил!',
        metrics: { toxicity: 75, irritation: 75 },
        traits: { abuse: 68, dramaQueen: 75, dushnila: 65 },
        flag: { type: 'red', label: 'Практикует молчаливые обиды вместо прямого диалога' }
      },
      {
        id: 'd',
        text: 'Постоянно. Игнор — мой самый эффективный способ поставить человека на место.',
        metrics: { toxicity: 95, irritation: 90, trust: 20 },
        traits: { abuse: 95, dramaQueen: 80 },
        flag: { type: 'red', label: 'Использует бойкот и холод как инструмент воспитания' }
      }
    ]
  },
  {
    id: 'q10',
    stage: 2,
    type: 'choice',
    text: 'Если положить руку на сердце, кто из вас чаще зажигает искру ссоры на ровном месте?',
    options: [
      {
        id: 'a',
        text: 'Признаю: чаще вспыхиваю именно я.',
        metrics: { irritation: 55 },
        traits: { startsFights: 90, dramaQueen: 75 }
      },
      {
        id: 'b',
        text: 'Примерно поровну — мы оба умеем подлить масла в огонь.',
        metrics: { toxicity: 55, irritation: 60 },
        traits: { startsFights: 60, dramaQueen: 55 }
      },
      {
        id: 'c',
        text: 'Почти всегда партнёр — я просто пытаюсь отбиваться.',
        metrics: { irritation: 65, toxicity: 50 },
        traits: { startsFights: 20, partnerStartsFights: 85 }
      },
      {
        id: 'd',
        text: 'Мы вообще почти не ссоримся на ровном месте.',
        metrics: { toxicity: 12, irritation: 12, vibe: 90 },
        traits: { startsFights: 10, dramaQueen: 10 },
        flag: { type: 'green', label: 'Спокойный нрав без тяги к скандалам из ничего' }
      }
    ]
  },
  {
    id: 'q11',
    stage: 2,
    type: 'choice',
    text: 'После неприятного спора кто обычно первым ломает лёд и идёт мириться?',
    options: [
      {
        id: 'a',
        text: 'Почти всегда я — мне отношения дороже гордости.',
        metrics: { toxicity: 15, vibe: 82 },
        traits: { makesUpFirst: 95, abuse: 10 },
        flag: { type: 'green', label: 'Ставит мир в паре выше собственного эго' }
      },
      {
        id: 'b',
        text: 'Зависит от того, кто реально виноват — у нас тут честно.',
        metrics: { toxicity: 22, values: 85 },
        traits: { makesUpFirst: 65 }
      },
      {
        id: 'c',
        text: 'Обычно партнёр, потому что я долго отхожу и не умею извиняться первым(ой).',
        metrics: { toxicity: 60, irritation: 55 },
        traits: { makesUpFirst: 25, abuse: 45 }
      },
      {
        id: 'd',
        text: 'Я никогда не делаю первый шаг — пусть сам(а) ползёт мириться.',
        metrics: { toxicity: 88, irritation: 80 },
        traits: { makesUpFirst: 5, abuse: 82 },
        flag: { type: 'red', label: 'Принципиально отказывается идти на примирение первым(ой)' }
      }
    ]
  },
  {
    id: 'q12',
    stage: 2,
    type: 'scale',
    text: 'Бывает ли, что ты осознанно давишь на чувство вины партнёра (в стиле «я ради тебя всё, а ты…»), чтобы получить желаемое?',
    minLabel: 'Никогда так не делаю',
    maxLabel: 'Да, регулярно пользуюсь этим приёмом',
    scaleMap: {
      abuse: 'direct',
      toxicity: 'direct',
      trust: 'inverse_soft'
    }
  },
  {
    id: 'q13',
    stage: 2,
    type: 'choice',
    text: 'Партнёр совершил(а) досадную бытовую ошибку (перепутал время билетов или сжёг ужин). Твоя первая реакция?',
    options: [
      {
        id: 'a',
        text: 'Обниму, посмеёмся вместе и быстро придумаем план Б.',
        metrics: { humor: 90, vibe: 92, island: 92, toxicity: 5, beYourself: 95 },
        traits: { dushnila: 5, abuse: 5 },
        flag: { type: 'green', label: 'Поддерживает вместо критики, когда партнёр ошибается' }
      },
      {
        id: 'b',
        text: 'Сначала немного разозлюсь, но через 5 минут остыну и помогу разрулить.',
        metrics: { island: 75, toxicity: 30, irritation: 35 },
        traits: { dushnila: 30 }
      },
      {
        id: 'c',
        text: 'Прочитаю 20-минутную лекцию «А я же говорил(а), надо было проверять трижды!».',
        metrics: { toxicity: 65, irritation: 75, beYourself: 35, island: 40 },
        traits: { dushnila: 95, abuse: 50 },
        flag: { type: 'red', label: 'Обожает читать нотации с позиции «я же говорил(а)»' }
      },
      {
        id: 'd',
        text: 'Испорчу настроение на весь вечер и буду язвительно подкалывать за эту ошибку.',
        metrics: { toxicity: 90, irritation: 90, beYourself: 20, island: 20 },
        traits: { dushnila: 80, abuse: 85, dramaQueen: 75 },
        flag: { type: 'red', label: 'Добивает сарказмом и упрёками за случайные промахи' }
      }
    ]
  },
  {
    id: 'q14',
    stage: 2,
    type: 'scale',
    text: 'Насколько много невысказанного раздражения и мелких обид к партнёру накопилось у тебя внутри прямо сейчас?',
    minLabel: 'Ноль — у нас кристальная лёгкость',
    maxLabel: 'Я буквально на грани взрыва',
    scaleMap: {
      irritation: 'direct',
      toxicity: 'direct_soft',
      vibe: 'inverse_soft'
    }
  },
  {
    id: 'q15',
    stage: 2,
    type: 'choice',
    text: 'В споре, где правда неочевидна, что для тебя в глубине души важнее?',
    options: [
      {
        id: 'a',
        text: 'Быстрее обняться и сохранить тепло, даже если я слегка уступлю.',
        metrics: { vibe: 90, toxicity: 12 },
        traits: { dushnila: 10, makesUpFirst: 88 }
      },
      {
        id: 'b',
        text: 'Спокойно найти компромисс, который устроит обоих.',
        metrics: { values: 88, routine: 88, toxicity: 15 },
        traits: { dushnila: 25, makesUpFirst: 70 },
        flag: { type: 'green', label: 'Ищет win-win решение вместо победы над партнёром' }
      },
      {
        id: 'c',
        text: 'Разобрать всё по полочкам с аргументами и таймкодами, пока партнёр не признает мою правоту.',
        metrics: { irritation: 72, toxicity: 58 },
        traits: { dushnila: 96, abuse: 42 },
        flag: { type: 'red', label: 'Превращает любой спор в судебное заседание' }
      },
      {
        id: 'd',
        text: 'Продавить своё любой ценой — я не люблю проигрывать.',
        metrics: { toxicity: 88, irritation: 82 },
        traits: { dushnila: 75, abuse: 88, leader: 90 },
        flag: { type: 'red', label: 'Стремится доминировать в спорах любой ценой' }
      }
    ]
  },

  // ===================================================================
  // ЭТАП 3: ВАЙБ, ЮМОР И ПРАВО БЫТЬ СОБОЙ (Q16–Q22)
  // ===================================================================
  {
    id: 'q16',
    stage: 3,
    type: 'scale',
    text: 'Рядом с партнёром ты можешь быть максимально странным(ой), уставшим(ой), смешным(ой) и неидеальным(ой) — без страха осуждения?',
    minLabel: 'Постоянно держу маску и боюсь показаться неидеальным(ой)',
    maxLabel: 'На все 100% — рядом с ним/ней я настоящий(ая)',
    scaleMap: {
      beYourself: 'direct',
      vibe: 'direct',
      routine: 'direct_soft'
    }
  },
  {
    id: 'q17',
    stage: 3,
    type: 'choice',
    matchKey: 'idealWeekend',
    text: 'Твой по-настоящему идеальный выходной вдвоём — это:',
    options: [
      { id: 'chill', text: 'Заказать еду, завернуться в плед и смотреть сериалы, не выходя из дома.', metrics: { vibe: 80, routine: 82 } },
      { id: 'adventure', text: 'Спонтанно сорваться в другой город, поехать на природу или на движ.', metrics: { vibe: 85, island: 85 } },
      { id: 'social', text: 'Шумный ужин с друзьями, бар, вечеринка или концерт.', metrics: { vibe: 78, humor: 80 } },
      { id: 'aesthetic', text: 'Красивая прогулка, уютный ресторан, выставка и долгие разговоры до ночи.', metrics: { vibe: 86, values: 82 } }
    ]
  },
  {
    id: 'q18',
    stage: 3,
    type: 'scale',
    text: 'Как часто вы с партнёром смеётесь до слёз над своими локальными шутками и мемами, которые не поймёт никто со стороны?',
    minLabel: 'Почти никогда — разный юмор',
    maxLabel: 'Постоянно, у нас свой собственный язык мемов',
    scaleMap: {
      humor: 'direct',
      vibe: 'direct',
      island: 'direct_soft'
    }
  },
  {
    id: 'q19',
    stage: 3,
    type: 'choice',
    text: 'Если партнёр слегка подколол(а) тебя на глазах у друзей, как ты отреагируешь?',
    options: [
      {
        id: 'a',
        text: 'Мгновенно отшучусь в ответ — у нас здоровая самоирония и огненный пинг-понг.',
        metrics: { humor: 95, vibe: 90, beYourself: 90, toxicity: 10 },
        traits: { dramaQueen: 10 },
        flag: { type: 'green', label: 'Отличное чувство юмора и здоровая самоирония' }
      },
      {
        id: 'b',
        text: 'Улыбнусь на людях, а наедине спокойно скажу, если шутка реально задела.',
        metrics: { humor: 70, beYourself: 78, toxicity: 18 },
        traits: { dramaQueen: 25 }
      },
      {
        id: 'c',
        text: 'Замолчу и буду сверлить взглядом до конца вечера — дома ждёт разбор полётов.',
        metrics: { humor: 35, irritation: 75, toxicity: 65 },
        traits: { dramaQueen: 80, startsFights: 65 }
      },
      {
        id: 'd',
        text: 'В ответ выдам жёсткий секрет партнёра при всех, чтобы знал(а) своё место.',
        metrics: { humor: 15, toxicity: 95, trust: 15, beYourself: 15 },
        traits: { abuse: 92, dramaQueen: 88, startsFights: 90 },
        flag: { type: 'red', label: 'Мстит унижением при посторонних' }
      }
    ]
  },
  {
    id: 'q20',
    stage: 3,
    type: 'choice',
    matchKey: 'loveLanguage',
    text: 'Как ты чувствуешь любовь острее всего (твой главный язык любви)?',
    options: [
      { id: 'touch', text: 'Объятия, поцелуи, постоянный тактильный контакт и близость.', metrics: { sex: 82, vibe: 82 } },
      { id: 'words', text: 'Тёплые слова, комплименты, признания и голосовые «ты лучший(ая)».', metrics: { vibe: 80, beYourself: 82 } },
      { id: 'acts', text: 'Реальные поступки и забота: встретил, починил, приготовил, решил проблему.', metrics: { routine: 85, values: 82 } },
      { id: 'time', text: 'Качественное время вдвоём без телефонов, свидания и общие впечатления.', metrics: { vibe: 88, fadePassion: 85 } }
    ]
  },
  {
    id: 'q21',
    stage: 3,
    type: 'scale',
    text: 'Чувствуешь ли ты, что партнёр по-настоящему слышит твои переживания, а не просто кивает, глядя в телефон?',
    minLabel: 'Ощущение, что говорю со стеной',
    maxLabel: 'Меня слышат и понимают с полуслова',
    scaleMap: {
      beYourself: 'direct',
      vibe: 'direct',
      irritation: 'inverse'
    }
  },
  {
    id: 'q22',
    stage: 3,
    type: 'choice',
    text: 'Какой вайб точнее всего описывает ваши отношения в последний месяц?',
    options: [
      {
        id: 'a',
        text: 'Уютная команда: тепло, смех, поддержка и лёгкость.',
        metrics: { vibe: 96, humor: 88, toxicity: 10, irritation: 12 },
        flag: { type: 'green', label: 'Ощущает в паре тёплый командный вайб' }
      },
      {
        id: 'b',
        text: 'Американские горки: то дикая любовь до мурашек, то искры и скандал.',
        metrics: { vibe: 74, sex: 82, toxicity: 68, irritation: 60 },
        traits: { dramaQueen: 75 }
      },
      {
        id: 'c',
        text: 'Спокойно, но слегка пресно — как будто превращаемся в соседей по квартире.',
        metrics: { vibe: 48, sex: 42, fadePassion: 38, irritation: 52 }
      },
      {
        id: 'd',
        text: 'Напряжённо: ходим по минному полю и устали от взаимных претензий.',
        metrics: { vibe: 20, toxicity: 85, irritation: 92, beYourself: 25 }
      }
    ]
  },

  // ===================================================================
  // ЭТАП 4: ХИМИЯ, ЛИБИДО И СТРАСТЬ (Q23–Q28)
  // ===================================================================
  {
    id: 'q23',
    stage: 4,
    type: 'slider',
    min: 1,
    max: 10,
    defaultValue: 7,
    text: 'Оцени свой реальный уровень сексуального влечения (либидо) по шкале от 1 до 10:',
    hint: 'Полностью честно — это напрямую строит шкалу «Ваш сексуальный ритм» в отчёте.',
    minLabel: '1 — Спокойное / низкое',
    maxLabel: '10 — Вулкан каждый день',
    sliderKey: 'libido'
  },
  {
    id: 'q24',
    stage: 4,
    type: 'choice',
    matchKey: 'sexFrequency',
    text: 'Какая частота интимной близости для тебя идеальна в стабильных отношениях?',
    options: [
      { id: 'daily', text: 'Каждый день (а иногда и не по разу).', metrics: { sex: 90 }, traits: { libidoScore: 95 } },
      { id: 'several', text: '3–4 раза в неделю — золотой баланс страсти и отдыха.', metrics: { sex: 85 }, traits: { libidoScore: 75 } },
      { id: 'weekly', text: '1–2 раза в неделю, когда есть настроение и ресурс.', metrics: { sex: 70 }, traits: { libidoScore: 48 } },
      { id: 'rare', text: 'Пару раз в месяц — мне важнее эмоциональная близость, чем секс.', metrics: { sex: 52 }, traits: { libidoScore: 22 } }
    ]
  },
  {
    id: 'q25',
    stage: 4,
    type: 'scale',
    text: 'Насколько свободно и без стыда ты можешь говорить с партнёром о своих сексуальных желаниях и экспериментах?',
    minLabel: 'Стесняюсь / эта тема у нас почти табу',
    maxLabel: 'Обсуждаем любые фантазии легко и с кайфом',
    scaleMap: {
      sex: 'direct',
      beYourself: 'direct',
      fadePassion: 'direct'
    }
  },
  {
    id: 'q26',
    stage: 4,
    type: 'choice',
    text: 'Прошло 3 года, первые «бабочки» улетели, секс стал привычным. Что ты будешь делать?',
    options: [
      {
        id: 'a',
        text: 'Начну активно перезагружать страсть: свидания, новые сценарии, честный разговор.',
        metrics: { fadePassion: 95, sex: 90, values: 88 },
        traits: { cheatRisk: 10 },
        flag: { type: 'green', label: 'Готов(а) осознанно подогревать страсть в долгих отношениях' }
      },
      {
        id: 'b',
        text: 'Приму это спокойно — глубокая нежность и доверие для меня круче бабочек.',
        metrics: { fadePassion: 80, trust: 85, values: 85 },
        traits: { cheatRisk: 18 }
      },
      {
        id: 'c',
        text: 'Начну молча отдаляться и злиться, что партнёр перестал меня зажигать.',
        metrics: { fadePassion: 35, irritation: 75, sex: 40 },
        traits: { cheatRisk: 58 }
      },
      {
        id: 'd',
        text: 'Если искра погасла — мне станет скучно, потянет искать эмоции на стороне.',
        metrics: { fadePassion: 12, trust: 25, sex: 35 },
        traits: { cheatRisk: 92 },
        flag: { type: 'red', label: 'Зависим(а) от «бабочек» и теряет интерес при спаде страсти' }
      }
    ]
  },
  {
    id: 'q27',
    stage: 4,
    type: 'scale',
    text: 'Насколько ты доволен(на) химией, страстью и тактильностью между вами прямо сейчас?',
    minLabel: 'Сильно не хватает огня и желания',
    maxLabel: 'Между нами до сих пор искрит 10 из 10',
    scaleMap: {
      sex: 'direct',
      vibe: 'direct_soft',
      cheatRisk: 'inverse',
      irritation: 'inverse_soft'
    }
  },
  {
    id: 'q28',
    stage: 4,
    type: 'choice',
    matchKey: 'sexStyle',
    text: 'Какой формат близости заводит тебя сильнее всего?',
    options: [
      { id: 'wild', text: 'Спонтанность, страсть, лёгкая жёсткость и адреналин.', metrics: { sex: 85 } },
      { id: 'romantic', text: 'Медленная прелюдия, свечи, нежность и глубокий контакт глаз.', metrics: { sex: 82 } },
      { id: 'playful', text: 'Флирт, смех, ролевые игры и смелые эксперименты.', metrics: { sex: 88, humor: 80 } },
      { id: 'emotional', text: 'Чувство полной безопасности — когда сначала долго разговаривали по душам.', metrics: { sex: 78, beYourself: 88 } }
    ]
  },

  // ===================================================================
  // ЭТАП 5: ЦЕННОСТИ, ЛИДЕРСТВО И БУДУЩЕЕ (Q29–Q35)
  // ===================================================================
  {
    id: 'q29',
    stage: 5,
    type: 'choice',
    text: 'Кто, по-твоему, реально «рулит» вашей парой и принимает финальные решения?',
    options: [
      { id: 'a', text: 'Определённо я — обычно последнее слово остаётся за мной.', traits: { leader: 92 } },
      { id: 'b', text: 'Мы абсолютно на равных, решаем всё как партнёры 50/50.', metrics: { values: 90, beYourself: 85 }, traits: { leader: 50 }, flag: { type: 'green', label: 'Ценит равноправное партнёрство без перетягивания одеяла' } },
      { id: 'c', text: 'Чаще уступаю я, мне проще подстроиться под партнёра.', traits: { leader: 20, partnerLeader: 82 } },
      { id: 'd', text: 'У нас вечная борьба за власть — никто не хочет уступать руль.', metrics: { toxicity: 72, irritation: 75 }, traits: { leader: 80, startsFights: 75, abuse: 50 } }
    ]
  },
  {
    id: 'q30',
    stage: 5,
    type: 'choice',
    matchKey: 'marriageView',
    text: 'Твоё отношение к официальному браку в ближайшие 2–5 лет:',
    options: [
      { id: 'want_soon', text: 'Хочу семью и свадьбу в обозримом будущем — для меня это важно.', metrics: { values: 85 } },
      { id: 'open', text: 'Положительно, если будем на 100% готовы морально и финансово.', metrics: { values: 85 } },
      { id: 'no_stamp', text: 'Штамп в паспорте ничего не решает, можно счастливо жить и без него.', metrics: { values: 75 } },
      { id: 'not_ready', text: 'Точно не планирую жениться/выходить замуж в ближайшие годы.', metrics: { values: 65 } }
    ]
  },
  {
    id: 'q31',
    stage: 5,
    type: 'choice',
    matchKey: 'moneyModel',
    text: 'Идеальная модель финансов в паре для тебя:',
    options: [
      { id: 'shared', text: 'Полностью общий бюджет — всё складываем в один котёл.', metrics: { finance: 82, values: 82 } },
      { id: 'proportional', text: 'Общий счёт на быт пропорционально доходам + у каждого свои личные деньги.', metrics: { finance: 92, values: 90 } },
      { id: 'traditional', text: 'Базу и крупные расходы закрывает мужчина, а доходы девушки — на её желания.', metrics: { finance: 72, values: 75 } },
      { id: 'separate', text: 'Полностью раздельный бюджет: каждый платит за себя, крупные траты 50/50.', metrics: { finance: 76, values: 74 } }
    ]
  },
  {
    id: 'q32',
    stage: 5,
    type: 'choice',
    matchKey: 'kidsView',
    text: 'Честный вопрос про детей:',
    options: [
      { id: 'yes_want', text: 'Точно хочу детей и вижу нас отличными родителями.', metrics: { child: 90, values: 85 } },
      { id: 'later', text: 'Хочу, но не скоро — сначала карьера, путешествия и пожить для себя.', metrics: { child: 78, values: 85 } },
      { id: 'unsure', text: 'Пока 50/50 — честно не знаю, хочу ли я детей.', metrics: { child: 55, values: 70 } },
      { id: 'childfree', text: 'Я чайлдфри — детей не планирую вообще.', metrics: { child: 25, values: 75 } }
    ]
  },
  {
    id: 'q33',
    stage: 5,
    type: 'scale',
    text: 'Насколько совпадают ваши взгляды на то, как должна выглядеть ваша жизнь через 5 лет (город, карьера, ритм жизни)?',
    minLabel: 'Мы смотрим в совершенно разные стороны',
    maxLabel: 'У нас практически общая карта будущего',
    scaleMap: {
      values: 'direct',
      relocation: 'direct_soft'
    }
  },
  {
    id: 'q34',
    stage: 5,
    type: 'choice',
    text: 'Завтра партнёру предлагают работу мечты в другой стране. Ни друзей, ни связей, другой язык. Твоя реакция?',
    options: [
      {
        id: 'a',
        text: 'Собираю чемоданы! Вместе мы справимся где угодно — это крутое приключение.',
        metrics: { relocation: 96, trust: 88, values: 90 },
        flag: { type: 'green', label: 'Готов(а) поддержать партнёра даже при переезде на край света' }
      },
      {
        id: 'b',
        text: 'Сядем и просчитаем план: если найду там реализацию для себя — поеду.',
        metrics: { relocation: 78, finance: 85, values: 82 }
      },
      {
        id: 'c',
        text: 'Попробуем сначала отношения на расстоянии, бросать здесь всё я не готов(а).',
        metrics: { relocation: 42, distance: 60 }
      },
      {
        id: 'd',
        text: 'Поставлю ультиматум: либо карьера там, либо отношения со мной здесь.',
        metrics: { relocation: 12, toxicity: 78 },
        traits: { abuse: 68, leader: 85 }
      }
    ]
  },
  {
    id: 'q35',
    stage: 5,
    type: 'choice',
    matchKey: 'lifePriority',
    text: 'Что сейчас на 1-м месте в твоих жизненных приоритетах?',
    options: [
      { id: 'love', text: 'Отношения, семья и наш общий уют.', metrics: { values: 88, routine: 84 } },
      { id: 'career', text: 'Карьера, деньги, амбиции и финансовый прорыв.', metrics: { finance: 86, values: 80 } },
      { id: 'freedom', text: 'Свобода, саморазвитие, путешествия и яркие эмоции.', metrics: { island: 84, relocation: 85 } },
      { id: 'peace', text: 'Ментальное спокойствие, здоровье и жизнь без суеты.', metrics: { toxicity: 15, routine: 86 } }
    ]
  },

  // ===================================================================
  // ЭТАП 6: ИСПЫТАНИЯ НА ПРОЧНОСТЬ — БЫТ, ДЕНЬГИ, КРИЗИСЫ (Q36–Q42)
  // ===================================================================
  {
    id: 'q36',
    stage: 6,
    type: 'choice',
    text: 'Сбережения обнулились, доходы упали вдвое, приходится экономить на доставке и отпуске. Как ты поведёшь себя?',
    options: [
      {
        id: 'a',
        text: 'Включаю режим «команда»: поддерживаю партнёра, урезаем лишнее и вместе ищем выход.',
        metrics: { finance: 96, trust: 90, toxicity: 10 },
        flag: { type: 'green', label: 'Не ломается в денежном кризисе и держится единой командой' }
      },
      {
        id: 'b',
        text: 'Буду сильно тревожиться, но постараюсь не срывать стресс на партнёре.',
        metrics: { finance: 72, irritation: 40 }
      },
      {
        id: 'c',
        text: 'Начну пилить партнёра, что он(а) мало зарабатывает или тратит деньги не туда.',
        metrics: { finance: 28, toxicity: 78, irritation: 82 },
        traits: { dushnila: 82, abuse: 68 },
        flag: { type: 'red', label: 'В финансовых трудностях переходит к упрёкам' }
      },
      {
        id: 'd',
        text: 'Честно — жизнь в жёсткой экономии быстро убьёт во мне всю романтику и желание быть вместе.',
        metrics: { finance: 15, values: 35, irritation: 75 }
      }
    ]
  },
  {
    id: 'q37',
    stage: 6,
    type: 'choice',
    text: 'Третий день подряд в раковине стоит посуда партнёра, а вещи висят на «том самом стуле». Твоя реакция?',
    options: [
      {
        id: 'a',
        text: 'Спокойно помою сам(а) или с шуткой скажу: «Давай за 10 минут разнесём эту кухню вдвоём».',
        metrics: { routine: 94, humor: 85, irritation: 12, toxicity: 8 },
        traits: { dushnila: 10 },
        flag: { type: 'green', label: 'Решает бытовуху с лёгкостью и без токсичных упрёков' }
      },
      {
        id: 'b',
        text: 'Спокойно напомню вечером, что договаривались распределять быт честно.',
        metrics: { routine: 80, irritation: 35 },
        traits: { dushnila: 30 }
      },
      {
        id: 'c',
        text: 'Буду демонстративно громко греметь тарелками и вздыхать, чтобы стало стыдно.',
        metrics: { routine: 38, irritation: 75, toxicity: 65 },
        traits: { dushnila: 78, dramaQueen: 70, abuse: 42 }
      },
      {
        id: 'd',
        text: 'Разнесу в пух и прах — невыносимо жить с человеком, который не уважает порядок!',
        metrics: { routine: 18, irritation: 90, toxicity: 85 },
        traits: { dushnila: 92, startsFights: 85, abuse: 65 }
      }
    ]
  },
  {
    id: 'q38',
    stage: 6,
    type: 'choice',
    text: 'Вас вдвоём забросили на необитаемый остров на 30 дней: без связи, доставок и других людей. Что случится?',
    options: [
      {
        id: 'a',
        text: 'Это будет наш лучший отпуск: построим шалаш, будем ржать и сблизимся ещё сильнее.',
        metrics: { island: 96, vibe: 94, humor: 90 }
      },
      {
        id: 'b',
        text: 'Пару раз разругаемся из-за того, как разводить костёр, но в целом выживем отлично.',
        metrics: { island: 76, vibe: 75 }
      },
      {
        id: 'c',
        text: 'К десятому дню начнём бесить друг друга даже тем, как дышим.',
        metrics: { island: 36, irritation: 72, vibe: 42 }
      },
      {
        id: 'd',
        text: 'Поделим остров пополам на две зоны и построим границу из пальм.',
        metrics: { island: 14, toxicity: 82, irritation: 88 }
      }
    ]
  },
  {
    id: 'q39',
    stage: 6,
    type: 'choice',
    text: 'Обстоятельства развели вас по разным городам на 6 месяцев (отношения на расстоянии). Твой честный прогноз?',
    options: [
      {
        id: 'a',
        text: 'Выдержим легко: созвоны, посылки, доверие — разлука только усилит чувства.',
        metrics: { distance: 95, trust: 92 },
        traits: { cheatRisk: 8 }
      },
      {
        id: 'b',
        text: 'Будет тяжело и тоскливо, но ради нас обоих я точно дождусь.',
        metrics: { distance: 78, trust: 80 },
        traits: { cheatRisk: 18 }
      },
      {
        id: 'c',
        text: 'Ревность и недопонимания в чатах начнут съедать нас уже на втором месяце.',
        metrics: { distance: 35, trust: 40, toxicity: 62 },
        traits: { jealous: 80 }
      },
      {
        id: 'd',
        text: 'Отношения на расстоянии не для меня — скорее всего, мы отвыкнем друг от друга.',
        metrics: { distance: 15, trust: 35 },
        traits: { cheatRisk: 68 }
      }
    ]
  },
  {
    id: 'q40',
    stage: 6,
    type: 'choice',
    text: 'Ночь, 3:00, плачет младенец, вы оба не спали нормально уже неделю. Как проявится ваша пара?',
    options: [
      {
        id: 'a',
        text: 'Чёткие смены и взаимная забота: «Ложись, ты устал(а), я подежурю до утра».',
        metrics: { child: 96, routine: 90, trust: 90 },
        flag: { type: 'green', label: 'Надёжная опора в условиях стресса и недосыпа' }
      },
      {
        id: 'b',
        text: 'Будем как зомби и немного огрызаться, но быстро прощать друг другу усталость.',
        metrics: { child: 76, routine: 74 }
      },
      {
        id: 'c',
        text: 'Начнётся подсчёт очков: «Я вставал(а) три раза, а ты только один!»',
        metrics: { child: 38, irritation: 75, toxicity: 65 },
        traits: { dushnila: 75 }
      },
      {
        id: 'd',
        text: 'Оба сорвёмся на крик — постоянный недосып и ответственность разрушат наш покой.',
        metrics: { child: 18, toxicity: 82, irritation: 88 }
      }
    ]
  },
  {
    id: 'q41',
    stage: 6,
    type: 'choice',
    text: 'Как часто за последние полгода в твоей голове мелькала мысль: «А может, с другим человеком мне было бы проще?»',
    options: [
      {
        id: 'a',
        text: 'Ни разу — мне никто другой не нужен.',
        metrics: { trust: 92, values: 92, irritation: 10 },
        traits: { cheatRisk: 5 },
        flag: { type: 'green', label: 'Полная эмоциональная преданность без сомнений' }
      },
      {
        id: 'b',
        text: 'Пару раз на эмоциях после сильной ссоры, но быстро отпускало.',
        metrics: { irritation: 42, values: 70 },
        traits: { cheatRisk: 25 }
      },
      {
        id: 'c',
        text: 'Периодически думаю об этом, когда мы снова не слышим друг друга.',
        metrics: { irritation: 74, values: 42, vibe: 42 },
        traits: { cheatRisk: 60 }
      },
      {
        id: 'd',
        text: 'Довольно часто — ловлю себя на том, что сравниваю партнёра с другими.',
        metrics: { irritation: 92, values: 20, vibe: 22, trust: 25 },
        traits: { cheatRisk: 88 },
        flag: { type: 'red', label: 'Часто сомневается в выборе партнёра и сравнивает с другими' }
      }
    ]
  },
  {
    id: 'q42',
    stage: 6,
    type: 'scale',
    text: 'Насколько ты готов(а) реально менять свои неудобные привычки ради счастья и спокойствия партнёра?',
    minLabel: 'Пусть принимает таким(ой), какой я есть',
    maxLabel: 'Готов(а) расти и подстраиваться ради нас',
    scaleMap: {
      routine: 'direct',
      values: 'direct',
      toxicity: 'inverse_soft',
      dushnila: 'inverse_soft'
    }
  },

  // ===================================================================
  // ЭТАП 7: ЧЕСТНЫЙ РЕНТГЕН ПАРТНЁРА (Q43–Q48)
  // ===================================================================
  {
    id: 'q43',
    stage: 7,
    type: 'choice',
    text: 'Раунд баттла: кто из вас объективно больший «душнила» (поучает, поправляет, занудствует по мелочам)?',
    options: [
      { id: 'me', text: 'Ладно, каюсь — главный душнила тут я 🤓', traits: { dushnila: 92 } },
      { id: 'partner', text: '100% партнёр — иногда хочется открыть форточку!', traits: { dushnila: 18, partnerDushnila: 92 } },
      { id: 'both', text: 'Мы оба можем задушить так, что нечем дышать.', traits: { dushnila: 72, partnerDushnila: 72 } },
      { id: 'none', text: 'Никто — у нас лёгкое и свежее общение.', metrics: { vibe: 88, humor: 84 }, traits: { dushnila: 10, partnerDushnila: 10 } }
    ]
  },
  {
    id: 'q44',
    stage: 7,
    type: 'choice',
    text: 'Раунд баттла: кто из вас главная «драма-квин» (накручивает сценарии в голове и делает из мухи сериал Netflix)?',
    options: [
      { id: 'me', text: 'Оскар за драму точно мой 🎭', traits: { dramaQueen: 95 } },
      { id: 'partner', text: 'Однозначно партнёр — сценарист триллеров 80-го уровня!', traits: { dramaQueen: 20, partnerDrama: 95 } },
      { id: 'both', text: 'Мы оба снимаем бразильский сериал по любому поводу.', metrics: { toxicity: 55 }, traits: { dramaQueen: 75, partnerDrama: 75 } },
      { id: 'none', text: 'Мы оба максимально спокойные и адекватные.', metrics: { toxicity: 15, vibe: 86 }, traits: { dramaQueen: 12, partnerDrama: 12 } }
    ]
  },
  {
    id: 'q45',
    stage: 7,
    type: 'multi',
    maxSelect: 3,
    customKey: 'annoyances',
    text: 'Выбери до 3 вещей, которые раздражают тебя в партнёре больше всего:',
    hint: 'Партнёр увидит это в блоке «Что партнёра раздражает в тебе больше всего» — будь честным(ой), но без злости.',
    options: [
      { id: 'phone', text: 'Постоянно залипает в телефоне, когда мы проводим время вместе' },
      { id: 'stubborn', text: 'Упрямство — почти невозможно убедить признать свою неправоту' },
      { id: 'silence', text: 'Закрывается, копит обиду и молчит вместо того, чтобы поговорить' },
      { id: 'jealousy', text: 'Лишняя ревность, проверки и недоверие на ровном месте' },
      { id: 'mess', text: 'Бытовая небрежность, разбросанные вещи и откладывание дел на потом' },
      { id: 'temper', text: 'Вспыльчивость — заводится с пол-оборота из-за ерунды' },
      { id: 'late', text: 'Вечные опоздания, несобранность и срыв планов в последний момент' },
      { id: 'romance', text: 'Мало инициативы, романтики и спонтанных знаков внимания' },
      { id: 'criticism', text: 'Любовь поучать, критиковать и указывать, как «надо правильно»' }
    ]
  },
  {
    id: 'q46',
    stage: 7,
    type: 'multi',
    maxSelect: 3,
    customKey: 'loveReasons',
    text: 'Самый тёплый вопрос: выбери до 3 главных причин, за что ты больше всего любишь и ценишь партнёра:',
    hint: 'Это попадёт в самый эмоциональный блок отчёта — выберем то, что согреет сердце.',
    options: [
      { id: 'safe', text: 'Рядом с ним/ней я чувствую абсолютную безопасность и могу быть собой' },
      { id: 'humor', text: 'Безумное чувство юмора — только этот человек умеет так меня смешить' },
      { id: 'care', text: 'Искренняя забота в мелочах, теплота и готовность всегда поддержать' },
      { id: 'passion', text: 'Бешеная химия, притяжение и то, как на меня смотрят эти глаза' },
      { id: 'smart', text: 'Ум, глубина, амбиции и то, как интересно говорить обо всём на свете' },
      { id: 'loyalty', text: 'Преданность и ощущение, что мы настоящая команда против всего мира' },
      { id: 'energy', text: 'Невероятная энергия и вайб, с которым каждый день становится ярче' },
      { id: 'kindness', text: 'Доброе сердце, нежность и умение прощать мои несовершенства' }
    ]
  },
  {
    id: 'q47',
    stage: 7,
    type: 'choice',
    customKey: 'dateNeed',
    text: 'Чего вашим отношениям не хватает сильнее всего прямо сейчас?',
    options: [
      { id: 'deep_talk', text: 'Честных разговоров по душам без телефонов, масок и обид.' },
      { id: 'passion', text: 'Нового огня, флирта, адреналина и яркой романтики, как в начале.' },
      { id: 'fun', text: 'Лёгкости, безбашенного веселья и отдыха от взрослой серьёзности.' },
      { id: 'teamwork', text: 'Ощущения, что мы снова одна команда и вместе решаем общие задачи.' }
    ]
  },
  {
    id: 'q48',
    stage: 7,
    type: 'scale',
    text: 'Финальный вопрос: если бы сегодня можно было отмотать время назад, ты бы снова выбрал(а) этого человека?',
    minLabel: 'Честно — сильно сомневаюсь',
    maxLabel: 'Без единой секунды раздумий — ДА!',
    scaleMap: {
      values: 'direct',
      trust: 'direct',
      vibe: 'direct',
      fadePassion: 'direct_soft'
    }
  }
];