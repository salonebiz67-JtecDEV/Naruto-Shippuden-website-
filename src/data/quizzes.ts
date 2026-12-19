import type { QuizQuestion } from '../types/index.ts';

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    difficulty: 'Easy',
    category: 'Villages',
    question: 'What is the title held by the leader of Sunagakure?',
    options: ['Hokage', 'Kazekage', 'Mizukage', 'Tsuchikage'],
    correctIndex: 1,
    explanation: 'Sunagakure (Hidden Sand Village) is led by the Kazekage, with Gaara serving as the Fifth.',
  },
  {
    id: 'q2',
    difficulty: 'Easy',
    category: 'Characters',
    question: 'Who created the Rasengan?',
    options: ['Jiraiya', 'Naruto Uzumaki', 'Minato Namikaze', 'Kakashi Hatake'],
    correctIndex: 2,
    explanation: 'Fourth Hokage Minato Namikaze developed the Rasengan over three years, inspired by the Tailed Beast Ball.',
  },
  {
    id: 'q3',
    difficulty: 'Easy',
    category: 'Clans',
    question: 'Which clan possesses the Byakugan as its hereditary kekkei genkai?',
    options: ['Nara Clan', 'Hyuga Clan', 'Akimichi Clan', 'Senju Clan'],
    correctIndex: 1,
    explanation: 'The Hyuga Clan of Konohagakure are famed for the all-seeing Byakugan and Gentle Fist taijutsu.',
  },
  {
    id: 'q4',
    difficulty: 'Easy',
    category: 'Teams',
    question: 'Which jonin originally led Team 7?',
    options: ['Might Guy', 'Asuma Sarutobi', 'Kakashi Hatake', 'Kurenai Yuhi'],
    correctIndex: 2,
    explanation: 'Kakashi Hatake led Naruto, Sasuke, and Sakura after passing them with the bell test.',
  },
  {
    id: 'q5',
    difficulty: 'Medium',
    category: 'Jutsu',
    question: 'What nature transformation is required to evolve Rasengan into Rasenshuriken?',
    options: ['Lightning', 'Fire', 'Wind', 'Water'],
    correctIndex: 2,
    explanation: 'Naruto perfected Wind Release: Rasenshuriken by adding his wind-nature affinity to the Rasengan.',
  },
  {
    id: 'q6',
    difficulty: 'Medium',
    category: 'History',
    question: 'Which two clans joined forces to found Konohagakure?',
    options: ['Hyuga & Uzumaki', 'Senju & Uchiha', 'Nara & Akimichi', 'Sarutobi & Hatake'],
    correctIndex: 1,
    explanation: 'Hashirama Senju and Madara Uchiha forged a historic truce ending the Warring States rivalry.',
  },
  {
    id: 'q7',
    difficulty: 'Medium',
    category: 'Organizations',
    question: 'In which rain-swept hidden village did Akatsuki base its operations under Pain?',
    options: ['Otogakure', 'Kirigakure', 'Amegakure', 'Iwagakure'],
    correctIndex: 2,
    explanation: 'Nagato (Pain) and Konan operated Akatsuki out of the towering steel spires of Amegakure.',
  },
  {
    id: 'q8',
    difficulty: 'Medium',
    category: 'Clans',
    question: 'The spiral emblem on Konoha flak jackets honors which allied clan?',
    options: ['Uzumaki Clan', 'Aburame Clan', 'Yamanaka Clan', 'Kazekage Clan'],
    correctIndex: 0,
    explanation: 'The crimson spiral honors the fallen Uzumaki clan of Uzushiogakure, Konoha’s longtime allies.',
  },
  {
    id: 'q9',
    difficulty: 'Medium',
    category: 'Jutsu',
    question: 'Which Mangekyo Sharingan technique traps a target inside a crimson-moon illusion?',
    options: ['Amaterasu', 'Tsukuyomi', 'Kamui', 'Kirin'],
    correctIndex: 1,
    explanation: 'Itachi Uchiha’s Tsukuyomi alters the victim’s perception of time, space, and mass within seconds.',
  },
  {
    id: 'q10',
    difficulty: 'Hard',
    category: 'History',
    question: 'Who originally invented the Flying Thunder God (Flying Raijin) technique?',
    options: ['Minato Namikaze', 'Tobirama Senju', 'Hashirama Senju', 'Hiruzen Sarutobi'],
    correctIndex: 1,
    explanation: 'Second Hokage Tobirama Senju created Flying Raijin, and Minato later elevated it to legendary mastery.',
  },
  {
    id: 'q11',
    difficulty: 'Hard',
    category: 'Jutsu',
    question: 'What are the standard hand seals for Chidori?',
    options: [
      'Tiger → Snake → Ram',
      'Ox → Rabbit → Monkey',
      'Rat → Dog → Bird',
      'Boar → Horse → Dragon',
    ],
    correctIndex: 1,
    explanation: 'Traditional Chidori weaves Ox, Rabbit, and Monkey before focusing lightning chakra in the palm.',
  },
  {
    id: 'q12',
    difficulty: 'Hard',
    category: 'Villages',
    question: 'What is the ancestral home island of the Uzumaki clan called?',
    options: ['Uzushiogakure', 'Kirigakure', 'Hoshigakure', 'Kusagakure'],
    correctIndex: 0,
    explanation: 'Uzushiogakure (Village Hidden by Whirling Tides) stood in the Land of Whirlpools.',
  },
  {
    id: 'q13',
    difficulty: 'Easy',
    category: 'Characters',
    question: 'Which Legendary Sannin became the Fifth Hokage?',
    options: ['Jiraiya', 'Orochimaru', 'Tsunade', 'Danzo'],
    correctIndex: 2,
    explanation: 'Tsunade Senju accepted the mantle of Fifth Hokage and reformed Konoha’s medical corps.',
  },
  {
    id: 'q14',
    difficulty: 'Medium',
    category: 'Clans',
    question: 'Which three clans make up the classic Ino-Shika-Cho formation?',
    options: [
      'Yamanaka, Nara & Akimichi',
      'Hyuga, Uchiha & Senju',
      'Inuzuka, Aburame & Hyuga',
      'Sarutobi, Nara & Hatake',
    ],
    correctIndex: 0,
    explanation: 'The Yamanaka, Nara, and Akimichi maintain generational oath bonds for their signature trio tactics.',
  },
  {
    id: 'q15',
    difficulty: 'Hard',
    category: 'Jutsu',
    question: 'How many chakra points (tenketsu) does the Gentle Fist signature volley strike?',
    options: ['Thirty-Two', 'Sixty-Four', 'Forty-Eight', 'Ninety-Six'],
    correctIndex: 1,
    explanation: 'Eight Trigrams Sixty-Four Palms rapidly strikes sixty-four tenketsu points to shut down chakra flow.',
  },
];

export function getDailyQuizQuestions(dateStr: string): QuizQuestion[] {
  let seed = 0;
  for (let i = 0; i < dateStr.length; i++) {
    seed = (seed * 31 + dateStr.charCodeAt(i)) % 100000;
  }
  const pool = [...QUIZ_QUESTIONS];
  for (let i = pool.length - 1; i > 0; i--) {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    const j = seed % (i + 1);
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, 5);
}
