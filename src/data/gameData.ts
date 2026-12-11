import {
  BossDefinition,
  ItemDefinition,
  MarioStageDefinition,
  MarioStageId,
  PlayerProgress,
  SkillDefinition,
  ZoneDefinition,
  ZoneId,
} from '../types/game';

export const GAME_ASSETS = {
  heroCartoon: '/src/assets/images/cartoon_hero_mario_1797001611075.jpg',
  heroPixel: '/src/assets/images/pixel_hero_portrait_1797000384102.jpg',
  officePixel: '/src/assets/images/pixel_office_building_1797000385081.jpg',
  bossCartoon: '/src/assets/images/cartoon_boss_mario_1797001606483.jpg',
  bossPixel: '/src/assets/images/pixel_boss_portrait_1797000385797.jpg',
  homeBackdrop: '/src/assets/images/pixel_home_bedroom_1797000386763.jpg',
  commuteBackdrop: '/src/assets/images/pixel_commute_street_1797000387065.jpg',
  qaPuffer: '/src/assets/images/pixel_qa_puffer_1797000743801.jpg',
  qaOlive: '/src/assets/images/pixel_qa_olive_1797000746899.jpg',
  devPartner: '/src/assets/images/pixel_dev_partner_1797000745042.jpg',
  qaMaroon: '/src/assets/images/pixel_qa_maroon_1797000745845.jpg',
} as const;

export const ITEMS: Record<string, ItemDefinition> = {
  // Weapons
  keyboard_membrane: {
    id: 'keyboard_membrane',
    name: 'Membrane Keyboard',
    category: 'weapon',
    icon: 'keyboard_basic',
    description: 'Reliable starter board. Keys wobble slightly during urgent deploys.',
    atkBonus: 4,
  },
  keyboard_mech: {
    id: 'keyboard_mech',
    name: 'Tactile Mech Board',
    category: 'weapon',
    icon: 'keyboard_mech',
    description: 'Crisp tactile switches that turn every commit into a satisfying strike.',
    atkBonus: 11,
    critBonus: 5,
    price: 55,
  },
  hotfix_blade: {
    id: 'hotfix_blade',
    name: 'Hotfix Refactor Blade',
    category: 'weapon',
    icon: 'hotfix_blade',
    description: 'Slices cleanly through legacy spaghetti and null references.',
    atkBonus: 18,
    critBonus: 8,
  },
  vim_katana: {
    id: 'vim_katana',
    name: 'Legendary Vim Katana',
    category: 'weapon',
    icon: 'vim_katana',
    description: 'Zero-mouse macros forged for senior bug slayers. Huge attack & crit.',
    atkBonus: 25,
    critBonus: 14,
    price: 110,
  },

  // Armor / Gear
  white_tee: {
    id: 'white_tee',
    name: 'Comfy White Tee',
    category: 'armor',
    icon: 'white_tee',
    description: 'Classic crisp white t-shirt. Breathable comfort for morning commutes.',
    defBonus: 3,
  },
  commute_jacket: {
    id: 'commute_jacket',
    name: 'Commuter Zip Hoodie',
    category: 'armor',
    icon: 'hoodie',
    description: 'Shields against street dust, AC blasts, and mild scope creep.',
    defBonus: 8,
    maxHpBonus: 15,
    price: 45,
  },
  nc_headphones: {
    id: 'nc_headphones',
    name: 'ANC Studio Headphones',
    category: 'armor',
    icon: 'headphones',
    description: 'Blocks office chatter and meeting pings for deep flow defense.',
    defBonus: 13,
    maxHpBonus: 20,
  },
  ts_aegis: {
    id: 'ts_aegis',
    name: 'Strict TypeScript Aegis',
    category: 'armor',
    icon: 'ts_aegis',
    description: 'Compile-time armor that catches runtime hazards before they hit.',
    defBonus: 19,
    maxHpBonus: 35,
  },

  // Accessories
  gold_chain: {
    id: 'gold_chain',
    name: 'Lucky Gold Chain',
    category: 'accessory',
    icon: 'gold_chain',
    description: 'Delicate golden chain from home. Boosts defense and critical luck.',
    defBonus: 4,
    critBonus: 8,
  },
  duck_charm: {
    id: 'duck_charm',
    name: 'Golden Duck Charm',
    category: 'accessory',
    icon: 'duck_charm',
    description: 'Quietly listens to your code explanations. Boosts ATK and Max Focus.',
    atkBonus: 6,
    maxMpBonus: 18,
  },
  senior_badge: {
    id: 'senior_badge',
    name: 'Principal Dev Badge',
    category: 'accessory',
    icon: 'senior_badge',
    description: 'Grants root authority on every branch. All-around stat boost.',
    atkBonus: 9,
    defBonus: 8,
    critBonus: 10,
  },

  // Consumables
  espresso: {
    id: 'espresso',
    name: 'Double Espresso',
    category: 'consumable',
    icon: 'espresso',
    description: 'Freshly pulled morning shot. Restores 45 Focus (MP).',
    healMp: 45,
    price: 18,
  },
  masala_chai: {
    id: 'masala_chai',
    name: 'Street Masala Chai',
    category: 'consumable',
    icon: 'chai',
    description: 'Spiced, steaming cup from the roadside stall. Restores 48 HP.',
    healHp: 48,
    price: 15,
  },
  samosa: {
    id: 'samosa',
    name: 'Crispy Aloo Samosa',
    category: 'consumable',
    icon: 'samosa',
    description: 'Golden pastry fuel for the commute. Restores 32 HP and 22 MP.',
    healHp: 32,
    healMp: 22,
    price: 22,
  },
  rubber_duck: {
    id: 'rubber_duck',
    name: 'Debug Rubber Duck',
    category: 'consumable',
    icon: 'rubber_duck',
    description: 'Battle item: Explains the bug aloud, stunning the boss for 1 turn!',
    stunBossTurns: 1,
    battleOnly: true,
    price: 30,
  },
  so_scroll: {
    id: 'so_scroll',
    name: 'StackOverflow Scroll',
    category: 'consumable',
    icon: 'scroll',
    description: 'Battle item: Summons an accepted answer for 45 true damage & -1 Shield.',
    damageBoss: 45,
    battleOnly: true,
    price: 35,
  },
  cold_brew: {
    id: 'cold_brew',
    name: 'Nitro Cold Brew',
    category: 'consumable',
    icon: 'cold_brew',
    description: 'Ultra-charged caffeine elixir. Restores 100% HP and 40 MP.',
    fullHealHp: true,
    healMp: 40,
    price: 45,
  },

  // Key Items
  office_id: {
    id: 'office_id',
    name: 'Office Access Badge',
    category: 'key',
    icon: 'id_card',
    description: 'RFID card needed to open the glass entrance doors of the Office Tower.',
  },
  release_key: {
    id: 'release_key',
    name: 'Release Candidate Token',
    category: 'key',
    icon: 'release_key',
    description: 'Signed CI/CD pass granting elevator access to the Floor 5 War Room.',
  },
};

export const SHOP_CATALOGS: Record<'chai_stall' | 'vending_machine', { title: string; keeper: string; greeting: string; itemIds: string[] }> = {
  chai_stall: {
    title: 'Morning Chai & Snack Stall',
    keeper: 'Raju Dai',
    greeting: 'Morning! Grab fresh masala chai or a commute hoodie before facing today’s standup.',
    itemIds: ['masala_chai', 'samosa', 'commute_jacket', 'rubber_duck', 'so_scroll'],
  },
  vending_machine: {
    title: 'Floor 2 Dev Vending Terminal',
    keeper: 'Automated Stockbot',
    greeting: 'Insert Gold Coins for high-octane caffeine, StackOverflow scrolls, and legendary gear.',
    itemIds: ['espresso', 'cold_brew', 'rubber_duck', 'so_scroll', 'vim_katana'],
  },
};

export const HERO_SKILLS: SkillDefinition[] = [
  {
    id: 'console_scan',
    name: 'Console.log Scan',
    mpCost: 8,
    minLevel: 1,
    description: 'Deals 1.2x ATK, shatters 1 Boss Shield, and lowers Boss DEF for 2 turns.',
    kind: 'debuff_damage',
    multiplier: 1.2,
    breaksShield: 1,
  },
  {
    id: 'refactor_slash',
    name: 'Refactor Slash',
    mpCost: 14,
    minLevel: 1,
    description: 'Double-hit precision strike (1.95x ATK) that breaks 2 Boss Shields.',
    kind: 'damage',
    multiplier: 1.95,
    breaksShield: 2,
  },
  {
    id: 'unit_test_barrier',
    name: 'Unit Test Barrier',
    mpCost: 10,
    minLevel: 1,
    description: 'Raises a +24 HP test shield and reflects 30% of the next boss attack.',
    kind: 'shield',
    shieldAmount: 24,
  },
  {
    id: 'git_revert',
    name: 'Git Revert',
    mpCost: 16,
    minLevel: 2,
    description: 'Rolls back damage, healing 42 HP and clearing active debuffs.',
    kind: 'heal',
    healAmount: 42,
  },
  {
    id: 'deploy_beam',
    name: 'CI/CD Hyper Beam',
    mpCost: 22,
    minLevel: 3,
    description: 'Ultimate green-build strike dealing 2.75x ATK and breaking 3 Shields.',
    kind: 'ultimate',
    multiplier: 2.75,
    breaksShield: 3,
  },
];

export const BOSSES: Record<string, BossDefinition> = {
  merge_conflict: {
    id: 'merge_conflict',
    name: '8:55 AM Merge Conflict',
    title: 'Commute Mini-Boss · Git Branch Hydra',
    zone: 'COMMUTE',
    maxHp: 115,
    maxShield: 2,
    xpReward: 70,
    goldReward: 55,
    dropItems: ['rubber_duck', 'masala_chai'],
    spriteType: 'merge_hydra',
    weaknessHint: 'Break its 2 Git Shields with Refactor Slash to expose its core!',
    introDialogue:
      'A 3-headed Merge Conflict leaps from your Slack notification right in the crosswalk! "<<<<<<< HEAD: You shall not reach standup!"',
    defeatDialogue:
      'Conflict resolved cleanly with zero dropped commits! The street clears ahead toward the Office Tower.',
    moves: [
      {
        name: 'Force Push Slam',
        description: 'Overwrites your local branch with brute force.',
        damage: 14,
        type: 'attack',
      },
      {
        name: 'Detached HEAD Snare',
        description: 'Confuses your focus and drains 8 MP.',
        damage: 10,
        type: 'drain_mp',
        mpDrain: 8,
      },
      {
        name: 'Rebase Cascade',
        description: 'Heavy multi-branch slam! Defend or shield up.',
        damage: 20,
        type: 'heavy',
      },
    ],
  },
  null_phantom: {
    id: 'null_phantom',
    name: 'NullPointer Phantom',
    title: 'Dev Floor Boss · Production Specter',
    zone: 'OFFICE_DEV',
    maxHp: 165,
    maxShield: 3,
    xpReward: 105,
    goldReward: 85,
    dropItems: ['hotfix_blade', 'espresso'],
    spriteType: 'null_phantom',
    weaknessHint: 'Use Console.log Scan to strip its defense, then hit with Refactor Slash.',
    introDialogue:
      'Your dual monitors flicker violet! "Cannot read properties of undefined (reading \'coffee\')!" The NullPointer Phantom materializes!',
    defeatDialogue:
      'Optional chaining locked in! The Phantom dissolves into clean green unit tests and drops the Hotfix Refactor Blade!',
    moves: [
      {
        name: 'Undefined Dereference',
        description: 'A spectral chill pierces straight through sloppy types.',
        damage: 18,
        type: 'attack',
      },
      {
        name: 'Unhandled Rejection',
        description: 'Drains 12 Focus MP along with ghostly static.',
        damage: 15,
        type: 'drain_mp',
        mpDrain: 12,
      },
      {
        name: 'White Screen of Doom',
        description: 'Massive UI crash wave!',
        damage: 26,
        type: 'heavy',
      },
      {
        name: 'Ghost Cache Shield',
        description: 'Restores 2 spectral shields.',
        damage: 8,
        type: 'buff_shield',
        shieldGain: 2,
      },
    ],
  },
  loop_leviathan: {
    id: 'loop_leviathan',
    name: 'Infinite Loop Leviathan',
    title: 'Server Rack Boss · Memory Serpent',
    zone: 'OFFICE_DEV',
    maxHp: 215,
    maxShield: 4,
    xpReward: 135,
    goldReward: 120,
    dropItems: ['ts_aegis', 'senior_badge', 'release_key'],
    spriteType: 'loop_leviathan',
    weaknessHint: 'Watch for its Heap Overflow telegraph — stun with a Rubber Duck or shield up!',
    introDialogue:
      'CPU fans roar at 100%! Coiled around the staging rack, the Infinite Loop Leviathan hisses: "while(true) { consumeRAM(); }"',
    defeatDialogue:
      'Break condition injected! The server temperature drops, revealing the Strict TypeScript Aegis and the Floor 5 Release Candidate Token!',
    moves: [
      {
        name: 'Recursive Fang',
        description: 'Rapid twin strikes that stack call-frame damage.',
        damage: 22,
        type: 'attack',
      },
      {
        name: 'Memory Leak Coil',
        description: 'Siphons 14 MP while constricting your runtime.',
        damage: 18,
        type: 'drain_mp',
        mpDrain: 14,
      },
      {
        name: 'Heap Overflow Blast',
        description: 'Catastrophic server surge! Use Take Cover or Unit Test Barrier.',
        damage: 32,
        type: 'heavy',
      },
      {
        name: 'Deadlock Scales',
        description: 'Hardens its coil (+2 Shields) and lashes out.',
        damage: 12,
        type: 'buff_shield',
        shieldGain: 2,
      },
    ],
  },
  chief_architect: {
    id: 'chief_architect',
    name: 'The Release Gatekeeper',
    title: 'Final Boss · Floor 5 Sprint Overlord',
    zone: 'OFFICE_WAR_ROOM',
    maxHp: 310,
    maxShield: 4,
    xpReward: 250,
    goldReward: 300,
    dropItems: ['cold_brew'],
    spriteType: 'chief_architect',
    weaknessHint: 'At 50% HP he enters Phase 2! Save your Rubber Duck, Scrolls, and CI/CD Beam.',
    introDialogue:
      'Beneath the crimson foil curtains and golden celebration balloons, the Boss crosses his arms with a calm smirk. "Nice commute. Before we celebrate this release, let’s review your PR line by line!"',
    phase2Dialogue:
      '"Impressive refactor... Now let’s see how your code survives a LIVE FRIDAY 5PM DEPLOY!" Golden balloons crackle with release energy!',
    defeatDialogue:
      'He nods with genuine respect and stamps APPROVED on your PR. "Clean architecture, zero regressions. Ship it—let’s celebrate!"',
    moves: [
      {
        name: 'PR Nitpick Barrage',
        description: '47 inline review comments fired in rapid succession.',
        damage: 24,
        type: 'attack',
      },
      {
        name: 'Quick 5-Minute Sync',
        description: 'Stretches to 45 minutes, draining 15 Focus MP.',
        damage: 20,
        type: 'drain_mp',
        mpDrain: 15,
      },
      {
        name: 'Scope Creep Pivot',
        description: 'Raises 2 bureaucratic Shields while shifting requirements.',
        damage: 14,
        type: 'buff_shield',
        shieldGain: 2,
      },
      {
        name: 'Unplanned Demo Request',
        description: 'Heavy executive strike! Guard or raise a barrier.',
        damage: 34,
        type: 'heavy',
      },
    ],
    phase2Moves: [
      {
        name: 'Friday 5PM Hotfix Storm',
        description: 'Relentless production pressure!',
        damage: 30,
        type: 'attack',
      },
      {
        name: 'Golden Balloon Barrage',
        description: 'Festive shockwave that shakes the entire 5th floor!',
        damage: 38,
        type: 'heavy',
      },
      {
        name: 'Architecture Audit',
        description: 'Tests every edge case, draining 16 Focus MP.',
        damage: 24,
        type: 'drain_mp',
        mpDrain: 16,
      },
      {
        name: 'Executive Sign-Off Barrier',
        description: 'Restores 3 Shields for the final stand.',
        damage: 16,
        type: 'buff_shield',
        shieldGain: 3,
      },
    ],
  },
};

export const ZONES: Record<ZoneId, ZoneDefinition> = {
  HOME: {
    id: 'HOME',
    name: 'Home Apartment',
    timeLabel: '08:15 AM',
    subtitle: 'Grab your keyboard, coffee, and office badge before heading out.',
    backdropImage: GAME_ASSETS.homeBackdrop,
    walkBounds: { minX: 16, maxX: 88, minY: 50, maxY: 86 },
    defaultSpawn: { x: 46, y: 74 },
    hotspots: [
      {
        id: 'home_desk',
        label: 'Coding Desk',
        kind: 'loot',
        x: 34,
        y: 56,
        lootItems: [
          { itemId: 'keyboard_mech', quantity: 1 },
          { itemId: 'office_id', quantity: 1 },
        ],
        dialogue:
          'You packed your Tactile Mech Board (+11 ATK) and grabbed your Office Access Badge! Open Inventory on the right to equip your new keyboard.',
        collectedDialogue:
          'Your home monitors hum softly with yesterday’s side project. Everything you need for the office is already in your bag.',
      },
      {
        id: 'home_espresso',
        label: 'Espresso Bar',
        kind: 'rest',
        x: 56,
        y: 50,
        lootItems: [{ itemId: 'espresso', quantity: 2 }],
        dialogue:
          'Fresh double-shot pulled! HP & Focus restored to 100%, and you tucked 2 Double Espressos into your backpack.',
        collectedDialogue:
          'A quick warm sip tops off your HP and Focus back to 100%. Ready to crush bugs!',
      },
      {
        id: 'home_backpack',
        label: 'Bag & Chain',
        kind: 'loot',
        x: 84,
        y: 72,
        lootItems: [
          { itemId: 'gold_chain', quantity: 1 },
          { itemId: 'masala_chai', quantity: 1, gold: 25 },
        ],
        dialogue:
          'You put on your Lucky Gold Chain (+4 DEF, +8% CRIT) and found 25 Gold Coins plus a thermos of Masala Chai!',
        collectedDialogue: 'Backpack zipped and ready for the morning commute.',
      },
      {
        id: 'home_door',
        label: 'Leave for Office',
        kind: 'portal',
        x: 78,
        y: 54,
        targetZone: 'COMMUTE',
        spawnX: 16,
        spawnY: 74,
        dialogue: 'Heading outside into the crisp morning air...',
      },
    ],
  },

  COMMUTE: {
    id: 'COMMUTE',
    name: 'Morning Commute Street',
    timeLabel: '08:40 AM',
    subtitle: 'Stop by the chai stall and clear the crosswalk bug blocking the road.',
    backdropImage: GAME_ASSETS.commuteBackdrop,
    walkBounds: { minX: 10, maxX: 92, minY: 60, maxY: 88 },
    defaultSpawn: { x: 18, y: 76 },
    hotspots: [
      {
        id: 'commute_back_home',
        label: 'Back Home',
        kind: 'portal',
        x: 11,
        y: 78,
        targetZone: 'HOME',
        spawnX: 74,
        spawnY: 64,
        dialogue: 'Heading back to your apartment.',
      },
      {
        id: 'commute_chai_stall',
        label: 'Chai & Gear Stall',
        kind: 'shop',
        shopId: 'chai_stall',
        x: 70,
        y: 68,
        dialogue: 'Welcome! Stock up on Masala Chai, Samosas, or a Commuter Zip Hoodie.',
      },
      {
        id: 'commute_boss_merge',
        label: 'Merge Conflict!',
        kind: 'boss',
        bossId: 'merge_conflict',
        x: 44,
        y: 72,
        dialogue: 'A wild 8:55 AM Merge Conflict blocks the brick sidewalk!',
        collectedDialogue:
          'The crosswalk is peaceful now—no more git conflicts blocking traffic.',
      },
      {
        id: 'commute_to_office',
        label: 'To Office Tower',
        kind: 'portal',
        x: 90,
        y: 74,
        targetZone: 'OFFICE_EXTERIOR',
        spawnX: 20,
        spawnY: 80,
        requiresDefeatedBossIds: ['merge_conflict'],
        lockedMessage:
          'The 8:55 AM Merge Conflict is blocking the street ahead! Defeat it first to reach the Office Tower.',
        dialogue: 'Walking down the lane toward the Office Tower...',
      },
    ],
  },

  OFFICE_EXTERIOR: {
    id: 'OFFICE_EXTERIOR',
    name: 'The Office Tower',
    timeLabel: '09:05 AM',
    subtitle: 'Your iconic 5-story white concrete workplace with staggered grey balconies.',
    backdropImage: GAME_ASSETS.officePixel,
    walkBounds: { minX: 12, maxX: 88, minY: 56, maxY: 88 },
    defaultSpawn: { x: 22, y: 80 },
    hotspots: [
      {
        id: 'office_back_street',
        label: 'To Commute',
        kind: 'portal',
        x: 12,
        y: 84,
        targetZone: 'COMMUTE',
        spawnX: 84,
        spawnY: 74,
        dialogue: 'Stepping back onto the morning commute street.',
      },
      {
        id: 'office_water_tanks',
        label: 'Blue Filter Tanks',
        kind: 'loot',
        x: 22,
        y: 68,
        lootItems: [{ itemId: 'so_scroll', quantity: 1, gold: 30 }],
        dialogue:
          'Behind the twin blue filtration tanks on the red brick ramp, you found a dry waterproof pouch holding a StackOverflow Scroll and 30 Gold!',
        collectedDialogue:
          'The twin blue water tanks hum quietly beside the blue fence.',
      },
      {
        id: 'office_garage',
        label: 'Parking Ramp',
        kind: 'loot',
        x: 58,
        y: 77,
        lootItems: [{ itemId: 'cold_brew', quantity: 1 }],
        dialogue:
          'Near the underground garage grate, the morning courier left a chilled Nitro Cold Brew (+100% HP, +40 MP) with your name on it!',
        collectedDialogue:
          'The concrete garage ramp echoes softly below the building.',
      },
      {
        id: 'office_qa_puffer',
        label: 'QA · Bug Scout',
        kind: 'npc',
        npcId: 'qa_puffer',
        speakerName: 'QA Engineer (Bug Scout)',
        portraitImage: '/src/assets/images/pixel_qa_puffer_1797000743801.jpg',
        x: 34,
        y: 75,
        lootItems: [{ itemId: 'rubber_duck', quantity: 1, gold: 20 }],
        dialogue:
          'Morning! I just filed two P0 tickets on Floor 2 — a NullPointer Phantom and an Infinite Loop Leviathan. Take this Debug Rubber Duck and 20 Gold bug bounty before swiping in!',
        collectedDialogue:
          'All test cases are logged in Jira! Remember: breaking a bug’s shields stuns it for a full turn.',
      },
      {
        id: 'office_entrance',
        label: 'Enter Lobby',
        kind: 'portal',
        x: 42,
        y: 62,
        targetZone: 'OFFICE_DEV',
        spawnX: 16,
        spawnY: 76,
        requiresItemId: 'office_id',
        lockedMessage:
          'The glass entrance scanner beeps red! Grab your Office Access Badge from your Coding Desk at Home first.',
        dialogue: 'BEEP! Access granted. Riding the stairs up to Floor 2 — Dev Floor...',
      },
    ],
  },

  OFFICE_DEV: {
    id: 'OFFICE_DEV',
    name: 'Floor 2 · Dev Floor',
    timeLabel: '10:30 AM',
    subtitle: 'Squash the two major sprint bugs to earn the Floor 5 Release Token.',
    customInterior: 'OFFICE_DEV',
    walkBounds: { minX: 10, maxX: 90, minY: 44, maxY: 84 },
    defaultSpawn: { x: 18, y: 74 },
    hotspots: [
      {
        id: 'dev_exit_lobby',
        label: 'Outside Entrance',
        kind: 'portal',
        x: 11,
        y: 78,
        targetZone: 'OFFICE_EXTERIOR',
        spawnX: 42,
        spawnY: 70,
        dialogue: 'Stepping back out onto the red brick entrance.',
      },
      {
        id: 'dev_supply_locker',
        label: 'Dev Supply Locker',
        kind: 'loot',
        x: 24,
        y: 48,
        lootItems: [
          { itemId: 'nc_headphones', quantity: 1 },
          { itemId: 'duck_charm', quantity: 1 },
        ],
        dialogue:
          'Jackpot! You unlocked ANC Studio Headphones (+13 DEF, +20 HP) and the Golden Duck Charm (+6 ATK, +18 MP)! Equip them in Inventory.',
        collectedDialogue: 'The supply locker only has spare sticky notes left.',
      },
      {
        id: 'dev_vending',
        label: 'Vending Terminal',
        kind: 'shop',
        shopId: 'vending_machine',
        x: 50,
        y: 44,
        dialogue: 'Need a Nitro Cold Brew or the Legendary Vim Katana? Stock up here.',
      },
      {
        id: 'dev_co_developer',
        label: 'Co-Dev Partner',
        kind: 'npc',
        npcId: 'dev_partner',
        speakerName: 'Fellow Developer',
        portraitImage: '/src/assets/images/pixel_dev_partner_1797000745042.jpg',
        x: 24,
        y: 67,
        repeatMpHeal: 20,
        lootItems: [
          { itemId: 'so_scroll', quantity: 1 },
          { itemId: 'espresso', quantity: 1 },
        ],
        dialogue:
          'Hey teammate! Good thing you made it — the Frontend Desk is haunted by a NullPointer bug. I pushed helper utils to your branch, plus here’s a StackOverflow Scroll and Double Espresso!',
        collectedDialogue:
          'Quick pair-programming session complete! (+20 Focus MP restored). Let’s squash these bugs and get that PR merged!',
      },
      {
        id: 'dev_qa_olive',
        label: 'QA · Test Lead',
        kind: 'npc',
        npcId: 'qa_olive',
        speakerName: 'QA Engineer (Test Lead)',
        portraitImage: '/src/assets/images/pixel_qa_olive_1797000746899.jpg',
        x: 61,
        y: 53,
        lootItems: [{ itemId: 'samosa', quantity: 1, gold: 25 }],
        dialogue:
          'Heads up! Staging RAM just spiked to 100% by the server rack. Grab this hot Samosa and 25 Gold—use Refactor Slash to crack the Leviathan’s shields!',
        collectedDialogue:
          'Regression suite is standing by! Once both Floor 2 bugs are fixed, the Floor 5 elevator will unlock automatically.',
      },
      {
        id: 'dev_boss_null',
        label: 'NullPointer Bug',
        kind: 'boss',
        bossId: 'null_phantom',
        x: 36,
        y: 68,
        dialogue: 'The Frontend Desk monitors are glitching violently!',
        collectedDialogue:
          'Frontend builds are green and sparkling clean—not a single undefined error in sight.',
      },
      {
        id: 'dev_boss_loop',
        label: 'Server Leviathan',
        kind: 'boss',
        bossId: 'loop_leviathan',
        x: 72,
        y: 66,
        dialogue: 'Warning lights flash red across the staging server rack!',
        collectedDialogue:
          'Server CPU utilization sits at a serene 4%. All pods healthy.',
      },
      {
        id: 'dev_elevator_f5',
        label: 'Floor 5 Elevator',
        kind: 'portal',
        x: 88,
        y: 48,
        targetZone: 'OFFICE_WAR_ROOM',
        spawnX: 18,
        spawnY: 74,
        requiresDefeatedBossIds: ['null_phantom', 'loop_leviathan'],
        lockedMessage:
          'Floor 5 War Room is locked until both the NullPointer Phantom and Infinite Loop Leviathan are fixed!',
        dialogue:
          'DING! Release Candidate Token verified. Ascending to Floor 5 — The War Room...',
      },
    ],
  },

  OFFICE_WAR_ROOM: {
    id: 'OFFICE_WAR_ROOM',
    name: 'Floor 5 · Release War Room',
    timeLabel: '04:45 PM',
    subtitle: 'Crimson foil curtains, golden balloons, and the Final Release Gatekeeper.',
    customInterior: 'OFFICE_WAR_ROOM',
    walkBounds: { minX: 10, maxX: 88, minY: 48, maxY: 84 },
    defaultSpawn: { x: 18, y: 74 },
    hotspots: [
      {
        id: 'war_elevator_down',
        label: 'Down to Floor 2',
        kind: 'portal',
        x: 11,
        y: 78,
        targetZone: 'OFFICE_DEV',
        spawnX: 82,
        spawnY: 56,
        dialogue: 'Heading back down to the Dev Floor.',
      },
      {
        id: 'war_coffee_cart',
        label: 'Sprint Coffee Cart',
        kind: 'rest',
        x: 32,
        y: 62,
        dialogue:
          'You take a calm deep breath and pour a fresh artisan cup. HP & Focus fully restored to 100%!',
        collectedDialogue:
          'HP & Focus restored to 100%. You feel sharp and ready for the final code review.',
      },
      {
        id: 'war_qa_maroon',
        label: 'QA · Release Guard',
        kind: 'npc',
        npcId: 'qa_maroon',
        speakerName: 'QA Engineer (Release Guard)',
        portraitImage: '/src/assets/images/pixel_qa_maroon_1797000745845.jpg',
        x: 49,
        y: 72,
        lootItems: [{ itemId: 'cold_brew', quantity: 1 }],
        dialogue:
          'Welcome to Floor 5! Every automated smoke test is green—only the Boss’s final review remains. Watch out at 50% HP when he triggers Friday 5PM Hotfix Storm. Take my Nitro Cold Brew!',
        collectedDialogue:
          'You’ve got this! Guard or raise Unit Test Barrier when he telegraphs Golden Balloon Barrage.',
      },
      {
        id: 'war_final_boss',
        label: 'Final Boss: Gatekeeper',
        kind: 'boss',
        bossId: 'chief_architect',
        x: 70,
        y: 58,
        dialogue: 'The Release Gatekeeper awaits beneath the golden balloons!',
        collectedDialogue:
          'Release v1.0.0 is live in production! The balloons shimmer in celebration.',
      },
    ],
  },
};

export const MARIO_STAGE_ORDER: MarioStageId[] = [
  'world_1_1',
  'world_1_2',
  'world_1_3',
  'world_1_4',
  'world_2_1',
  'world_2_2',
  'world_2_3',
  'world_2_4',
];

export const MARIO_STAGES: Record<MarioStageId, MarioStageDefinition> = {
  world_1_1: {
    id: 'world_1_1',
    worldCode: 'WORLD 1-1',
    shortCode: '1-1',
    title: 'Morning Home Dash',
    subtitle: 'Wake up, bonk ? blocks for your keyboard & espresso, and dash out the front door!',
    theme: 'home_morning',
    startSign: 'HOME',
    goalSign: 'BUS STOP',
    linkedZone: 'HOME',
    enemyLabels: ['ALARM', 'TYPO', 'SNOOZE', 'SLEEP', 'PING', 'LATE'],
    questionRewards: ['keyboard_mech', 'gold_chain', 'espresso', 'masala_chai', 'samosa'],
    teammate1: {
      name: 'Co-Dev Partner',
      image: GAME_ASSETS.devPartner,
      cheer: 'MORNING!',
    },
    teammate2: {
      name: 'QA · Bug Scout',
      image: GAME_ASSETS.qaPuffer,
      cheer: 'GRAB COFFEE!',
    },
    taskSteps: [
      'Bonk 2+ ? Blocks for Keyboard & Espresso',
      'Stomp 2+ Morning Bugs',
      'Reach the Bus Stop Flagpole',
    ],
    requiredBugsForBonus: 2,
  },
  world_1_2: {
    id: 'world_1_2',
    worldCode: 'WORLD 1-2',
    shortCode: '1-2',
    title: 'Chai Street Sprint',
    subtitle: 'Race across the busy street, grab chai power-ups & clear the 8:55 AM Merge Conflict!',
    theme: 'commute',
    startSign: 'STREET',
    goalSign: 'CROSSWALK',
    linkedBossId: 'merge_conflict',
    linkedZone: 'COMMUTE',
    enemyLabels: ['404', 'GIT', 'DIFF', 'HEAD', 'LAG', 'RUSH'],
    questionRewards: ['commute_jacket', 'masala_chai', 'samosa', 'rubber_duck', 'espresso'],
    teammate1: {
      name: 'QA · Bug Scout',
      image: GAME_ASSETS.qaPuffer,
      cheer: 'QA: WATCH OUT!',
    },
    teammate2: {
      name: 'Co-Dev Partner',
      image: GAME_ASSETS.devPartner,
      cheer: 'MERGE BOSS!',
    },
    taskSteps: [
      'Bonk 2+ ? Blocks for Hoodie & Chai',
      'Stomp 3+ Commute Bugs',
      'Hit Flag → Defeat Merge Conflict Boss',
    ],
    requiredBugsForBonus: 3,
  },
  world_1_3: {
    id: 'world_1_3',
    worldCode: 'WORLD 1-3',
    shortCode: '1-3',
    title: 'Office Tower Balcony Climb',
    subtitle: 'Leap across the staggered concrete balconies of your 5-story Office Tower!',
    theme: 'tower_sky',
    startSign: 'ENTRANCE',
    goalSign: 'LOBBY',
    linkedZone: 'OFFICE_EXTERIOR',
    enemyLabels: ['BADGE', 'WIFI', 'GATE', 'SCAN', 'PING', 'AUTH'],
    questionRewards: ['office_id', 'so_scroll', 'espresso', 'masala_chai', 'rubber_duck'],
    teammate1: {
      name: 'QA · Bug Scout',
      image: GAME_ASSETS.qaPuffer,
      cheer: 'SWIPE IN!',
    },
    teammate2: {
      name: 'QA · Test Lead',
      image: GAME_ASSETS.qaOlive,
      cheer: 'NICE JUMP!',
    },
    taskSteps: [
      'Bonk 2+ Sky ? Blocks for Badge & Scrolls',
      'Stomp 3+ Tower Security Bugs',
      'Reach the Office Lobby Flagpole',
    ],
    requiredBugsForBonus: 3,
  },
  world_1_4: {
    id: 'world_1_4',
    worldCode: 'WORLD 1-4',
    shortCode: '1-4',
    title: 'Floor 2 · Frontend Fix',
    subtitle: 'Jump across glowing UI code blocks to corner the NullPointer Phantom!',
    theme: 'dev_floor',
    startSign: 'FLOOR 2',
    goalSign: 'BUILD OK',
    linkedBossId: 'null_phantom',
    linkedZone: 'OFFICE_DEV',
    enemyLabels: ['NULL', 'NaN', 'CSS', 'DOM', 'ERR', 'PROP'],
    questionRewards: ['nc_headphones', 'so_scroll', 'espresso', 'samosa', 'rubber_duck'],
    teammate1: {
      name: 'Co-Dev Partner',
      image: GAME_ASSETS.devPartner,
      cheer: 'PAIR DEV!',
    },
    teammate2: {
      name: 'QA · Test Lead',
      image: GAME_ASSETS.qaOlive,
      cheer: 'QA: FIX IT!',
    },
    taskSteps: [
      'Bonk 2+ ? Blocks for ANC Headphones',
      'Stomp 3+ Frontend UI Bugs',
      'Hit Build Flag → Fight NullPointer Boss',
    ],
    requiredBugsForBonus: 3,
  },
  world_2_1: {
    id: 'world_2_1',
    worldCode: 'WORLD 2-1',
    shortCode: '2-1',
    title: 'Backend API Pipeworks',
    subtitle: 'Classic Mario Pipe Land! Hop emerald API warp pipes and collect golden coins!',
    theme: 'pipe_world',
    startSign: 'API GATE',
    goalSign: '200 OK',
    linkedZone: 'OFFICE_DEV',
    enemyLabels: ['CORS', '401', 'JSON', 'SQL', 'RATE', '502'],
    questionRewards: ['duck_charm', 'rubber_duck', 'so_scroll', 'espresso', 'samosa'],
    teammate1: {
      name: 'Co-Dev Partner',
      image: GAME_ASSETS.devPartner,
      cheer: 'CLEAN API!',
    },
    teammate2: {
      name: 'QA · Release Guard',
      image: GAME_ASSETS.qaMaroon,
      cheer: '200 OK!',
    },
    taskSteps: [
      'Bonk 2+ ? Blocks for Golden Duck Charm',
      'Stomp 3+ API Pipeline Bugs',
      'Reach the 200 OK Warp Flagpole',
    ],
    requiredBugsForBonus: 3,
  },
  world_2_2: {
    id: 'world_2_2',
    worldCode: 'WORLD 2-2',
    shortCode: '2-2',
    title: 'QA Regression Gauntlet',
    subtitle: 'Sprint through the QA Test Lab with your whole QA squad cheering you onward!',
    theme: 'qa_lab',
    startSign: 'QA LAB',
    goalSign: 'PASSED!',
    linkedZone: 'OFFICE_DEV',
    enemyLabels: ['FLAKY', 'EDGE', 'CASE', 'MOCK', 'FAIL', 'WARN'],
    questionRewards: ['cold_brew', 'so_scroll', 'rubber_duck', 'masala_chai', 'samosa'],
    teammate1: {
      name: 'QA · Test Lead',
      image: GAME_ASSETS.qaOlive,
      cheer: 'ALL GREEN!',
    },
    teammate2: {
      name: 'QA · Release Guard',
      image: GAME_ASSETS.qaMaroon,
      cheer: 'QA PASS!',
    },
    taskSteps: [
      'Bonk 2+ ? Blocks for Cold Brew & Scrolls',
      'Stomp 4+ Flaky Test Bugs',
      'Reach the QA Sign-Off Flagpole',
    ],
    requiredBugsForBonus: 4,
  },
  world_2_3: {
    id: 'world_2_3',
    worldCode: 'WORLD 2-3',
    shortCode: '2-3',
    title: 'Staging Server Dungeon',
    subtitle: 'Descend into the blinking server rack underground to stop the Infinite Loop Leviathan!',
    theme: 'server_dungeon',
    startSign: 'STAGING',
    goalSign: 'DEPLOY',
    linkedBossId: 'loop_leviathan',
    linkedZone: 'OFFICE_DEV',
    enemyLabels: ['500', 'LOOP', 'MEM', 'OOM', 'CPU', 'SYNC'],
    questionRewards: ['cold_brew', 'rubber_duck', 'so_scroll', 'espresso', 'samosa'],
    teammate1: {
      name: 'QA · Test Lead',
      image: GAME_ASSETS.qaOlive,
      cheer: 'BREAK IT!',
    },
    teammate2: {
      name: 'QA · Bug Scout',
      image: GAME_ASSETS.qaPuffer,
      cheer: 'COOL RAM!',
    },
    taskSteps: [
      'Bonk 2+ ? Blocks for Server Power-Ups',
      'Stomp 4+ Memory-Leak Bugs',
      'Hit Deploy Flag → Fight Server Leviathan',
    ],
    requiredBugsForBonus: 4,
  },
  world_2_4: {
    id: 'world_2_4',
    worldCode: 'WORLD 2-4',
    shortCode: '2-4',
    title: 'Floor 5 · Boss Castle',
    subtitle: 'Final Mario Castle beneath crimson curtains & golden balloons — face the Release Boss!',
    theme: 'boss_castle',
    startSign: 'FLOOR 5',
    goalSign: 'RELEASE!',
    linkedBossId: 'chief_architect',
    linkedZone: 'OFFICE_WAR_ROOM',
    enemyLabels: ['PR!', 'SCOPE', '5PM', 'DEMO', 'HOTFIX', 'CRIT'],
    questionRewards: ['vim_katana', 'cold_brew', 'rubber_duck', 'so_scroll', 'masala_chai'],
    teammate1: {
      name: 'QA · Release Guard',
      image: GAME_ASSETS.qaMaroon,
      cheer: 'SHIP IT!',
    },
    teammate2: {
      name: 'Co-Dev Partner',
      image: GAME_ASSETS.devPartner,
      cheer: 'FINAL BOSS!',
    },
    taskSteps: [
      'Bonk 2+ ? Blocks for Vim Katana & Brew',
      'Stomp 4+ Scope-Creep Bugs',
      'Reach Castle Flag → Final Boss Battle!',
    ],
    requiredBugsForBonus: 4,
  },
};

export const QUEST_STEPS = [
  {
    id: 'q_1_1',
    title: '1-1 · Morning Home Dash',
    detail: 'Grab your keyboard & coffee from ? blocks and reach the bus stop.',
    check: (p: PlayerProgress) => Boolean(p.clearedMarioStages?.includes('world_1_1')),
  },
  {
    id: 'q_1_2',
    title: '1-2 · Chai Street & Merge Boss',
    detail: 'Clear Chai Street Sprint and defeat the 8:55 AM Merge Conflict.',
    check: (p: PlayerProgress) => p.defeatedBosses.includes('merge_conflict'),
  },
  {
    id: 'q_1_3',
    title: '1-3 · Office Tower Climb',
    detail: 'Jump across the staggered concrete balconies into the Office Lobby.',
    check: (p: PlayerProgress) => Boolean(p.clearedMarioStages?.includes('world_1_3')),
  },
  {
    id: 'q_1_4',
    title: '1-4 · Frontend Fix & Phantom Boss',
    detail: 'Clear Floor 2 UI blocks and defeat the NullPointer Phantom.',
    check: (p: PlayerProgress) => p.defeatedBosses.includes('null_phantom'),
  },
  {
    id: 'q_2_1',
    title: '2-1 · Backend API Pipeworks',
    detail: 'Hop through the classic warp pipes and stomp API bugs.',
    check: (p: PlayerProgress) => Boolean(p.clearedMarioStages?.includes('world_2_1')),
  },
  {
    id: 'q_2_2',
    title: '2-2 · QA Regression Gauntlet',
    detail: 'Clear the QA Test Lab with your QA teammates.',
    check: (p: PlayerProgress) => Boolean(p.clearedMarioStages?.includes('world_2_2')),
  },
  {
    id: 'q_2_3',
    title: '2-3 · Server Dungeon & Leviathan',
    detail: 'Clear the underground server racks and defeat Infinite Loop Leviathan.',
    check: (p: PlayerProgress) => p.defeatedBosses.includes('loop_leviathan'),
  },
  {
    id: 'q_2_4',
    title: '2-4 · Floor 5 Boss Castle',
    detail: 'Clear the final balloon castle and defeat the Release Gatekeeper!',
    check: (p: PlayerProgress) => p.defeatedBosses.includes('chief_architect'),
  },
];

export function createInitialProgress(): PlayerProgress {
  return {
    level: 1,
    xp: 0,
    xpToNext: 65,
    hp: 100,
    mp: 45,
    gold: 30,
    zone: 'HOME',
    x: 46,
    y: 74,
    facing: 'right',
    equipment: {
      weapon: 'keyboard_membrane',
      armor: 'white_tee',
      accessory: null,
    },
    inventory: [
      { itemId: 'masala_chai', quantity: 1 },
      { itemId: 'espresso', quantity: 1 },
    ],
    collectedHotspots: [],
    defeatedBosses: [],
    clearedMarioStages: [],
    totalTurns: 0,
    startedAt: Date.now(),
  };
}

export function computeDerivedStats(progress: PlayerProgress) {
  const baseMaxHp = 95 + (progress.level - 1) * 20;
  const baseMaxMp = 45 + (progress.level - 1) * 10;
  const baseAtk = 12 + (progress.level - 1) * 4;
  const baseDef = 4 + (progress.level - 1) * 2;
  const baseCrit = 10 + (progress.level - 1) * 2;

  const equippedIds = [
    progress.equipment.weapon,
    progress.equipment.armor,
    progress.equipment.accessory,
  ].filter(Boolean) as string[];

  let maxHp = baseMaxHp;
  let maxMp = baseMaxMp;
  let atk = baseAtk;
  let def = baseDef;
  let crit = baseCrit;

  for (const id of equippedIds) {
    const item = ITEMS[id];
    if (!item) continue;
    maxHp += item.maxHpBonus ?? 0;
    maxMp += item.maxMpBonus ?? 0;
    atk += item.atkBonus ?? 0;
    def += item.defBonus ?? 0;
    crit += item.critBonus ?? 0;
  }

  return { maxHp, maxMp, atk, def, crit: Math.min(60, crit) };
}
