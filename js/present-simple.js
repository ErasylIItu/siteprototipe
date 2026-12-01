'use strict';

const PRESENT_SIMPLE_ID = 'present-simple-daily-routines';
const PRESENT_SIMPLE_ROUTINE = [
  'I [get up] at seven.',
  'Maya [watches] TV after dinner.',
  'We [have lunch] at twelve.',
  "Ben [doesn't drink] tea.",
];

function installPresentSimple(store) {
  const marker = 'presentSimpleDailyRoutines';
  if (store.builtInLessons?.[marker]) {
    if (store.builtInLessons.presentSimpleRoutineLines) return false;
    const lesson = store.lessons[PRESENT_SIMPLE_ID];
    const exercise = lesson?.sections.flatMap(section => section.ex).find(item => item.id === `${PRESENT_SIMPLE_ID}-grammar-4` && item.type === 'gap_drag');
    if (exercise?.data.text === PRESENT_SIMPLE_ROUTINE.join(' ')) exercise.data.text = PRESENT_SIMPLE_ROUTINE.join('\n');
    store.builtInLessons.presentSimpleRoutineLines = true;
    return true;
  }
  const teacher = store.users.find(user => user.id === 'u_t1' && user.role === 'teacher');
  if (!teacher) return false;

  const lid = PRESENT_SIMPLE_ID;
  const mid = 'daily-english-a1';
  if (store.lessons[lid] || store.materials.some(material => material.id === mid)) return false;
  const question = (q, opts, correct = 0) => ({ q, opts: opts.map((t, i) => ({ t, c: i === correct })) });
  const vocabulary = [
    ['wake up', 'просыпаться'], ['get dressed', 'одеваться'], ['have breakfast', 'завтракать'],
    ['leave home', 'выходить из дома'], ['start work', 'начинать работу'], ['have lunch', 'обедать'],
    ['do homework', 'делать домашнее задание'], ['wash the dishes', 'мыть посуду'],
    ['go to bed', 'ложиться спать'], ['usually', 'обычно'], ['sometimes', 'иногда'], ['never', 'никогда'],
  ];
  const section = (key, title, minutes, items) => ({
    id: `${lid}-${key}`, title, minutes,
    ex: items.map(([type, name, data, extra], index) => E(type, name, data, { ...extra, id: `${lid}-${key}-${index + 1}` })),
  });
  const sections = [
    section('start', 'Warm-up', 4, [
      ['note', 'A day in your life', { color: 'blue', text: 'Think of a typical weekday. What time do you wake up? What do you do before lunch? Say two sentences about your morning.' }],
      ['image', 'Before you begin', { url: 'media/voa-daily-routines-still.jpg', caption: 'A scene from What Do You Do in a Day? · VOA Learning English. What daily activities can you name?' }],
      ['note', 'Lesson plan', { color: 'grey', text: 'Warm-up 4 min · Vocabulary 7 min · Grammar 10 min · Reading 7 min · Listening 9 min · Video 7 min · Speaking & Writing 8 min · Review 3 min' }, { hidden: true, note: 'Let the student answer in short sentences first. During the final speaking task, note two good examples and one form to practise.' }],
    ]),
    section('words', 'Vocabulary', 7, [
      ['words', 'Daily activities and frequency', { items: vocabulary }],
      ['match', 'Match the activity to the meaning', { pairs: vocabulary.slice(0, 6) }],
      ['columns', 'A typical weekday', { cols: [{ name: 'Before work', words: ['wake up', 'get dressed', 'leave home'] }, { name: 'After dinner', words: ['wash the dishes', 'go to bed'] }] }],
      ['unscramble', 'Build the words', { items: [{ w: 'usually', hint: 'обычно' }, { w: 'never', hint: 'никогда' }] }],
    ]),
    section('grammar', 'Grammar', 10, [
      ['note', 'Habits, routines and facts', { color: 'blue', text: 'I / you / we / they start at nine. He / she / it starts at nine.\nSpelling: work → works, watch → watches, go → goes, study → studies, have → has.\nNegatives: I don’t work on Sunday. She doesn’t work on Sunday.\nQuestions: Do you work on Sunday? Does she work on Sunday? Yes, she does. / No, she doesn’t.\nAfter does or doesn’t, use the base verb: Does she start at nine?\nFrequency adverbs usually come before the main verb (She usually walks) but after be (She is usually early).' }],
      ['gap_input', 'Use the correct form', { text: 'Nina [starts](start) work at nine. Leo [studies](study) after dinner. They [have](have) lunch at one. Sam [goes](go) to bed at ten.' }],
      ['gap_select', 'Choose do, does, don’t or doesn’t', { text: '[Do*/Does] you walk to work? [Do/Does*] Ben work on Saturdays? I [don\'t*/doesn\'t] drink coffee. She [don\'t/doesn\'t*] start early.' }],
      ['gap_drag', 'Complete the routine', { text: PRESENT_SIMPLE_ROUTINE.join('\n') }],
      ['order_sentence', 'Put the words in order', { items: ['What time does she start work?', 'I do not go to bed late.', 'We usually have lunch at one.'] }],
    ]),
    section('reading', 'Reading', 7, [
      ['note', 'Two different mornings', { color: 'grey', text: 'Nina works at a bakery. On weekdays she gets up at 5:45 and leaves home at 6:20. She starts work at seven. She doesn’t have breakfast at home. She usually eats at the bakery with her colleague.\n\nHer brother Leo studies design. He gets up at eight and has breakfast at home. His classes start at ten. After class, he sometimes walks home, but on rainy days he takes the bus. At seven in the evening, Nina and Leo have dinner together.' }],
      ['truefalse', 'Check the details', { items: [{ s: 'Nina starts work at seven.', v: true }, { s: 'Nina usually eats breakfast at home.', v: false }, { s: 'Leo’s classes start at ten.', v: true }, { s: 'Leo always takes the bus home.', v: false }] }],
      ['order_text', 'Put Nina’s weekday in order', { lines: ['She gets up at 5:45.', 'She leaves home at 6:20.', 'She starts work at seven.', 'She has dinner with Leo at seven in the evening.'] }],
    ]),
    section('listening', 'Listening', 9, [
      ['note', 'First listen / second listen', { color: 'blue', text: 'Before you listen, say these times aloud: 10:00 a.m. and 5:00 p.m.\nFirst listen (about 2 min): Where is Anna, and who does she talk to?\nSecond listen (about 2 min): What does Anne do every day? When does Caty ask Anna to come to her office?\nThen answer the questions and use the notes below the player to check challenging details.' }],
      ['audio', 'Are You Busy? · VOA Learning English', { src: 'media/voa-are-you-busy.mp3', source: 'https://learningenglish.voanews.com/a/lets-learn-english-lesson-8-are-you-busy/3253185.html', name: 'Are You Busy?', transcript: 'Anna is at her new workplace and speaks to several coworkers. At 10 a.m., Anne is writing. Her regular show is in the morning. Jonathan is recording his evening show when Anna visits him. Later Caty gives Anna a time to come to the office: 5 p.m. At the end, her coworkers surprise her with a party.', showTr: true, maxPlays: 0, transcriptLabel: 'Показать заметки к аудио' }],
      ['test', 'Listen for people and times', { qs: [
        question('What regular activity does Anne mention?', ['She does her morning show.', 'She teaches an evening class.', 'She takes the bus to work.']),
        question('What time does Anne mention when she talks about writing?', ['7:00 a.m.', '10:00 a.m.', '5:00 p.m.'], 1),
        question('When does Caty want Anna to come to her office?', ['10:00 a.m.', '12:00 p.m.', '5:00 p.m.'], 2),
        question('What happens at the end?', ['Anna misses a bus.', 'Her coworkers surprise her with a party.', 'Anne starts her morning show.'], 1),
      ] }],
      ['gap_input', 'Retell two details in the Present Simple', { text: 'Anne [does](do) a morning show every day. Caty [asks](ask) Anna to come at five.' }],
    ]),
    section('video', 'Video', 7, [
      ['note', 'Watch for routines at home', { color: 'blue', text: 'Before watching, predict two things Anna mentions. While you watch, listen for morning and afternoon activities. Then choose the details that you hear.' }],
      ['video', 'What Do You Do in a Day? · VOA Learning English', { url: 'media/voa-what-do-you-do.mp4', source: 'https://learningenglish.voanews.com/a/lesson-26-what-do-you-do-in-a-day-/7248892.html' }],
      ['test', 'What does Anna mention?', { qs: [
        question('Which activity belongs to the morning examples?', ['Brush your teeth.', 'Sweep the floor.', 'Do your homework.']),
        question('Which activity belongs to the afternoon examples?', ['Make your bed.', 'Do your homework.', 'Get dressed.'], 1),
      ] }],
    ]),
    section('production', 'Speaking & Writing', 8, [
      ['voice', 'Record your typical weekday', { prompt: 'Speak for 45–60 seconds. Start with “On weekdays, I usually…”. Include three activities, two clock times and one thing you don’t do. Finish by asking a question with “Do you…?”', limit: 60 }],
      ['essay', 'Write about someone else’s routine', { prompt: 'Write 70–90 words about a friend or a fictional person. Include two activities with he/she + verb-s, one negative with doesn’t, one question with Does, and two time expressions. Use usually or sometimes at least once. Read it back and check the base verb after does/doesn’t.' }],
    ]),
    section('review', 'Review', 3, [
      ['divider', '', {}],
      ['game', 'Review the daily routine vocabulary', { game: 'match', words: vocabulary.slice(0, 6) }],
      ['test', 'Exit ticket', { qs: [question('Mia ___ breakfast at seven.', ['have', 'has', 'haves'], 1), question('___ your brother study English?', ['Does', 'Do', 'Is']), question('She doesn’t ___ coffee.', ['drinks', 'drinking', 'drink'], 2)] }],
      ['note', 'Check your goals', { color: 'green', text: 'Can you talk about a typical weekday, ask someone about their habits, and understand times in a conversation? Try a short answer for each before you leave.' }],
    ]),
  ];

  store.materials.push({ id: mid, ownerId: teacher.id, title: 'Daily English · A1–A2', desc: 'Распорядок дня, Present Simple и время. Полный урок на 55 минут.', lessons: [lid], color: '#12584f', created: Date.now() });
  store.lessons[lid] = {
    id: lid, materialId: mid, title: 'Present Simple: Daily Routines', sections,
    overview: { level: 'A1–A2', minutes: 55, description: 'Talk about everyday routines, tell the time and ask about someone else’s habits.' },
  };
  for (const classroom of store.classes) {
    if (classroom.teacherId === teacher.id && ['c1', 'c2'].includes(classroom.id) && !classroom.lessons.some(item => item.id === lid)) {
      classroom.lessons.push({ id: lid, open: true, passed: null });
    }
  }
  (store.builtInLessons ||= {})[marker] = true;
  store.builtInLessons.presentSimpleRoutineLines = true;
  return true;
}
