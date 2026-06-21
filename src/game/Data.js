// 三國放置自走棋資料庫 (C:\Users\benson\Desktop\三國\src\game\Data.js)

// 兵種定義與基本屬性
export const SOLDIER_TYPES = {
  infantry: {
    name: '步兵',
    code: 'infantry',
    hp: 120,
    atk: 14,
    def: 8,
    spd: 1.5,
    range: 25,
    description: '屬性均衡的近戰兵種，能穩定輸出與承傷。'
  },
  shieldman: {
    name: '盾兵',
    code: 'shieldman',
    hp: 180,
    atk: 10,
    def: 16,
    spd: 1.1,
    range: 20,
    description: '高防禦與高生命，專門抵禦遠程弓箭傷害。'
  },
  cavalry: {
    name: '騎兵',
    code: 'cavalry',
    hp: 140,
    atk: 18,
    def: 6,
    spd: 2.4,
    range: 30,
    description: '極高移動速度與衝鋒能力，能迅速切入敵方後排。'
  },
  spearman: {
    name: '槍兵',
    code: 'spearman',
    hp: 130,
    atk: 16,
    def: 9,
    spd: 1.3,
    range: 32,
    description: '手持長槍，能有效剋制並阻擋騎兵的衝鋒。'
  },
  archer: {
    name: '弓兵',
    code: 'archer',
    hp: 80,
    atk: 20,
    def: 4,
    spd: 1.0,
    range: 180,
    description: '遠程物理輸出，爆發力強，但防禦極低且怕被近身。'
  }
};

// 兵種克制係數矩陣
// attacker 對 defender 的傷害加成
export const COUNTER_MATRIX = {
  spearman: { cavalry: 1.6, infantry: 1.0, shieldman: 0.8, archer: 1.0, spearman: 1.0 },
  cavalry: { archer: 1.6, infantry: 1.3, spearman: 0.6, shieldman: 0.9, cavalry: 1.0 },
  archer: { infantry: 1.3, spearman: 1.3, shieldman: 0.4, cavalry: 0.8, archer: 1.0 },
  shieldman: { archer: 1.1, cavalry: 1.0, spearman: 1.1, infantry: 1.0, shieldman: 1.0 },
  infantry: { spearman: 1.2, shieldman: 1.2, cavalry: 0.8, archer: 1.1, infantry: 1.0 }
};

// 武將資料庫
export const HEROES_DB = {
  // 蜀國三核心與武將
  liubei: {
    id: 'liubei',
    name: '劉備',
    faction: '蜀',
    rarity: 'SSR',
    soldierType: 'infantry',
    hp: 850,
    atk: 65,
    def: 45,
    maxSoldiers: 12,
    description: '蜀漢昭烈帝。以德服人，能為全軍提供持續的治療與護盾。',
    skill: {
      name: '桃園結義',
      desc: '回復全軍武將與士兵 20% 的生命值，並增加 25% 防禦力，持續 5 秒。',
      type: 'heal_buff',
      cooldown: 12000,
      value: 0.20,
      duration: 5000
    }
  },
  guanyu: {
    id: 'guanyu',
    name: '關羽',
    faction: '蜀',
    rarity: 'SSR',
    soldierType: 'spearman',
    hp: 950,
    atk: 88,
    def: 40,
    maxSoldiers: 10,
    description: '武聖關羽，威震華夏。揮舞青龍偃月刀，能對前方敵人造成毁灭性打擊。',
    skill: {
      name: '青龍偃月斬',
      desc: '對前方扇形範圍內的敵人造成相當於攻擊力 3.5 倍的物理傷害。',
      type: 'damage_aoe',
      cooldown: 10000,
      value: 3.5,
      range: 120
    }
  },
  zhangfei: {
    id: 'zhangfei',
    name: '張飛',
    faction: '蜀',
    rarity: 'SSR',
    soldierType: 'shieldman',
    hp: 1100,
    atk: 72,
    def: 55,
    maxSoldiers: 12,
    description: '燕人張翼德，勇冠三軍。一聲怒吼，能震懾並眩暈周圍的敵人。',
    skill: {
      name: '當陽橋怒吼',
      desc: '對自身周圍 150 範圍內的敵軍造成 1.5 倍傷害，並眩暈他們 3 秒。',
      type: 'stun_aoe',
      cooldown: 14000,
      value: 1.5,
      duration: 3000,
      range: 150
    }
  },
  zhaoyun: {
    id: 'zhaoyun',
    name: '趙雲',
    faction: '蜀',
    rarity: 'SSR',
    soldierType: 'cavalry',
    hp: 880,
    atk: 82,
    def: 38,
    maxSoldiers: 10,
    description: '常山趙子龍，渾身是膽。身法極快，能在戰場中穿梭，並獲得短暫無敵。',
    skill: {
      name: '七進七出',
      desc: '化身銀龍在敵陣衝殺，對隨機 3 個敵方將領造成 2.5 倍傷害，並免疫傷害 3 秒。',
      type: 'rush_invuln',
      cooldown: 11000,
      value: 2.5,
      duration: 3000
    }
  },
  zhugeliang: {
    id: 'zhugeliang',
    name: '諸葛亮',
    faction: '蜀',
    rarity: 'SSR',
    soldierType: 'archer',
    hp: 600,
    atk: 95,
    def: 25,
    maxSoldiers: 8,
    description: '臥龍先生，神機妙算。召喚狂風雷電，對敵方全場造成大範圍法術轟炸。',
    skill: {
      name: '八陣圖落雷',
      desc: '召喚天雷，對敵方隨機 3 個軍團區域造成 3 倍法術傷害並降低其攻擊速度 50%，持續 4 秒。',
      type: 'lightning_debuff',
      cooldown: 13000,
      value: 3.0,
      duration: 4000
    }
  },

  // 魏國三核心與武將
  caocao: {
    id: 'caocao',
    name: '曹操',
    faction: '魏',
    rarity: 'SSR',
    soldierType: 'cavalry',
    hp: 920,
    atk: 70,
    def: 48,
    maxSoldiers: 12,
    description: '魏武帝，一代梟雄。霸氣外露，能大幅提升我方士氣與暴擊率。',
    skill: {
      name: '短歌行',
      desc: '使我方全體武將與士兵攻擊速度提升 40%，且暴擊率提升 25%，持續 6 秒。',
      type: 'buff_all',
      cooldown: 13000,
      value: 0.40,
      duration: 6000
    }
  },
  simali: {
    id: 'simali',
    name: '司馬懿',
    faction: '魏',
    rarity: 'SSR',
    soldierType: 'archer',
    hp: 650,
    atk: 90,
    def: 30,
    maxSoldiers: 8,
    description: '塚虎司馬懿，隱忍深謀。釋放冥府鬼神之力，吸取周圍敵人的生命值。',
    skill: {
      name: '鬼神之謀',
      desc: '每秒對全場所有敵軍造成相當於自身攻擊力 50% 的暗影傷害，並將傷害量的 50% 轉化為自身與友軍生命，持續 5 秒。',
      type: 'drain_aoe',
      cooldown: 15000,
      value: 0.5,
      duration: 5000
    }
  },
  xiahoudun: {
    id: 'xiahoudun',
    name: '夏侯惇',
    faction: '魏',
    rarity: 'SR',
    soldierType: 'infantry',
    hp: 980,
    atk: 60,
    def: 42,
    maxSoldiers: 12,
    description: '拔矢啖睛，勇猛無畏。受到的傷害會以反彈的形式返還給攻擊者。',
    skill: {
      name: '剛烈反噬',
      desc: '開啟盾甲，提升防禦 50%，且每次受到攻擊時反彈 40% 的傷害給來源，持續 6 秒。',
      type: 'reflect_shield',
      cooldown: 11000,
      value: 0.4,
      duration: 6000
    }
  },
  xuchu: {
    id: 'xuchu',
    name: '許褚',
    faction: '魏',
    rarity: 'SR',
    soldierType: 'shieldman',
    hp: 1200,
    atk: 58,
    def: 58,
    maxSoldiers: 12,
    description: '虎癡許褚，力大無窮。能夠嘲諷所有敵軍，並獲得極厚護盾。',
    skill: {
      name: '虎癡降世',
      desc: '強制嘲諷周圍 200 範圍的敵軍攻擊自己，並獲得相當於最大生命值 35% 的護盾，持續 5 秒。',
      type: 'taunt_shield',
      cooldown: 12000,
      value: 0.35,
      duration: 5000
    }
  },

  // 吳國三核心與武將
  sunquan: {
    id: 'sunquan',
    name: '孫權',
    faction: '吳',
    rarity: 'SSR',
    soldierType: 'shieldman',
    hp: 950,
    atk: 62,
    def: 50,
    maxSoldiers: 12,
    description: '東吳大帝，江東之主。統御江東子弟，能為隊伍提供強力的防禦光環。',
    skill: {
      name: '制衡天下',
      desc: '召喚防禦光環，使全體友軍受到的所有傷害降低 30%，並每秒恢復 1.5% 最大生命，持續 6 秒。',
      type: 'reduce_damage',
      cooldown: 14000,
      value: 0.30,
      duration: 6000
    }
  },
  zhouyu: {
    id: 'zhouyu',
    name: '周瑜',
    faction: '吳',
    rarity: 'SSR',
    soldierType: 'archer',
    hp: 680,
    atk: 92,
    def: 28,
    maxSoldiers: 10,
    description: '美周郎，談笑間檣櫓灰飛煙滅。召喚熊熊烈火席捲敵陣。',
    skill: {
      name: '火燒赤壁',
      desc: '對敵方半場大範圍引燃烈火，每秒造成 80% 攻擊力的灼燒傷害，持續 6 秒。',
      type: 'burn_aoe',
      cooldown: 12000,
      value: 0.8,
      duration: 6000
    }
  },
  luxun: {
    id: 'luxun',
    name: '陸遜',
    faction: '吳',
    rarity: 'SSR',
    soldierType: 'infantry',
    hp: 800,
    atk: 75,
    def: 38,
    maxSoldiers: 10,
    description: '儒雅名帥，火燒連營。點燃特定敵人，使其在敵群中傳播爆炸傷害。',
    skill: {
      name: '火燒連營',
      desc: '使目標感染火種，3 秒後爆炸造成 3 倍大範圍傷害，並傳染給周圍的敵人。',
      type: 'spread_bomb',
      cooldown: 11000,
      value: 3.0,
      duration: 3000
    }
  },
  sunce: {
    id: 'sunce',
    name: '孫策',
    faction: '吳',
    rarity: 'SR',
    soldierType: 'cavalry',
    hp: 900,
    atk: 78,
    def: 35,
    maxSoldiers: 10,
    description: '江東小霸王。勇猛衝鋒，對目標造成擊退與破甲效果。',
    skill: {
      name: '霸王衝鋒',
      desc: '向最近的敵方武將衝鋒，造成 2 倍傷害並將其擊退，同時降低其防禦力 40% 持續 5 秒。',
      type: 'charge_debuff',
      cooldown: 10000,
      value: 2.0,
      duration: 5000
    }
  },

  // 群雄武將 (招募獲得)
  lvbu: {
    id: 'lvbu',
    name: '呂布',
    faction: '群',
    rarity: 'SSR',
    soldierType: 'cavalry',
    hp: 1200,
    atk: 105,
    def: 45,
    maxSoldiers: 8,
    description: '人中呂布，馬中赤兔。天下無雙的戰神，進入戰場即可震懾八方。',
    skill: {
      name: '神鬼無雙斬',
      desc: '躍向敵陣中心，對周圍大範圍內所有敵人造成 4 倍物理傷害，並擊飛眩暈 2 秒。',
      type: 'leap_stun',
      cooldown: 13000,
      value: 4.0,
      duration: 2000
    }
  },
  diaochan: {
    id: 'diaochan',
    name: '貂蟬',
    faction: '群',
    rarity: 'SSR',
    soldierType: 'archer',
    hp: 580,
    atk: 68,
    def: 22,
    maxSoldiers: 8,
    description: '閉月貂蟬。絕代舞姬，舞姿能魅惑敵人，使其自相殘殺。',
    skill: {
      name: '美人計',
      desc: '隨機魅惑 2 名敵方士兵或 1 名敵方武將，使其為我方戰鬥，持續 5 秒。',
      type: 'charm',
      cooldown: 12000,
      duration: 5000
    }
  },
  diaochan_r: {
    id: 'diaochan_r',
    name: '華雄',
    faction: '群',
    rarity: 'R',
    soldierType: 'spearman',
    hp: 750,
    atk: 52,
    def: 35,
    maxSoldiers: 12,
    description: '董卓麾下猛將，身形高大，善使長刀。',
    skill: {
      name: '狂暴橫掃',
      desc: '對面前敵人進行橫掃，造成 1.8 倍傷害。',
      type: 'damage_aoe',
      cooldown: 9000,
      value: 1.8
    }
  },
  liaohua: {
    id: 'liaohua',
    name: '廖化',
    faction: '蜀',
    rarity: 'R',
    soldierType: 'infantry',
    hp: 800,
    atk: 45,
    def: 38,
    maxSoldiers: 12,
    description: '蜀中無大將，廖化作先鋒。生命值低於 20% 時會獲得一次復活效果。',
    skill: {
      name: '先鋒不屈',
      desc: '當生命值低於 20% 時，立刻回復 40% 的生命值，並在 3 秒內免疫所有死亡傷害。（每場戰鬥觸發一次）',
      type: 'revive_passive',
      cooldown: 99999, // 僅限一次
      value: 0.4,
      duration: 3000
    }
  }
};

// 主線戰役配置
export const CAMPAIGN_STAGES = [
  {
    id: 1,
    chapter: 1,
    name: '黃巾起義 - 涿郡遭遇戰',
    desc: '黃巾軍四處劫掠，在涿郡被剛出山的我軍攔截。擊敗敵方先鋒！',
    enemyPower: 450,
    rewardGold: 1000,
    rewardFood: 800,
    rewardScrolls: 1,
    rewardExp: 100,
    enemies: [
      { id: 'liaohua', level: 1, gridX: 1, gridY: 1 },
      { id: 'diaochan_r', level: 1, gridX: 1, gridY: 2 }
    ]
  },
  {
    id: 2,
    chapter: 1,
    name: '黃巾起義 - 廣宗大決戰',
    desc: '天公將軍張角在此設下雷擊祭壇，召喚雷雲阻擋官軍。擊破張角本營！',
    enemyPower: 1200,
    rewardGold: 2000,
    rewardFood: 1500,
    rewardScrolls: 2,
    rewardExp: 250,
    enemies: [
      { id: 'zhugeliang', level: 2, gridX: 2, gridY: 1 },
      { id: 'liaohua', level: 2, gridX: 1, gridY: 0 },
      { id: 'diaochan_r', level: 2, gridX: 1, gridY: 3 }
    ]
  },
  {
    id: 3,
    chapter: 1,
    name: '討伐董卓 - 汜水關大捷',
    desc: '關前華雄連斬數將，盟軍士氣受挫。速速出陣迎敵！',
    enemyPower: 2200,
    rewardGold: 3500,
    rewardFood: 3000,
    rewardScrolls: 3,
    rewardExp: 500,
    enemies: [
      { id: 'diaochan_r', level: 5, gridX: 1, gridY: 1 },
      { id: 'xiahoudun', level: 4, gridX: 1, gridY: 2 },
      { id: 'xuchu', level: 4, gridX: 1, gridY: 0 }
    ]
  },
  {
    id: 4,
    chapter: 1,
    name: '討伐董卓 - 虎牢關戰呂布',
    desc: '飛將呂布一人一騎立於關前，無人能敵。集結三軍之力，圍剿呂布！',
    enemyPower: 4500,
    rewardGold: 5000,
    rewardFood: 4000,
    rewardScrolls: 5,
    rewardExp: 1000,
    enemies: [
      { id: 'lvbu', level: 8, gridX: 1, gridY: 1 },
      { id: 'diaochan', level: 6, gridX: 2, gridY: 2 },
      { id: 'diaochan_r', level: 6, gridX: 1, gridY: 0 }
    ]
  },
  {
    id: 5,
    chapter: 2,
    name: '群雄逐鹿 - 官渡之戰',
    desc: '袁紹百萬大軍壓境，曹軍主力在烏巢發起突襲。擊潰袁紹先鋒！',
    enemyPower: 8000,
    rewardGold: 10000,
    rewardFood: 8000,
    rewardScrolls: 8,
    rewardExp: 2000,
    enemies: [
      { id: 'caocao', level: 12, gridX: 2, gridY: 1 },
      { id: 'xuchu', level: 11, gridX: 1, gridY: 1 },
      { id: 'xiahoudun', level: 11, gridX: 1, gridY: 2 },
      { id: 'simali', level: 10, gridX: 2, gridY: 0 }
    ]
  },
  {
    id: 6,
    chapter: 2,
    name: '赤壁大戰 - 火燒百萬曹軍',
    desc: '曹操戰船鐵鎖相連，周瑜已布下火攻之計。隨東吳軍團一同發起總攻！',
    enemyPower: 15000,
    rewardGold: 20000,
    rewardFood: 15000,
    rewardScrolls: 10,
    rewardExp: 4000,
    enemies: [
      { id: 'zhouyu', level: 18, gridX: 2, gridY: 1 },
      { id: 'sunquan', level: 18, gridX: 1, gridY: 1 },
      { id: 'luxun', level: 17, gridX: 1, gridY: 2 },
      { id: 'sunce', level: 17, gridX: 1, gridY: 0 },
      { id: 'zhaoyun', level: 16, gridX: 2, gridY: 2 }
    ]
  }
];
