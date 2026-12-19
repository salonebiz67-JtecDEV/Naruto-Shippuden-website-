import type { Clan } from '../types/index.ts';

// Canon-grounded Naruto clan directory (no invented mottos or non-canon history).
export const CLANS: Clan[] = [
  {
    slug: 'uzumaki',
    name: 'Uzumaki Clan',
    villageSlug: 'uzushiogakure',
    villageName: 'Uzushiogakure / Konohagakure',
    kekkeiGenkai: 'Adamantine Sealing Chains (Rare)',
    description:
      'A clan originally from Uzushiogakure renowned for extraordinary chakra reserves, strong life force, and advanced sealing techniques (fuinjutsu).',
    history:
      'Distant blood relatives of the Senju clan, the Uzumaki forged a lasting alliance with Konohagakure after its founding. Following the destruction of Uzushiogakure during the shinobi wars, surviving members dispersed across the world. Konohagakure continues to wear the Uzumaki spiral symbol on its standard flak jackets in honor of that bond.',
    abilities: [
      'Fuinjutsu (Sealing Jutsu)',
      'Unusually high chakra reserves',
      'Strong life force and stamina',
      'Adamantine Sealing Chains (rare trait)',
    ],
    knownMembers: [
      { name: 'Naruto Uzumaki', slug: 'naruto-uzumaki' },
      { name: 'Kushina Uzumaki' },
      { name: 'Mito Uzumaki' },
      { name: 'Nagato', slug: 'nagato' },
      { name: 'Karin' },
    ],
    accentColor: '#F47721',
    emblemType: 'spiral',
  },
  {
    slug: 'uchiha',
    name: 'Uchiha Clan',
    villageSlug: 'konohagakure',
    villageName: 'Konohagakure',
    kekkeiGenkai: 'Sharingan',
    description:
      'One of the four noble clans of Konohagakure and co-founders of the village, famous for their Sharingan dojutsu and affinity for Fire Release.',
    history:
      'Descended from Indra Otsutsuki, the Uchiha clashed with the Senju for generations during the Warring States Period until Madara Uchiha and Hashirama Senju founded Konohagakure. Many members served in the Konoha Military Police Force before the Uchiha clan downfall left only a handful of survivors.',
    abilities: [
      'Sharingan',
      'Mangekyo Sharingan',
      'Fire Release techniques',
      'High-level Genjutsu',
      'Susanoo (Mangekyo Sharingan)',
    ],
    knownMembers: [
      { name: 'Sasuke Uchiha', slug: 'sasuke-uchiha' },
      { name: 'Itachi Uchiha', slug: 'itachi-uchiha' },
      { name: 'Madara Uchiha', slug: 'madara-uchiha' },
      { name: 'Obito Uchiha', slug: 'obito-uchiha' },
      { name: 'Shisui Uchiha' },
    ],
    accentColor: '#A91D2B',
    emblemType: 'fan',
  },
  {
    slug: 'hyuga',
    name: 'Hyuga Clan',
    villageSlug: 'konohagakure',
    villageName: 'Konohagakure',
    kekkeiGenkai: 'Byakugan',
    description:
      'One of Konohagakure’s oldest noble clans, distinguished by the Byakugan dojutsu and their close-quarters Gentle Fist fighting style.',
    history:
      'Descended from Hamura Otsutsuki, the Hyuga historically organized themselves into a Main House and Branch House to safeguard the secret of the Byakugan. After the Fourth Shinobi World War, strict divisions between the two houses gradually eased.',
    abilities: [
      'Byakugan (near-360° vision & chakra pathway sight)',
      'Gentle Fist (Juken)',
      'Eight Trigrams Sixty-Four Palms',
      'Eight Trigrams Palms Rotation',
    ],
    knownMembers: [
      { name: 'Hinata Hyuga', slug: 'hinata-hyuga' },
      { name: 'Neji Hyuga' },
      { name: 'Hiashi Hyuga' },
      { name: 'Hanabi Hyuga' },
    ],
    accentColor: '#8B9FD9',
    emblemType: 'eye',
  },
  {
    slug: 'senju',
    name: 'Senju Clan',
    villageSlug: 'konohagakure',
    villageName: 'Konohagakure',
    kekkeiGenkai: 'Wood Release (Hashirama)',
    description:
      'Co-founders of Konohagakure celebrated as the “Clan with a Thousand Skills” for mastering ninjutsu, taijutsu, and genjutsu alike.',
    history:
      'Descended from Asura Otsutsuki, the Senju battled the Uchiha throughout the Warring States Period before Hashirama Senju brokered the peace that created Konohagakure. Hashirama became the First Hokage, followed by his brother Tobirama and later his granddaughter Tsunade.',
    abilities: [
      'Balanced mastery of ninjutsu, taijutsu, and genjutsu',
      'Strong life force and chakra stamina',
      'Wood Release (Hashirama Senju)',
      'Development of foundational Konoha jutsu and institutions',
    ],
    knownMembers: [
      { name: 'Hashirama Senju', slug: 'hashirama-senju' },
      { name: 'Tobirama Senju' },
      { name: 'Tsunade', slug: 'tsunade' },
    ],
    accentColor: '#4D9E6E',
    emblemType: 'leaf',
  },
  {
    slug: 'nara',
    name: 'Nara Clan',
    villageSlug: 'konohagakure',
    villageName: 'Konohagakure',
    description:
      'A Konohagakure clan famed for sharp tactical intelligence, deer husbandry, medicinal research, and shadow-manipulation hiden techniques.',
    history:
      'The Nara maintain a protected forest where they raise deer whose antlers are used for medical preparations. For generations, the Nara have formed the strategic pillar of the Ino-Shika-Cho trio alongside the Yamanaka and Akimichi clans.',
    abilities: [
      'Shadow Possession Jutsu',
      'Shadow Neck Binding / Strangle Jutsu',
      'Shadow Sewing Jutsu',
      'High-level battlefield strategy and medicine',
    ],
    knownMembers: [
      { name: 'Shikamaru Nara', slug: 'shikamaru-nara' },
      { name: 'Shikaku Nara' },
      { name: 'Shikadai Nara' },
    ],
    accentColor: '#6F8E75',
    emblemType: 'shadow',
  },
  {
    slug: 'akimichi',
    name: 'Akimichi Clan',
    villageSlug: 'konohagakure',
    villageName: 'Konohagakure',
    description:
      'One of Konohagakure’s four noble clans, capable of converting calories into chakra to alter their body size and physical strength.',
    history:
      'Bound by generations of oaths to the Nara and Yamanaka clans, the Akimichi provide overwhelming offensive power within the Ino-Shika-Cho formation.',
    abilities: [
      'Multi-Size Technique',
      'Partial Multi-Size Technique',
      'Human Bullet Tank',
      'Butterfly Mode (Calorie Control)',
    ],
    knownMembers: [
      { name: 'Choji Akimichi' },
      { name: 'Choza Akimichi' },
      { name: 'Chocho Akimichi' },
    ],
    accentColor: '#E07A5F',
    emblemType: 'butterfly',
  },
  {
    slug: 'yamanaka',
    name: 'Yamanaka Clan',
    villageSlug: 'konohagakure',
    villageName: 'Konohagakure',
    description:
      'Konohagakure specialists in mind-based hiden techniques, sensory perception, and long-range telepathic communication.',
    history:
      'Outside combat, the Yamanaka operate a flower shop in Konohagakure. In wartime, they serve within the village’s intelligence and sensory divisions and complete the Ino-Shika-Cho formation.',
    abilities: [
      'Mind Transfer Jutsu',
      'Mind Destruction Jutsu',
      'Mind Body Transmission (telepathy)',
      'Sensory tracking and intelligence gathering',
    ],
    knownMembers: [
      { name: 'Ino Yamanaka' },
      { name: 'Inoichi Yamanaka' },
      { name: 'Inojin Yamanaka' },
    ],
    accentColor: '#A988D1',
    emblemType: 'lotus',
  },
  {
    slug: 'aburame',
    name: 'Aburame Clan',
    villageSlug: 'konohagakure',
    villageName: 'Konohagakure',
    description:
      'One of Konohagakure’s four noble clans, noted for forming symbiotic bonds with specialized insects that feed on chakra.',
    history:
      'From infancy, Aburame clan members offer their bodies as nests to kikaichu (destruction bugs), gaining dependable allies for reconnaissance, tracking, and chakra disruption.',
    abilities: [
      'Parasitic Destruction Insect Technique',
      'Insect Clone Technique',
      'Stealth tracking and reconnaissance',
      'Chakra absorption via insects',
    ],
    knownMembers: [
      { name: 'Shino Aburame' },
      { name: 'Shibi Aburame' },
      { name: 'Torune Aburame' },
    ],
    accentColor: '#5B7C6A',
    emblemType: 'beetle',
  },
  {
    slug: 'inuzuka',
    name: 'Inuzuka Clan',
    villageSlug: 'konohagakure',
    villageName: 'Konohagakure',
    description:
      'A Konohagakure clan known for partnering with ninja hounds (ninken) and fighting with heightened animal senses and agility.',
    history:
      'Members traditionally receive a ninken partner at a young age and wear distinctive red fang markings on their cheeks. They frequently serve in tracking and scouting squads.',
    abilities: [
      'Ninken partnership and beast-human coordination',
      'Four Legs Technique',
      'Fang Over Fang (Gatsuga)',
      'Enhanced sense of smell',
    ],
    knownMembers: [
      { name: 'Kiba Inuzuka' },
      { name: 'Tsume Inuzuka' },
      { name: 'Hana Inuzuka' },
    ],
    accentColor: '#C96F4B',
    emblemType: 'fang',
  },
  {
    slug: 'hatake',
    name: 'Hatake Clan',
    villageSlug: 'konohagakure',
    villageName: 'Konohagakure',
    description:
      'A small Konohagakure clan remembered for exceptional shinobi talent, including Sakumo Hatake (the White Fang) and Sixth Hokage Kakashi Hatake.',
    history:
      'Few details of the Hatake clan’s earlier history are recorded in canon, though Sakumo’s mastery of the White Light Chakra Sabre and Kakashi’s leadership as Sixth Hokage secured the clan’s reputation across all Five Great Nations.',
    abilities: [
      'High tactical adaptability',
      'Chakra-enhanced blade combat (White Light Chakra Sabre)',
      'Lightning Release mastery (Kakashi Hatake)',
      'Ninken summoning (Kakashi Hatake)',
    ],
    knownMembers: [
      { name: 'Kakashi Hatake', slug: 'kakashi-hatake' },
      { name: 'Sakumo Hatake' },
    ],
    accentColor: '#9AA4B2',
    emblemType: 'bolt',
  },
  {
    slug: 'sarutobi',
    name: 'Sarutobi Clan',
    villageSlug: 'konohagakure',
    villageName: 'Konohagakure',
    description:
      'An influential Konohagakure clan among the first to join the Senju-Uchiha alliance, known for Fire Release mastery and dedication to the Will of Fire.',
    history:
      'The Sarutobi produced the Third Hokage, Hiruzen Sarutobi, who led Konohagakure for decades, as well as elite jonin and members of the Twelve Guardian Ninja.',
    abilities: [
      'Fire Release techniques',
      'Broad elemental proficiency (Hiruzen Sarutobi)',
      'Chakra blade combat (Asuma Sarutobi)',
      'Will of Fire leadership heritage',
    ],
    knownMembers: [
      { name: 'Hiruzen Sarutobi' },
      { name: 'Asuma Sarutobi' },
      { name: 'Konohamaru Sarutobi' },
    ],
    accentColor: '#D96B27',
    emblemType: 'flame',
  },
  {
    slug: 'otsutsuki',
    name: 'Otsutsuki Clan',
    villageSlug: 'konohagakure',
    villageName: 'Celestial Origin (Pre-Village Era)',
    kekkeiGenkai: 'Byakugan, Sharingan & Rinnegan Origins',
    description:
      'An ancient, otherworldly clan whose arrival on Earth introduced chakra to humanity and gave rise to the Senju, Uchiha, Uzumaki, and Hyuga bloodlines.',
    history:
      'Through Kaguya Otsutsuki and her sons Hagoromo (the Sage of Six Paths) and Hamura, the Otsutsuki became the ancestral source of ninshu, ninjutsu, and the major dojutsu passed down across the shinobi world.',
    abilities: [
      'Origins of chakra and Kekkei Mora',
      'Byakugan, Rinnegan, and Sharingan lineages',
      'Space-time dimensional travel',
      'Truth-Seeking Orbs and immense chakra potency',
    ],
    knownMembers: [
      { name: 'Kaguya Otsutsuki' },
      { name: 'Hagoromo Otsutsuki' },
      { name: 'Hamura Otsutsuki' },
      { name: 'Indra Otsutsuki' },
      { name: 'Asura Otsutsuki' },
    ],
    accentColor: '#C9D1D9',
    emblemType: 'otsutsuki',
  },
  {
    slug: 'kazekage',
    name: 'Kazekage Clan',
    villageSlug: 'sunagakure',
    villageName: 'Sunagakure',
    kekkeiGenkai: 'Magnet Release (Select Members)',
    description:
      'A prominent political and shinobi clan of Sunagakure that produced multiple Kazekage, including the Fourth and Fifth Kazekage.',
    history:
      'The clan played a central role in governing Sunagakure and leading its military forces across the Third and Fourth Shinobi World Wars, later strengthening its alliance with Konohagakure under Gaara.',
    abilities: [
      'Sand manipulation (Gaara)',
      'Magnet Release (Rasa)',
      'Wind Release techniques (Temari)',
      'Puppet mastery (Kankuro)',
    ],
    knownMembers: [
      { name: 'Gaara', slug: 'gaara' },
      { name: 'Temari' },
      { name: 'Kankuro' },
      { name: 'Rasa' },
    ],
    accentColor: '#D99B43',
    emblemType: 'sand',
  },
];
