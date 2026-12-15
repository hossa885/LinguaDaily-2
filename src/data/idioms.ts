export interface IdiomEntry {
  text: string;
  meaning: string;
}

export interface Idiom {
  text: string;
  meaning: string;
  de: IdiomEntry;
  ar: IdiomEntry;
}

export interface IdiomRecord {
  date: string;
  lang: string;
  text: string;
  meaning: string;
  tText: string;
  tMeaning: string;
}

export const ALL_IDIOMS: Idiom[] = [
  {
    text: 'Break the ice',
    meaning: 'To make people feel more relaxed when they first meet.',
    de: {
      text: 'Das Eis brechen',
      meaning: 'Eine angespannte oder zurückhaltende Stimmung beim ersten Kennenlernen auflockern.',
    },
    ar: {
      text: 'كسر الجليد',
      meaning: 'تخفيف التوتر وجعل الأجواء أكثر ألفة وراحة عند اللقاء الأول.',
    },
  },
  {
    text: 'Piece of cake',
    meaning: 'Something that is very easy to do.',
    de: {
      text: 'Ein Kinderspiel',
      meaning: 'Etwas, das sich völlig mühelos und sehr leicht erledigen lässt.',
    },
    ar: {
      text: 'سهل للغاية / أسهل من شرب الماء',
      meaning: 'أمر بسيط جداً ولا يتطلب جهداً كبيراً لإنجازه.',
    },
  },
  {
    text: 'Once in a blue moon',
    meaning: 'Something that happens very rarely.',
    de: {
      text: 'Alle Jubeljahre einmal',
      meaning: 'Etwas, das nur extrem selten vorkommt.',
    },
    ar: {
      text: 'في السَّنَة حَسَنة / نادراً جداً',
      meaning: 'أمر لا يحدث إلا في فترات متباعدة جداً وبشكل نادر.',
    },
  },
  {
    text: 'Hit the nail on the head',
    meaning: 'To describe exactly what is causing a problem.',
    de: {
      text: 'Den Nagel auf den Kopf treffen',
      meaning: 'Genau das Richtige sagen oder die Ursache eines Problems exakt benennen.',
    },
    ar: {
      text: 'أصاب كبد الحقيقة',
      meaning: 'وصف جوهر المشكلة أو قول الصواب بدقة تامة.',
    },
  },
  {
    text: 'Under the weather',
    meaning: 'Feeling slightly ill.',
    de: {
      text: 'Sich angeschlagen fühlen',
      meaning: 'Sich leicht kränklich, müde oder nicht ganz wohl fühlen.',
    },
    ar: {
      text: 'يشعر بتوعّك خفيف',
      meaning: 'الشعور ببعض التعب أو الإعياء الصحي الخفيف.',
    },
  },
  {
    text: 'Spill the beans',
    meaning: 'To reveal a secret by accident.',
    de: {
      text: 'Etwas ausplaudern',
      meaning: 'Ein Geheimnis aus Versehen verraten.',
    },
    ar: {
      text: 'أفشى السر دون قصد / بقّ البحصة',
      meaning: 'كشف سرّ أو معلومة مخفية عن طريق الخطأ أو التسرّع.',
    },
  },
  {
    text: 'Let the cat out of the bag',
    meaning: 'To tell a secret without meaning to.',
    de: {
      text: 'Die Katze aus dem Sack lassen',
      meaning: 'Ein Geheimnis oder eine Überraschung unbeabsichtigt verraten.',
    },
    ar: {
      text: 'كشف المستور / فضح السرّ',
      meaning: 'البوح بأمر سري أو مفاجأة دون قصد.',
    },
  },
  {
    text: 'Bite the bullet',
    meaning: 'To do something difficult or unpleasant that cannot be avoided.',
    de: {
      text: 'In den sauren Apfel beißen',
      meaning: 'Etwas Unangenehmes oder Schwieriges auf sich nehmen, weil es sich nicht vermeiden lässt.',
    },
    ar: {
      text: 'تجرّع الأمر المُـرّ',
      meaning: 'الإقدام على عمل صعب أو غير مريح لأنّه لا مفرّ منه.',
    },
  },
  {
    text: 'Cost an arm and a leg',
    meaning: 'To be very expensive.',
    de: {
      text: 'Ein Vermögen kosten',
      meaning: 'Extrem teuer sein.',
    },
    ar: {
      text: 'يكلف ثروة / غالي الثمن جداً',
      meaning: 'أن يكون سعر الشيء باهظاً ومرتفعاً للغاية.',
    },
  },
  {
    text: 'Break a leg',
    meaning: 'Good luck!',
    de: {
      text: 'Hals- und Beinbruch!',
      meaning: 'Viel Glück und Erfolg vor einem Auftritt oder einer Prüfung!',
    },
    ar: {
      text: 'حظاً موفقاً! / بالتوفيق',
      meaning: 'تمنّي النجاح والتوفيق لشخص قبل مهمة أو عرض مهم.',
    },
  },
  {
    text: 'The ball is in your court',
    meaning: 'It is your turn to make a decision or take action.',
    de: {
      text: 'Der Ball liegt bei dir',
      meaning: 'Jetzt bist du an der Reihe, eine Entscheidung zu treffen oder zu handeln.',
    },
    ar: {
      text: 'الكرة في ملعبك',
      meaning: 'حان دورك الآن لاتخاذ القرار أو القيام بالخطوة التالية.',
    },
  },
  {
    text: 'Better late than never',
    meaning: 'It is better to do something late than not at all.',
    de: {
      text: 'Besser spät als nie',
      meaning: 'Es ist besser, etwas verspätet zu tun, als es ganz zu lassen.',
    },
    ar: {
      text: 'أن تصل متأخراً خير من ألا تصل أبداً',
      meaning: 'القيام بأمر متأخراً أفضل من عدم فعله إطلاقاً.',
    },
  },
  {
    text: 'Actions speak louder than words',
    meaning: 'What you do matters more than what you say.',
    de: {
      text: 'Taten sagen mehr als Worte',
      meaning: 'Was man tatsächlich tut, zählt mehr als bloße Versprechen.',
    },
    ar: {
      text: 'الأفعال أبلغ من الأقوال',
      meaning: 'ما تفعله على أرض الواقع أهم بكثير مما تقوله بالكلام.',
    },
  },
  {
    text: 'Kill two birds with one stone',
    meaning: 'To solve two problems with a single action.',
    de: {
      text: 'Zwei Fliegen mit einer Klappe schlagen',
      meaning: 'Mit einer einzigen Handlung zwei Ziele gleichzeitig erreichen.',
    },
    ar: {
      text: 'ضرب عصفورين بحجر واحد',
      meaning: 'حلّ مشكلتين أو تحقيق هدفين بخطوة واحدة.',
    },
  },
  {
    text: 'Beat around the bush',
    meaning: 'To avoid talking about the main point.',
    de: {
      text: 'Um den heißen Brei herumreden',
      meaning: 'Ausweichend sprechen und den eigentlichen Punkt vermeiden.',
    },
    ar: {
      text: 'لفّ ودوران حول الموضوع',
      meaning: 'تجنّب الدخول في صلب الموضوع والتحدث بشكل غير مباشر.',
    },
  },
  {
    text: 'Call it a day',
    meaning: 'To stop working on something for the day.',
    de: {
      text: 'Feierabend machen',
      meaning: 'Die Arbeit für heute beenden.',
    },
    ar: {
      text: 'إنهاء العمل لهذا اليوم',
      meaning: 'التوقف عن العمل في مهمة ما والاكتفاء بما أُنجز اليوم.',
    },
  },
  {
    text: 'Get out of hand',
    meaning: 'To become difficult to control.',
    de: {
      text: 'Aus dem Ruder laufen',
      meaning: 'Außer Kontrolle geraten und schwer beherrschbar werden.',
    },
    ar: {
      text: 'خرج عن السيطرة',
      meaning: 'أصبح من الصعب ضبط الوضع أو التحكم به.',
    },
  },
  {
    text: 'Hit the sack',
    meaning: 'To go to bed.',
    de: {
      text: 'Sich aufs Ohr hauen',
      meaning: 'Schlafen gehen oder sich ins Bett legen.',
    },
    ar: {
      text: 'ذهب إلى الفراش / خلد إلى النوم',
      meaning: 'التوجّه للنوم بعد يوم طويل أو متعب.',
    },
  },
  {
    text: 'In the same boat',
    meaning: 'In the same difficult situation as others.',
    de: {
      text: 'Im selben Boot sitzen',
      meaning: 'Sich gemeinsam mit anderen in derselben schwierigen Lage befinden.',
    },
    ar: {
      text: 'في القارب نفسه',
      meaning: 'مواجهة الظروف الصعبة نفسها مع الآخرين.',
    },
  },
  {
    text: 'Jump on the bandwagon',
    meaning: 'To join something because it is popular.',
    de: {
      text: 'Auf den Zug aufspringen',
      meaning: 'Sich einem Trend anschließen, weil er gerade beliebt oder erfolgreich ist.',
    },
    ar: {
      text: 'ركب الموجة / انضمّ إلى الركب',
      meaning: 'اتباع أمر أو تقليده فقط لأنه شائع ورائج حالياً.',
    },
  },
  {
    text: 'Miss the boat',
    meaning: 'To miss an opportunity.',
    de: {
      text: 'Den Zug verpassen',
      meaning: 'Eine günstige Gelegenheit versäumen.',
    },
    ar: {
      text: 'فاته القطار',
      meaning: 'ضياع فرصة مهمة بسبب التأخر أو التردد.',
    },
  },
  {
    text: 'On the ball',
    meaning: 'Quick to understand and react to things.',
    de: {
      text: 'Auf Zack sein',
      meaning: 'Aufmerksam, wach und schnell im Verstehen und Reagieren sein.',
    },
    ar: {
      text: 'يقظ وسريع البديهة',
      meaning: 'القدرة على الفهم السريع والتصرف بانتباه وذكاء.',
    },
  },
  {
    text: "Pull someone's leg",
    meaning: 'To joke with someone by telling them something untrue.',
    de: {
      text: 'Jemanden auf den Arm nehmen',
      meaning: 'Mit jemandem scherzen und ihm im Spaß etwas Unwahres erzählen.',
    },
    ar: {
      text: 'يمزح مع شخص / يمازحه',
      meaning: 'مداعبة شخص بقول شيء غير حقيقي على سبيل المزاح.',
    },
  },
  {
    text: 'See eye to eye',
    meaning: 'To agree with someone completely.',
    de: {
      text: 'Einer Meinung sein',
      meaning: 'Mit jemandem in einer Sache völlig übereinstimmen.',
    },
    ar: {
      text: 'متفقان تماماً في الرأي',
      meaning: 'التوافق الكامل في وجهات النظر بين شخصين.',
    },
  },
  {
    text: 'The best of both worlds',
    meaning: 'To enjoy the advantages of two different things at once.',
    de: {
      text: 'Das Beste aus beiden Welten',
      meaning: 'Die Vorteile zweier verschiedener Möglichkeiten gleichzeitig genießen.',
    },
    ar: {
      text: 'الجمع بين الحسنيين',
      meaning: 'الاستفادة من مزايا أمرين مختلفين في الوقت نفسه.',
    },
  },
  {
    text: 'Throw in the towel',
    meaning: 'To give up.',
    de: {
      text: 'Das Handtuch werfen',
      meaning: 'Aufgeben und nicht mehr weiterkämpfen.',
    },
    ar: {
      text: 'ألقى المنديل / رفع الراية البيضاء',
      meaning: 'الاستسلام والتوقف عن المحاولة.',
    },
  },
  {
    text: 'Time flies',
    meaning: 'Time seems to pass very quickly.',
    de: {
      text: 'Die Zeit verfliegt',
      meaning: 'Die Zeit scheint besonders schnell zu vergehen.',
    },
    ar: {
      text: 'الوقت يمرّ كالبرق',
      meaning: 'الشعور بأن الوقت ينقضي بسرعة كبيرة.',
    },
  },
  {
    text: 'A blessing in disguise',
    meaning: 'Something that seems bad at first but turns out to be good.',
    de: {
      text: 'Glück im Unglück',
      meaning: 'Etwas, das anfangs schlecht wirkt, sich aber als Glücksfall herausstellt.',
    },
    ar: {
      text: 'رُبّ ضارّة نافعة',
      meaning: 'أمر يبدو سيئاً في ظاهره لكنه يحمل في طيّاته خيراً كبيراً.',
    },
  },
  {
    text: 'Every cloud has a silver lining',
    meaning: 'There is something good even in a bad situation.',
    de: {
      text: 'Jede Medaille hat auch eine gute Seite',
      meaning: 'Selbst in einer schwierigen Lage steckt noch etwas Positives.',
    },
    ar: {
      text: 'إنّ مع العسر يسراً / في كلّ محنة منحة',
      meaning: 'يوجد جانب مضيء أو خير حتى في أصعب المواقف.',
    },
  },
  {
    text: 'Speak of the devil',
    meaning: 'Said when the person you were just talking about appears.',
    de: {
      text: 'Wenn man vom Teufel spricht',
      meaning: 'Sagt man, wenn genau die Person erscheint, über die man gerade gesprochen hat.',
    },
    ar: {
      text: 'اذكر الغائب يظهر / ابن حلال عند ذكره',
      meaning: 'عبارة تُقال عندما يحضر فجأة الشخص الذي كنت تتحدث عنه للتو.',
    },
  },
  {
    text: 'A dime a dozen',
    meaning: 'Very common and easy to find.',
    de: {
      text: 'Wie Sand am Meer',
      meaning: 'Sehr gewöhnlich und überall leicht zu finden.',
    },
    ar: {
      text: 'متوفّر بكثرة / على قفا من يشيل',
      meaning: 'شيء شائع جداً ويسهل العثور عليه في كل مكان.',
    },
  },
  {
    text: 'Add insult to injury',
    meaning: 'To make a bad situation even worse.',
    de: {
      text: 'Öl ins Feuer gießen',
      meaning: 'Eine ohnehin schon schlimme Situation noch weiter verschlimmern.',
    },
    ar: {
      text: 'زاد الطين بلّة',
      meaning: 'جعل الوضع السيئ أكثر سوءاً وتعقيداً.',
    },
  },
  {
    text: 'Barking up the wrong tree',
    meaning: 'Looking for something in the wrong place.',
    de: {
      text: 'Auf dem Holzweg sein',
      meaning: 'An der falschen Stelle suchen oder völlig falsch liegen.',
    },
    ar: {
      text: 'يبحث في المكان الخطأ / طرق باباً خاطئاً',
      meaning: 'البحث عن الحل أو السبب في الاتجاه غير الصحيح.',
    },
  },
  {
    text: 'Burn the midnight oil',
    meaning: 'To work late into the night.',
    de: {
      text: 'Die Nacht zum Tag machen',
      meaning: 'Bis tief in die Nacht hinein fleißig arbeiten oder lernen.',
    },
    ar: {
      text: 'يسهر الليالي في العمل أو الدراسة',
      meaning: 'مواصلة العمل أو المذاكرة حتى ساعات متأخرة من الليل.',
    },
  },
  {
    text: 'Cut corners',
    meaning: 'To do something in the cheapest or easiest way, often with a worse result.',
    de: {
      text: 'Am falschen Ende sparen',
      meaning: 'Etwas möglichst billig oder oberflächlich erledigen, sodass die Qualität leidet.',
    },
    ar: {
      text: 'استسهل الأمر على حساب الجودة',
      meaning: 'تنفيذ العمل بأرخص أو أسرع طريقة ممكنة مما يضعف النتيجة.',
    },
  },
  {
    text: 'Cry over spilled milk',
    meaning: 'To be upset about something that cannot be changed.',
    de: {
      text: 'Über verschüttete Milch weinen',
      meaning: 'Sich über etwas ärgern oder grämen, das sich nicht mehr ändern lässt.',
    },
    ar: {
      text: 'البكاء على اللبن المسكوب',
      meaning: 'الحزن والندم على شيء فات ولا يمكن تغييره.',
    },
  },
  {
    text: "Don't count your chickens before they hatch",
    meaning: "Don't rely on something good before it has actually happened.",
    de: {
      text: 'Man soll den Tag nicht vor dem Abend loben',
      meaning: 'Man sollte sich nicht zu früh auf einen Erfolg verlassen, bevor er sicher ist.',
    },
    ar: {
      text: 'لا تبع السمك في البحر',
      meaning: 'لا تعتمد على نتيجة إيجابية قبل أن تتحقق فعلاً.',
    },
  },
  {
    text: 'Get your act together',
    meaning: 'To start behaving in a more organised and sensible way.',
    de: {
      text: 'Sich zusammenreißen',
      meaning: 'Anfangen, organisierter, konzentrierter und vernünftiger zu handeln.',
    },
    ar: {
      text: 'رتّب أمورك وتماسك',
      meaning: 'البدء بالتصرف بجدية وتنظيم وانضباط أكثر.',
    },
  },
  {
    text: 'Give someone the cold shoulder',
    meaning: 'To deliberately ignore someone.',
    de: {
      text: 'Jemandem die kalte Schulter zeigen',
      meaning: 'Jemanden absichtlich ignorieren oder kühl abweisen.',
    },
    ar: {
      text: 'أدار له ظهره / تجاهله ببرود',
      meaning: 'تجاهل شخص عمداً ومعاملته بجفاء.',
    },
  },
  {
    text: 'Go the extra mile',
    meaning: 'To make more effort than is expected.',
    de: {
      text: 'Die Extrameile gehen',
      meaning: 'Sich mehr anstrengen und mehr leisten, als eigentlich erwartet wird.',
    },
    ar: {
      text: 'بذل جهداً إضافياً فوق المتوقع',
      meaning: 'تقديم عطاء وعمل أكثر مما هو مطلوب أو منتظر.',
    },
  },
  {
    text: 'Hang in there',
    meaning: "Don't give up, keep going.",
    de: {
      text: 'Kopf hoch, halte durch!',
      meaning: 'Nicht aufgeben und in einer schwierigen Phase weitermachen.',
    },
    ar: {
      text: 'اصمد ولا تستسلم',
      meaning: 'الاستمرار والتحلي بالصبر وعدم الاستسلام رغم الصعوبات.',
    },
  },
  {
    text: "It's raining cats and dogs",
    meaning: 'It is raining very heavily.',
    de: {
      text: 'Es gießt wie aus Eimern',
      meaning: 'Es regnet extrem stark und unaufhörlich.',
    },
    ar: {
      text: 'تمطر بغزارة شديدة / السماء تنهمر كالأفواه',
      meaning: 'هطول المطر بقوة وغزارة كبيرة.',
    },
  },
  {
    text: 'Keep an eye on',
    meaning: 'To watch something or someone carefully.',
    de: {
      text: 'Ein Auge auf etwas werfen',
      meaning: 'Etwas oder jemanden aufmerksam im Blick behalten.',
    },
    ar: {
      text: 'أبقِ عينك على / راقب باهتمام',
      meaning: 'متابعة شيء أو شخص بعناية وحذر.',
    },
  },
  {
    text: 'Last straw',
    meaning: 'The final problem that makes you lose your patience.',
    de: {
      text: 'Der Tropfen, der das Fass zum Überlaufen bringt',
      meaning: 'Das letzte kleine Problem, nach dem einem endgültig die Geduld reißt.',
    },
    ar: {
      text: 'القشة التي قصمت ظهر البعير',
      meaning: 'المشكلة الأخيرة التي تفقد معها الصبر وتؤدي إلى الانفجار.',
    },
  },
  {
    text: 'Let sleeping dogs lie',
    meaning: "Don't disturb a situation that is calm.",
    de: {
      text: 'Schlafende Hunde nicht wecken',
      meaning: 'Eine ruhige Situation nicht unnötig aufwühlen, um keinen Ärger auszulösen.',
    },
    ar: {
      text: 'لا توقظ الفتنة النائمة',
      meaning: 'تجنّب إثارة موضوع هادئ حتى لا تعود المشكلات.',
    },
  },
  {
    text: 'Make a long story short',
    meaning: 'To tell something using fewer words.',
    de: {
      text: 'Um es kurz zu machen',
      meaning: 'Eine Geschichte oder Erklärung knapp zusammenfassen.',
    },
    ar: {
      text: 'باختصار شديد / خلاصة القول',
      meaning: 'سرد الفكرة أو القصة بكلمات قليلة ومباشرة.',
    },
  },
  {
    text: 'No pain, no gain',
    meaning: 'You must work hard to achieve something.',
    de: {
      text: 'Ohne Fleiß kein Preis',
      meaning: 'Man muss sich anstrengen, um ein Ziel zu erreichen.',
    },
    ar: {
      text: 'من جدّ وجد / لا نجاح بلا تعب',
      meaning: 'لا بدّ من بذل الجهد والتعب لتحقيق الإنجاز.',
    },
  },
  {
    text: 'On thin ice',
    meaning: 'In a risky situation.',
    de: {
      text: 'Sich auf dünnem Eis bewegen',
      meaning: 'Sich in einer riskanten oder heiklen Lage befinden.',
    },
    ar: {
      text: 'يمشي على حبل مشدود / في موقف خطير',
      meaning: 'الوجود في وضع حرج أو محفوف بالمخاطر.',
    },
  },
  {
    text: 'Out of the blue',
    meaning: 'Completely unexpectedly.',
    de: {
      text: 'Wie aus heiterem Himmel',
      meaning: 'Völlig unerwartet und ohne jede Vorwarnung.',
    },
    ar: {
      text: 'من حيث لا يدري / على حين غرّة',
      meaning: 'بشكل مفاجئ تماماً ودون أي توقع مسبق.',
    },
  },
  {
    text: 'Play it by ear',
    meaning: 'To decide what to do as things happen.',
    de: {
      text: 'Spontan entscheiden',
      meaning: 'Ohne festen Plan vorgehen und je nach Situation reagieren.',
    },
    ar: {
      text: 'نتصرف حسب الظروف',
      meaning: 'اتخاذ القرارات بشكل تلقائي وفقاً لتطوّر الموقف.',
    },
  },
  {
    text: 'Put all your eggs in one basket',
    meaning: 'To risk everything on a single plan.',
    de: {
      text: 'Alles auf eine Karte setzen',
      meaning: 'Alles auf einen einzigen Plan oder eine einzige Chance setzen.',
    },
    ar: {
      text: 'يضع البيض كلّه في سلّة واحدة',
      meaning: 'المخاطرة بكل ما تملك في خطة أو خيار واحد فقط.',
    },
  },
  {
    text: "Rain on someone's parade",
    meaning: "To spoil someone's plans or happiness.",
    de: {
      text: 'Jemandem die Suppe versalzen',
      meaning: 'Jemandem die Freude oder die Pläne verderben.',
    },
    ar: {
      text: 'أفسد فرحته / عكّر صفوه',
      meaning: 'إفساد سعادة شخص أو تخريب خططه الحماسية.',
    },
  },
  {
    text: 'Rule of thumb',
    meaning: 'A practical guideline that is not exact.',
    de: {
      text: 'Faustregel',
      meaning: 'Eine einfache, praktische Richtlinie für den Alltag.',
    },
    ar: {
      text: 'قاعدة تقريبية / قاعدة عامة',
      meaning: 'إرشاد عملي بسيط يعتمد على الخبرة دون دقة رياضية.',
    },
  },
  {
    text: 'Sit on the fence',
    meaning: 'To avoid choosing a side.',
    de: {
      text: 'Zwischen den Stühlen sitzen / Sich heraushalten',
      meaning: 'Keine klare Partei ergreifen und eine Entscheidung aufschieben.',
    },
    ar: {
      text: 'وقف على الحياد / تردّد في الحسم',
      meaning: 'تجنّب الانحياز إلى أي طرف أو اتخاذ موقف واضح.',
    },
  },
  {
    text: 'Take it with a grain of salt',
    meaning: "Don't believe it completely.",
    de: {
      text: 'Etwas mit Vorsicht genießen',
      meaning: 'Eine Aussage nicht unkritisch oder zu hundert Prozent glauben.',
    },
    ar: {
      text: 'لا تأخذ الكلام على علاته',
      meaning: 'التحفّظ وعدم تصديق المعلومة بشكل كامل ومطلق.',
    },
  },
  {
    text: 'The elephant in the room',
    meaning: 'An obvious problem that nobody wants to talk about.',
    de: {
      text: 'Der Elefant im Raum',
      meaning: 'Ein offensichtliches Problem, das alle bemerken, aber niemand ansprechen will.',
    },
    ar: {
      text: 'حقيقة واضحة يتجنّب الجميع ذكرها',
      meaning: 'مشكلة كبيرة وواضحة للجميع لكن لا أحد يجرؤ على مناقشتها.',
    },
  },
  {
    text: 'The tip of the iceberg',
    meaning: 'A small visible part of a much larger problem.',
    de: {
      text: 'Die Spitze des Eisbergs',
      meaning: 'Nur der kleine sichtbare Teil eines viel größeren Problems.',
    },
    ar: {
      text: 'غيض من فيض / قمة جبل الجليد',
      meaning: 'جزء صغير ظاهر من مشكلة أو مسألة أكبر بكثير.',
    },
  },
  {
    text: 'Through thick and thin',
    meaning: 'In both good times and bad times.',
    de: {
      text: 'Durch dick und dünn',
      meaning: 'In guten wie in schlechten Zeiten treu zusammenhalten.',
    },
    ar: {
      text: 'في السرّاء والضرّاء',
      meaning: 'الوقوف معاً في الأوقات السعيدة والظروف الصعبة على حد سواء.',
    },
  },
  {
    text: 'Turn over a new leaf',
    meaning: 'To start behaving in a better way.',
    de: {
      text: 'Ein neues Kapitel aufschlagen',
      meaning: 'Neu anfangen und sein Verhalten positiv verändern.',
    },
    ar: {
      text: 'فتح صفحة جديدة',
      meaning: 'بدء حياة أو سلوك جديد أفضل مما مضى.',
    },
  },
  {
    text: 'When pigs fly',
    meaning: 'Something that will never happen.',
    de: {
      text: 'Wenn Ostern und Weihnachten auf einen Tag fallen',
      meaning: 'Etwas, das niemals passieren wird.',
    },
    ar: {
      text: 'في المشمش / عندما يشيب الغراب',
      meaning: 'أمر مستحيل الحدوث ولن يتحقق أبداً.',
    },
  },
  {
    text: "You can't judge a book by its cover",
    meaning: "Don't decide about someone or something by appearance only.",
    de: {
      text: 'Man soll ein Buch nicht nach seinem Einband beurteilen',
      meaning: 'Man sollte Menschen oder Dinge nicht allein nach dem äußeren Schein bewerten.',
    },
    ar: {
      text: 'لا تحكم على الكتاب من غلافه',
      meaning: 'لا ينبغي تقييم الأشخاص أو الأشياء بناءً على المظهر الخارجي فقط.',
    },
  },
  {
    text: 'Your guess is as good as mine',
    meaning: 'I have no idea either.',
    de: {
      text: 'Da bin ich genauso überfragt wie du',
      meaning: 'Ich habe leider genauso wenig Ahnung wie du.',
    },
    ar: {
      text: 'لا علم لي أكثر منك / علمي علمك',
      meaning: 'ليس لديّ أي فكرة عن الإجابة تماماً مثلك.',
    },
  },
];

const DAYS_PER_BLOCK = 31;

export function idiomForDate(date = new Date()): Idiom {
  const month = date.getFullYear() * 12 + (date.getMonth() + 1);
  const idx = (month * DAYS_PER_BLOCK + date.getDate() - 1) % ALL_IDIOMS.length;
  return ALL_IDIOMS[idx];
}

export function bundledIdiomTranslation(
  idiom: Idiom,
  lang: string,
): IdiomEntry | null {
  const base = (lang || '').trim().toLowerCase().split('-')[0];
  if (base === 'en') return { text: idiom.text, meaning: idiom.meaning };
  if (base === 'de') return idiom.de;
  if (base === 'ar') return idiom.ar;
  return null;
}
