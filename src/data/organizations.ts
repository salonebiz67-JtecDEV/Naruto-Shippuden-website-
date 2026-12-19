import type { Organization } from '../types/index.ts';

export const ORGANIZATIONS: Organization[] = [
  {
    slug: 'akatsuki',
    name: 'Akatsuki',
    type: 'Rogue',
    leader: 'Yahiko → Nagato (Pain) / Obito Uchiha',
    base: 'Amegakure',
    description:
      'Originally founded by Yahiko, Nagato, and Konan to seek peace for war-torn Amegakure, Akatsuki later became the most feared assembly of S-rank missing-nin in shinobi history.',
    history:
      'Dressed in signature high-collared black cloaks stamped with crimson clouds, each two-member pair pursued powerful targets across every hidden village.',
    members: [
      { name: 'Nagato (Pain)', slug: 'nagato' },
      { name: 'Itachi Uchiha', slug: 'itachi-uchiha' },
      { name: 'Obito Uchiha', slug: 'obito-uchiha' },
      { name: 'Orochimaru (Former)', slug: 'orochimaru' },
      { name: 'Konan' },
      { name: 'Kisame Hoshigaki' },
      { name: 'Deidara' },
      { name: 'Sasori' },
    ],
    accentColor: '#A91D2B',
  },
  {
    slug: 'team-7',
    name: 'Team 7 (Team Kakashi)',
    type: 'Squad',
    leader: 'Kakashi Hatake',
    base: 'Konohagakure',
    description:
      'The legendary four-shinobi cell whose bond reshaped the fate of the entire shinobi world and ended the Fourth Shinobi World War.',
    history:
      'Brought together after passing Kakashi’s bell test on teamwork, Team 7 went on to produce a Hokage, the greatest medical-nin of her era, and Konoha’s Shadow Hokage.',
    members: [
      { name: 'Kakashi Hatake', slug: 'kakashi-hatake' },
      { name: 'Naruto Uzumaki', slug: 'naruto-uzumaki' },
      { name: 'Sasuke Uchiha', slug: 'sasuke-uchiha' },
      { name: 'Sakura Haruno', slug: 'sakura-haruno' },
    ],
    accentColor: '#F47721',
  },
  {
    slug: 'sannin',
    name: 'The Legendary Sannin',
    type: 'Legendary',
    leader: 'Disciples of Hiruzen Sarutobi',
    base: 'Konohagakure',
    description:
      'Three peerless shinobi granted the honorary title "Sannin" after surviving battle with Hanzo of the Salamander during the Second Shinobi World War.',
    history:
      'Each mastered one of the three legendary animal summonings—toads, slugs, and snakes—and mentored a member of Team 7.',
    members: [
      { name: 'Jiraiya', slug: 'jiraiya' },
      { name: 'Tsunade', slug: 'tsunade' },
      { name: 'Orochimaru', slug: 'orochimaru' },
    ],
    accentColor: '#D99B43',
  },
  {
    slug: 'anbu',
    name: 'Anbu Black Ops',
    type: 'Military',
    leader: 'Hokage Direct Command',
    base: 'Konohagakure',
    description:
      'Masked covert operatives answering directly to the Hokage, tasked with high-risk reconnaissance, VIP protection, and classified threats.',
    history:
      'Originally established by Second Hokage Tobirama Senju, the Anbu preserve anonymity using porcelain animal masks and code names.',
    members: [
      { name: 'Kakashi Hatake (Former)', slug: 'kakashi-hatake' },
      { name: 'Itachi Uchiha (Former)', slug: 'itachi-uchiha' },
      { name: 'Yamato' },
    ],
    accentColor: '#9AA4B2',
  },
  {
    slug: 'seven-swordsmen',
    name: 'Seven Ninja Swordsmen of the Mist',
    type: 'Military',
    leader: 'Mizukage Command',
    base: 'Kirigakure',
    description:
      'An elite order wielding seven extraordinary blades passed down through Kirigakure’s generations, each granting unique battlefield dominance.',
    history:
      'From the chakra-absorbing Samehada to the explosive Shibuki, the blades became symbols of both dread and pride across the Land of Water.',
    members: [
      { name: 'Zabuza Momochi' },
      { name: 'Kisame Hoshigaki' },
      { name: 'Chojuro' },
      { name: 'Suigetsu Hozuki' },
    ],
    accentColor: '#4A90B8',
  },
  {
    slug: 'allied-forces',
    name: 'Allied Shinobi Forces',
    type: 'Military',
    leader: 'Raikage, Hokage & Gaara',
    base: 'Joint Command',
    description:
      'The unprecedented coalition uniting all Five Great Nations and the samurai of the Land of Iron to protect the world during the Fourth Shinobi World War.',
    history:
      'Forged through mutual trust and Gaara’s iconic unifying address, the coalition ended centuries of inter-village warfare.',
    members: [
      { name: 'Gaara', slug: 'gaara' },
      { name: 'Kakashi Hatake', slug: 'kakashi-hatake' },
      { name: 'Naruto Uzumaki', slug: 'naruto-uzumaki' },
      { name: 'Shikamaru Nara', slug: 'shikamaru-nara' },
    ],
    accentColor: '#4D9E6E',
  },
];
