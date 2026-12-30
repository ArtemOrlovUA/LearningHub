import type { Lang } from '@/app/i18n';

/** Question and answer. */
type Pair = [string, string];

export interface LandingText {
  h1: string;
  sub: string;
  start: string;
  hint: string;
  demoT: string;
  demoP: string;
  bare: string;
  editT: string;
  editP: string;
  priceT: string;
  prev: string;
  next: string;
  pileP: string;
  fcMonth: string;
  qMonth: string;
  faqT: string;
  endT: string;
  endPh: string;
  endP: string;
  endB: string;
  foot: string;
  earthT: string;
  earthP: string;
  topicL: string;
  topics: string;
  halt: string;
  fly: string;
  free: string;
  /** Text behind the first screen. `[word:3]` opens card 3 of `wallCards` when the light finds it. */
  wall: string;
  wallCards: Pair[];
  /** `[words:1]` in the text is where question 1 came from. */
  samples: { name: string; kind: string; text: string; qa: Pair[] }[];
  topicList: { name: string; cards: { question: string; answer: string; place: string }[] }[];
  rewrite: Pair[];
  faq: Pair[];
}

export const landing: Record<Lang, LandingText> = {
  uk: {
    h1: 'Будь-який текст стає картками й тестом',
    sub: 'Встав нотатки, статтю чи PDF. LearningHub вибере головне, поставить питання й покаже, що ти запам’ятав.',
    start: 'Почати безкоштовно',
    hint: '120 карток і 15 тестів щомісяця без оплати',
    demoT: 'Даєш матеріал, отримуєш питання',
    demoP: 'Обери приклад і відкрий картки, які з нього вийшли.',
    bare: 'Готового тексту немає. Досить назвати тему, і ШІ сам підбере основні питання.',
    editT: 'Картку можна переписати під себе',
    editP:
      'Постав своє питання, і ШІ напише відповідь. Або впиши її сам. Витягни одну з цих карток.',
    priceT: '120 карток на місяць безкоштовно. Pro, якщо потрібно більше',
    prev: 'Попереднє питання',
    next: 'Наступне питання',
    pileP: 'Скільки аркушів у стосі, стільки карток і тестів ти отримаєш за місяць.',
    fcMonth: 'карток на місяць',
    qMonth: 'тестів на місяць',
    faqT: 'Питання про LearningHub',
    endT: 'Спробуй на своєму тексті',
    endPh: 'Встав текст або напиши тему',
    endP: 'PDF можна додати на наступному кроці. Вхід через Google.',
    endB: 'Створити картки',
    foot: 'Некомерційний проєкт Артема Орлова',
    earthT: 'Немає конспекту? Просто назви тему',
    earthP:
      'Шукати статті не потрібно. ШІ сам підбере до 15 питань, схожих на екзаменаційні, і одразу напише відповіді. З теми можна зробити й тест.',
    topicL: 'Напиши свою тему',
    topics: 'Приклади тем',
    halt: 'Зупинити приклади',
    fly: 'Показувати приклади',
    free: 'Безкоштовно',
    wall: 'Еспресо готують під тиском близько [9 бар:1], а порція витікає в чашку менш ніж за пів хвилини. Надто грубий помел дає водянистий смак, надто дрібний додає гіркоти. Межу, з-за якої не повертається навіть світло, називають [горизонтом подій:0]. Поруч із чорною дірою час для далекого спостерігача сповільнюється. Найсильніша фігура на шахівниці, [ферзь:2], ходить на будь-яку кількість клітин по прямій і по діагоналі. Першу довгограйну платівку на 33 оберти показали в [1948:3] році, і на один бік умістилося понад двадцять хвилин музики. Найвища вершина України, [Говерла:4], піднімається на 2061 метр. Узимку без кішок і досвіду туди краще не йти. Бурдж-Халіфа в Дубаї має висоту [828 метрів:5], і захід сонця з верхніх поверхів видно на кілька хвилин довше, ніж із землі. У спокої серце дорослої людини робить [60–100 ударів:6] на хвилину, а в тренованих бігунів буває повільнішим. За технікою помодоро працюють [25 хвилин:7], потім роблять коротку перерву. Чотири такі відрізки, і час відпочити довше.',
    wallCards: [
      [
        'Чому з чорної діри не повертається навіть світло?',
        'За горизонтом подій тяжіння таке сильне, що втекти можна було б лише швидше за світло. А це неможливо.',
      ],
      [
        'Навіщо еспресо тиск 9 бар?',
        'За пів хвилини він проганяє воду крізь щільну каву, витягує з неї олії та створює крема.',
      ],
      [
        'Чому ферзь найсильніша фігура?',
        'Ходить і як тура, і як слон. З центру порожньої дошки б’є 27 полів із 63.',
      ],
      [
        'Що змінила довгограйна платівка 1948 року?',
        'На бік уміщалося понад 20 хвилин замість 3⁠–⁠5, і музиканти почали записувати цілі альбоми.',
      ],
      [
        'Чому взимку на Говерлу не варто йти без досвіду?',
        'На висоті 2061 м туман і вітер приходять швидко, а схили вкриті льодом. Потрібні кішки й запасний маршрут.',
      ],
      [
        'Чому на Бурдж-Халіфі захід сонця довший?',
        'Із верхніх поверхів видно далі за горизонт, тому сонце там сідає на кілька хвилин пізніше, ніж біля підніжжя.',
      ],
      [
        'Чому в бігунів пульс у спокої нижчий?',
        'Треноване серце виштовхує більше крові за один удар. Йому досить 40⁠–⁠60 ударів замість звичних 60⁠–⁠100.',
      ],
      [
        'Як працює техніка помодоро?',
        '25 хвилин працюєш над однією справою, 5 хвилин відпочиваєш. Після чотирьох кіл перерва довша, 15⁠–⁠30 хвилин.',
      ],
    ],
    samples: [
      {
        name: 'Перша допомога',
        kind: 'PDF, 12 сторінок',
        text: 'Людина не реагує й не дихає нормально? Виклич 103 і натискай на центр грудної клітки. Темп [100–120 натискань:0] на хвилину: так кров доходить до мозку, а серце встигає наповнитися. Глибина для дорослого [5–6 см:1], і щоразу дай грудній клітці піднятися. Якщо вмієш робити штучне дихання, чергуй [30 натискань і 2 вдихи:2]. Опік охолоджуй проточною водою [20 хвилин:3]. Лід може ще більше пошкодити шкіру, а олія затримує тепло.',
        qa: [
          [
            'З якою частотою натискати на грудну клітку і чому?',
            '100⁠–⁠120 разів на хвилину. У такому темпі кров доходить до мозку, а серце встигає наповнитися між натисканнями.',
          ],
          [
            'На яку глибину натискати дорослому?',
            'На 5⁠–⁠6 см у центрі грудної клітки. Після кожного натискання дай їй повністю піднятися.',
          ],
          [
            'Чи обов’язково робити штучне дихання?',
            'Ні. Якщо вмієш, чергуй 30 натискань і 2 вдихи. Якщо не вмієш, натискай без перерв до приїзду швидкої.',
          ],
          [
            'Як правильно охолодити опік?',
            'Тримай 20 хвилин під прохолодною проточною водою. Без льоду й олії: лід травмує шкіру, а олія затримує тепло.',
          ],
        ],
      },
      {
        name: 'Чому ми погано спимо',
        kind: 'Стаття, вставлений текст',
        text: 'Дорослій людині потрібно щонайменше [7 годин:0] сну, це чотири або п’ять повних циклів. Кожен триває приблизно [90 хвилин:1]: легкий сон переходить у глибокий, коли тіло відновлюється, а потім у швидкий, із яскравими снами. Увечері зростає рівень [мелатоніну:2], який підказує тілу, що настала ніч. Яскраве світло екрана його стримує. Кофеїн виводиться повільно: через [5 годин:3] у крові ще лишається половина.',
        qa: [
          [
            'Чому дорослому мало 5⁠–⁠6 годин сну?',
            'За цей час минає лише три або чотири цикли. Потрібно щонайменше 7 годин, тобто чотири або п’ять повних циклів.',
          ],
          [
            'Що відбувається за один цикл сну?',
            'За 90 хвилин легкий сон переходить у глибокий, коли тіло відновлюється, а потім у швидкий, із яскравими снами.',
          ],
          [
            'Чому телефон перед сном заважає заснути?',
            'Яскраве світло стримує мелатонін, гормон, який підказує тілу, що настала ніч. Тому сонливість приходить пізніше.',
          ],
          [
            'До котрої години краще пити каву?',
            'До обіду. Через 5 годин у крові ще лишається половина кофеїну, тож кава о 17:00 діє й о 22:00.',
          ],
        ],
      },
      {
        name: 'Іпотека',
        kind: 'Лише тема, без тексту',
        text: '',
        qa: [
          [
            'Чим ануїтетний платіж відрізняється від класичного?',
            'Ануїтетний щомісяця однаковий, тому легше планувати витрати. Класичний спочатку більший, зате спадає, і загальна переплата менша.',
          ],
          [
            'Навіщо потрібен перший внесок?',
            'Це частина ціни, яку платиш сам. Що він більший, то менший кредит і відсотки, а банк охочіше погодить заявку.',
          ],
          [
            'Чому реальна річна ставка вища за рекламну?',
            'Вона враховує не лише відсотки, а й комісії, страхування та оцінку житла. Саме за нею варто порівнювати банки.',
          ],
          [
            'Що буде, якщо перестати платити?',
            'Спочатку пеня й зіпсована кредитна історія. Далі банк може забрати житло, бо воно в заставі. Краще одразу попросити про реструктуризацію.',
          ],
        ],
      },
    ],
    topicList: [
      {
        name: 'Вулкани',
        cards: [
          {
            question: 'Чому Помпеї так добре збереглися?',
            answer:
              'У 79 році Везувій засипав місто шаром попелу й пемзи завтовшки 4⁠–⁠6 м. Під ним уціліли будинки, фрески й навіть хліб у печах.',
            place: 'Італія',
          },
          {
            question: 'Чому на Кіліманджаро лежить сніг, якщо поруч екватор?',
            answer:
              'Через висоту 5895 м. З кожним кілометром угору стає приблизно на 6 °C холодніше, тож на вершині мороз майже весь рік.',
            place: 'Танзанія',
          },
          {
            question: 'Чому в Ісландії так багато вулканів?',
            answer:
              'Острів стоїть на стику двох плит, які розходяться на 2 см за рік. Знизу піднімається гаряча мантія, і магма легко знаходить вихід.',
            place: 'Ісландія',
          },
        ],
      },
      {
        name: 'Стародавні цивілізації',
        cards: [
          {
            question: 'Навіщо в гробниці тисячі глиняних воїнів?',
            answer:
              'Теракотова армія мала охороняти після смерті Цінь Шихуана, першого імператора Китаю. Воїнів близько 8000, і в кожного своє обличчя.',
            place: 'Сіань, Китай',
          },
          {
            question: 'Чому в годині 60 хвилин?',
            answer:
              'У Вавилоні лічили шістдесятками: число 60 ділиться на 2, 3, 4, 5 і 6 без остачі. Цей поділ перейняли грецькі астрономи, а від них і ми.',
            place: 'Вавилон, Ірак',
          },
          {
            question: 'Як піраміду Хеопса звели без кранів?',
            answer:
              'Блоки вагою 2⁠–⁠3 тонни тягли саньми по насипах. Працювали не раби, а наймані бригади: їх годували, лікували й ховали поруч із пірамідою.',
            place: 'Гіза, Єгипет',
          },
        ],
      },
      {
        name: 'Світовий океан',
        cards: [
          {
            question: 'Чому Мауна-Кеа вища за Еверест?',
            answer:
              'Якщо рахувати від підніжжя. Воно лежить на дні океану, і звідти до вершини понад 10 км. Над водою видно лише 4207 м.',
            place: 'Гаваї',
          },
          {
            question: 'Який тиск на дні Маріанської западини?',
            answer:
              'Понад тонна на кожен квадратний сантиметр, бо зверху майже 11 км води. Та навіть там живуть рачки й бактерії.',
            place: 'Маріанська западина',
          },
          {
            question: 'Чому білішають корали?',
            answer:
              'Корал живе в парі з водоростями: вони дають йому колір і до 90 % їжі. У надто теплій воді він їх виганяє, біліє й може загинути з голоду.',
            place: 'Великий Бар’єрний риф',
          },
        ],
      },
      {
        name: 'Географічні відкриття',
        cards: [
          {
            question: 'Чому Колумб назвав місцевих індіанцями?',
            answer:
              'У 1492 році він висадився на Багамах, але вважав, що доплив до Індії західним шляхом. Помилка залишилася в назві на століття.',
            place: 'Багами',
          },
          {
            question: 'Навіщо португальці шукали шлях навколо Африки?',
            answer:
              'Щоб везти прянощі з Індії без посередників. Діаш обійшов південь Африки в 1488 році, а да Гама дістався Індії через десять років.',
            place: 'Мис Доброї Надії',
          },
          {
            question: 'Що довела експедиція Магеллана?',
            answer:
              'Що Землю можна обійти морем. У 1520 році він знайшов протоку до Тихого океану, а коло замкнув один корабель із п’яти, вже без Магеллана.',
            place: 'Магелланова протока',
          },
        ],
      },
    ],
    rewrite: [
      [
        'Чому кава ввечері заважає заснути?',
        'Кофеїн блокує рецептори аденозину, речовини, від якої хочеться спати. Приблизно через 5 годин у крові ще лишається половина випитого, тому кава о шостій вечора діє й об одинадцятій.',
      ],
      [
        'Чому сни так швидко забуваються?',
        'Під час швидкого сну мозок слабко закріплює нові спогади. Найлегше згадати сон, якщо прокинутися просто посеред нього й одразу його записати.',
      ],
      [
        'Чи можна відіспатися на вихідних?',
        'Лише частково. Довший сон зменшує втому, але увага відновлюється повільніше. А якщо в неділю встати пізно, увечері буде важче заснути.',
      ],
    ],
    faq: [
      [
        'Скільки тексту можна вставити?',
        'До 250 000 символів разом із PDF. Це приблизно 140 сторінок.',
      ],
      [
        'Якою мовою будуть картки?',
        'Тією самою, що й текст. З української статті вийдуть українські картки.',
      ],
      [
        'Чи треба щось встановлювати?',
        'Ні. LearningHub працює в браузері на телефоні, планшеті й комп’ютері.',
      ],
      [
        'Де шукати створене?',
        'У розділах «Мої картки» та «Мої тести». Тест можна перейменувати, а зайве видалити.',
      ],
      [
        'Чи помиляється ШІ?',
        'Буває. Тому кожну картку можна виправити, а важливе краще звірити з джерелом.',
      ],
      [
        'Що буде з моїм текстом?',
        'Його обробляє Gemini API від Google. Google може використовувати ці дані для покращення сервісу, тому не вставляй нічого таємного.',
      ],
    ],
  },
  en: {
    h1: 'Any text becomes flashcards and a quiz',
    sub: 'Paste notes, an article or a PDF. LearningHub picks what matters, asks the questions and shows what you remember.',
    start: 'Start for free',
    hint: '120 flashcards and 15 quizzes every month at no cost',
    demoT: 'Give it material, get questions',
    demoP: 'Pick an example and open the cards that came out of it.',
    bare: 'There is no text here. Name a topic and the AI picks the main questions itself.',
    editT: 'Rewrite any card to suit you',
    editP:
      'Ask your own question and the AI writes the answer. Or type it yourself. Pull out one of these cards.',
    priceT: '120 flashcards a month for free. Pro when you need more',
    prev: 'Previous question',
    next: 'Next question',
    pileP: 'Every sheet in a pile is one flashcard or one quiz you get in a month.',
    fcMonth: 'flashcards a month',
    qMonth: 'quizzes a month',
    faqT: 'Questions about LearningHub',
    endT: 'Try it on your own text',
    endPh: 'Paste text or type a topic',
    endP: 'You can add a PDF in the next step. Sign in with Google.',
    endB: 'Generate flashcards',
    foot: 'Non-commercial project by Artem Orlov',
    earthT: 'No notes? Just name the topic',
    earthP:
      'You don’t need to hunt for articles. The AI picks up to 15 exam-style questions and writes the answers right away. A topic can become a quiz too.',
    topicL: 'Type your own topic',
    topics: 'Example topics',
    halt: 'Pause the examples',
    fly: 'Play the examples',
    free: 'Free',
    wall: 'Espresso is brewed at a pressure of about [9 bar:1], and the shot runs into the cup in under half a minute. Too coarse a grind makes it watery, too fine a grind adds bitterness. The boundary from which not even light returns is called the [event horizon:0]. Near a black hole, time slows down for a distant observer. The strongest piece on the chessboard, the [queen:2], moves any number of squares in a straight line or diagonally. The first long-playing record at 33 rpm was presented in [1948:3], and one side held more than twenty minutes of music. The highest peak in Ukraine, [Hoverla:4], rises to 2,061 metres. In winter it is no place to go without crampons and experience. The Burj Khalifa in Dubai is [828 metres:5] tall, and from its upper floors the sunset lasts a few minutes longer than on the ground. At rest an adult heart makes [60–100 beats:6] a minute, and in trained runners it can be slower. With the pomodoro technique you work for [25 minutes:7], then take a short break. After four of these it is time for a longer rest.',
    wallCards: [
      [
        'Why can’t even light come back from a black hole?',
        'Past the event horizon gravity is so strong that you would have to outrun light to escape. Nothing can.',
      ],
      [
        'Why does espresso need 9 bar of pressure?',
        'In half a minute it pushes water through tightly packed coffee, draws out the oils and creates the crema.',
      ],
      [
        'Why is the queen the strongest piece?',
        'She moves like a rook and a bishop. From the centre of an empty board she attacks 27 of 63 squares.',
      ],
      [
        'What did the 1948 long-playing record change?',
        'One side held over 20 minutes instead of 3⁠–⁠5, so musicians began to record whole albums.',
      ],
      [
        'Why is Hoverla in winter not for beginners?',
        'At 2,061 m fog and wind arrive fast and the slopes are icy. You need crampons and a backup route.',
      ],
      [
        'Why does the sunset last longer on the Burj Khalifa?',
        'From the upper floors you see farther past the horizon, so the sun sets a few minutes later than on the ground.',
      ],
      [
        'Why do runners have a lower resting heart rate?',
        'A trained heart pumps more blood with each beat. It needs 40⁠–⁠60 beats instead of the usual 60⁠–⁠100.',
      ],
      [
        'How does the pomodoro technique work?',
        'Work on one task for 25 minutes, rest for 5. After four rounds take a longer break of 15⁠–⁠30 minutes.',
      ],
    ],
    samples: [
      {
        name: 'First aid',
        kind: 'PDF, 12 pages',
        text: 'The person does not respond and is not breathing normally? Call an ambulance and press on the centre of the chest. At a pace of [100–120 compressions:0] a minute blood reaches the brain and the heart has time to refill. The depth for an adult is [5–6 cm:1], and let the chest rise each time. If you are trained in rescue breaths, alternate [30 compressions and 2 breaths:2]. Cool a burn under running water for [20 minutes:3]. Ice can damage the skin further, and oil traps the heat.',
        qa: [
          [
            'How fast should chest compressions be, and why?',
            '100⁠–⁠120 a minute. At this pace blood reaches the brain and the heart has time to refill between compressions.',
          ],
          [
            'How deep should you press on an adult?',
            '5⁠–⁠6 cm, in the centre of the chest. Let the chest rise fully after every compression.',
          ],
          [
            'Do you have to give rescue breaths?',
            'No. If you are trained, alternate 30 compressions and 2 breaths. If not, keep pressing without a break until the ambulance arrives.',
          ],
          [
            'What is the right way to cool a burn?',
            'Hold it under cool running water for 20 minutes. No ice and no oil: ice injures the skin, and oil traps the heat.',
          ],
        ],
      },
      {
        name: 'Why we sleep badly',
        kind: 'Article, pasted text',
        text: 'An adult needs at least [7 hours:0] of sleep, which is four or five full cycles. Each lasts about [90 minutes:1]: light sleep turns into deep sleep, when the body recovers, and then into REM sleep with vivid dreams. In the evening the level of [melatonin:2] rises and tells the body that night has come. Bright light from a screen holds it back. Caffeine leaves slowly: after [5 hours:3] half of it is still in your blood.',
        qa: [
          [
            'Why are 5⁠–⁠6 hours of sleep not enough for an adult?',
            'They fit only three or four cycles. An adult needs at least 7 hours, which is four or five full ones.',
          ],
          [
            'What happens during one sleep cycle?',
            'In 90 minutes light sleep turns into deep sleep, when the body recovers, and then into REM sleep with vivid dreams.',
          ],
          [
            'Why does a phone in bed keep you awake?',
            'Bright light holds back melatonin, the hormone that tells the body night has come. So you get sleepy later.',
          ],
          [
            'How late in the day can you drink coffee?',
            'Better stop at noon. After 5 hours half the caffeine is still in your blood, so a coffee at 5 pm is still working at 10 pm.',
          ],
        ],
      },
      {
        name: 'Mortgages',
        kind: 'Just a topic, no text',
        text: '',
        qa: [
          [
            'What is the difference between a fixed-rate and a variable-rate mortgage?',
            'A fixed rate stays the same for an agreed period, so payments are easy to plan. A variable rate often starts lower but can rise.',
          ],
          [
            'Why do you need a down payment?',
            'It is the part of the price you pay yourself. The bigger it is, the smaller the loan and the interest, and the easier the approval.',
          ],
          [
            'Why is the APR higher than the advertised rate?',
            'It includes fees and other mandatory costs, not only interest. That makes it the right number for comparing banks.',
          ],
          [
            'What happens if you stop paying?',
            'First come late fees and a damaged credit score. Then the bank can take the home that secures the loan. Ask for new terms early.',
          ],
        ],
      },
    ],
    topicList: [
      {
        name: 'Volcanoes',
        cards: [
          {
            question: 'Why is Pompeii so well preserved?',
            answer:
              'In the year 79 Vesuvius buried the town under 4⁠–⁠6 m of ash and pumice. Houses, frescoes and even bread in the ovens survived beneath it.',
            place: 'Italy',
          },
          {
            question: 'Why is there snow on Kilimanjaro, so close to the equator?',
            answer:
              'Because of its height, 5,895 m. The air gets about 6 °C colder with every kilometre up, so the summit stays below freezing most of the year.',
            place: 'Tanzania',
          },
          {
            question: 'Why does Iceland have so many volcanoes?',
            answer:
              'It sits where two plates drift apart by 2 cm a year. Hot mantle rises from below, so magma easily finds a way out.',
            place: 'Iceland',
          },
        ],
      },
      {
        name: 'Ancient civilizations',
        cards: [
          {
            question: 'Why does one tomb hold thousands of clay soldiers?',
            answer:
              'The Terracotta Army was made to guard Qin Shi Huang, the first emperor of China, after death. There are about 8,000 of them, each with its own face.',
            place: 'Xi’an, China',
          },
          {
            question: 'Why does an hour have 60 minutes?',
            answer:
              'Babylon counted in sixties, because 60 divides evenly by 2, 3, 4, 5 and 6. Greek astronomers borrowed the system, and we got it from them.',
            place: 'Babylon, Iraq',
          },
          {
            question: 'How was the Great Pyramid built without cranes?',
            answer:
              'Blocks of 2⁠–⁠3 tonnes were hauled on sledges up ramps. The builders were paid crews, not slaves: they were fed, treated and buried beside the pyramid.',
            place: 'Giza, Egypt',
          },
        ],
      },
      {
        name: 'The world ocean',
        cards: [
          {
            question: 'Why is Mauna Kea taller than Everest?',
            answer:
              'It is, if you measure from the base. That lies on the ocean floor, more than 10 km below the summit. Only 4,207 m show above the water.',
            place: 'Hawaii',
          },
          {
            question: 'What is the pressure at the bottom of the Mariana Trench?',
            answer:
              'Over a tonne on every square centimetre, because almost 11 km of water press from above. Even so, small crustaceans and bacteria live there.',
            place: 'Mariana Trench',
          },
          {
            question: 'Why do corals turn white?',
            answer:
              'A coral lives with algae that give it colour and up to 90% of its food. In water that is too warm it expels them, turns white and may starve.',
            place: 'Great Barrier Reef',
          },
        ],
      },
      {
        name: 'Great explorers',
        cards: [
          {
            question: 'Why did Columbus call the people he met Indians?',
            answer:
              'In 1492 he landed in the Bahamas but believed he had reached the Indies by sailing west. The mistake stayed in the name for centuries.',
            place: 'The Bahamas',
          },
          {
            question: 'Why did Portugal look for a route around Africa?',
            answer:
              'To bring spices from India without middlemen. Dias rounded southern Africa in 1488, and da Gama reached India ten years later.',
            place: 'Cape of Good Hope',
          },
          {
            question: 'What did Magellan’s expedition prove?',
            answer:
              'That you can sail around the Earth. He found the strait to the Pacific in 1520, but only one ship of five closed the circle, without him.',
            place: 'Strait of Magellan',
          },
        ],
      },
    ],
    rewrite: [
      [
        'Why does evening coffee keep you awake?',
        'Caffeine blocks the receptors for adenosine, the substance that makes you sleepy. After about 5 hours half of it is still in your blood, so a coffee at six is still working at eleven.',
      ],
      [
        'Why are dreams forgotten so quickly?',
        'During REM sleep the brain is poor at storing new memories. A dream is easiest to recall if you wake up in the middle of it and write it down at once.',
      ],
      [
        'Can you catch up on sleep at the weekend?',
        'Only in part. Sleeping longer eases tiredness, but attention recovers more slowly. And if you get up late on Sunday, falling asleep that night is harder.',
      ],
    ],
    faq: [
      [
        'How much text fits in one go?',
        'Up to 250,000 characters, PDFs included. That is roughly 140 pages.',
      ],
      [
        'What language will the cards be in?',
        'The same as your text. A Ukrainian article gives Ukrainian cards.',
      ],
      [
        'Do I need to install anything?',
        'No. LearningHub runs in the browser on a phone, tablet or computer.',
      ],
      [
        'Where do I find what I made?',
        'In My flashcards and My quizzes. You can rename a quiz and delete what you no longer need.',
      ],
      [
        'Does the AI make mistakes?',
        'Sometimes. That is why every card can be edited, and anything important is worth checking against the source.',
      ],
      [
        'What happens to my text?',
        'It is processed by the Gemini API from Google. Google may use this data to improve the service, so do not paste anything secret.',
      ],
    ],
  },
};

/** Where on Earth every topic of `topicList` happened: [latitude, longitude] for each of its cards. */
export const PLACES = [
  [
    [40.82, 14.43],
    [-3.07, 37.35],
    [64.4, -17.3],
  ],
  [
    [34.38, 109.28],
    [32.54, 44.42],
    [29.98, 31.13],
  ],
  [
    [19.82, -155.47],
    [11.35, 142.2],
    [-18.3, 147.7],
  ],
  [
    [24.05, -74.53],
    [-34.36, 18.47],
    [-53.5, -70.5],
  ],
];

/** Where the globe looks for every topic. */
export const VIEWS = [
  [27, 12],
  [20, 70],
  [2, 176],
  [-12, -26],
];
