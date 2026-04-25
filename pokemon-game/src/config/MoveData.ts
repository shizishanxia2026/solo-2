import { Move, MoveCategory, PokemonType } from '../types';

export const MOVE_DATA: Record<string, Move> = {
  tackle: {
    id: 'tackle',
    name: '撞击',
    type: 'normal',
    category: 'physical',
    power: 40,
    accuracy: 100,
    pp: 35,
    priority: 0,
    description: '用身体撞击对手。'
  },
  scratch: {
    id: 'scratch',
    name: '抓',
    type: 'normal',
    category: 'physical',
    power: 40,
    accuracy: 100,
    pp: 35,
    priority: 0,
    description: '用锋利的爪子抓挠对手。'
  },
  quick_attack: {
    id: 'quick_attack',
    name: '电光一闪',
    type: 'normal',
    category: 'physical',
    power: 40,
    accuracy: 100,
    pp: 30,
    priority: 1,
    description: '以闪电般的速度攻击对手。'
  },
  bite: {
    id: 'bite',
    name: '咬',
    type: 'normal',
    category: 'physical',
    power: 60,
    accuracy: 100,
    pp: 25,
    priority: 0,
    description: '用锋利的牙齿咬住对手。'
  },
  super_fang: {
    id: 'super_fang',
    name: '必杀门牙',
    type: 'normal',
    category: 'physical',
    power: 0,
    accuracy: 90,
    pp: 10,
    priority: 0,
    description: '用锋利的牙齿攻击，造成对手当前HP的一半伤害。',
    effect: { type: 'damage', value: 0.5 }
  },
  ember: {
    id: 'ember',
    name: '火花',
    type: 'fire',
    category: 'special',
    power: 40,
    accuracy: 100,
    pp: 25,
    priority: 0,
    description: '喷出小火焰攻击对手，有时会造成灼伤。',
    effect: { type: 'status', chance: 10, value: 'burn' }
  },
  flamethrower: {
    id: 'flamethrower',
    name: '喷射火焰',
    type: 'fire',
    category: 'special',
    power: 90,
    accuracy: 100,
    pp: 15,
    priority: 0,
    description: '喷出高温火焰攻击对手，有时会造成灼伤。',
    effect: { type: 'status', chance: 10, value: 'burn' }
  },
  fire_blast: {
    id: 'fire_blast',
    name: '大字爆炎',
    type: 'fire',
    category: 'special',
    power: 110,
    accuracy: 85,
    pp: 5,
    priority: 0,
    description: '喷出大字形的火焰攻击对手，有时会造成灼伤。',
    effect: { type: 'status', chance: 10, value: 'burn' }
  },
  dragon_rage: {
    id: 'dragon_rage',
    name: '龙之怒',
    type: 'dragon',
    category: 'special',
    power: 0,
    accuracy: 100,
    pp: 10,
    priority: 0,
    description: '释放愤怒的冲击波，总是造成40点伤害。',
    effect: { type: 'damage', value: 40 }
  },
  wing_attack: {
    id: 'wing_attack',
    name: '翅膀攻击',
    type: 'flying',
    category: 'physical',
    power: 60,
    accuracy: 100,
    pp: 35,
    priority: 0,
    description: '用坚硬的翅膀拍打对手。'
  },
  water_gun: {
    id: 'water_gun',
    name: '水枪',
    type: 'water',
    category: 'special',
    power: 40,
    accuracy: 100,
    pp: 25,
    priority: 0,
    description: '喷出强力水流攻击对手。'
  },
  bubble: {
    id: 'bubble',
    name: '泡泡',
    type: 'water',
    category: 'special',
    power: 40,
    accuracy: 100,
    pp: 30,
    priority: 0,
    description: '喷出无数泡沫攻击对手，有时会降低对手速度。',
    effect: { type: 'stat_change', chance: 10, stat: 'speed', value: -1, target: 'opponent' }
  },
  hydro_pump: {
    id: 'hydro_pump',
    name: '水炮',
    type: 'water',
    category: 'special',
    power: 110,
    accuracy: 80,
    pp: 5,
    priority: 0,
    description: '喷出高压水柱攻击对手。'
  },
  ice_beam: {
    id: 'ice_beam',
    name: '冰冻光线',
    type: 'ice',
    category: 'special',
    power: 90,
    accuracy: 100,
    pp: 10,
    priority: 0,
    description: '发射冰冻光线攻击对手，有时会造成冰冻。',
    effect: { type: 'status', chance: 10, value: 'freeze' }
  },
  aqua_tail: {
    id: 'aqua_tail',
    name: '水流尾',
    type: 'water',
    category: 'physical',
    power: 90,
    accuracy: 90,
    pp: 10,
    priority: 0,
    description: '用充满水的尾巴横扫对手。'
  },
  vine_whip: {
    id: 'vine_whip',
    name: '藤鞭',
    type: 'grass',
    category: 'physical',
    power: 45,
    accuracy: 100,
    pp: 25,
    priority: 0,
    description: '用细长的藤蔓抽打对手。'
  },
  razor_leaf: {
    id: 'razor_leaf',
    name: '飞叶快刀',
    type: 'grass',
    category: 'physical',
    power: 55,
    accuracy: 95,
    pp: 25,
    priority: 0,
    description: '发射锋利的叶片攻击对手，容易击中要害。'
  },
  solar_beam: {
    id: 'solar_beam',
    name: '阳光烈焰',
    type: 'grass',
    category: 'special',
    power: 120,
    accuracy: 100,
    pp: 10,
    priority: 0,
    description: '在第1回合吸收阳光，第2回合发射强力光束。'
  },
  sludge_bomb: {
    id: 'sludge_bomb',
    name: '污泥炸弹',
    type: 'poison',
    category: 'special',
    power: 90,
    accuracy: 100,
    pp: 10,
    priority: 0,
    description: '投掷肮脏的污泥攻击对手，有时会造成中毒。',
    effect: { type: 'status', chance: 30, value: 'poison' }
  },
  petal_dance: {
    id: 'petal_dance',
    name: '花瓣舞',
    type: 'grass',
    category: 'special',
    power: 120,
    accuracy: 100,
    pp: 10,
    priority: 0,
    description: '旋转着释放花瓣攻击2-3回合，之后会混乱。'
  },
  poison_sting: {
    id: 'poison_sting',
    name: '毒针',
    type: 'poison',
    category: 'physical',
    power: 15,
    accuracy: 100,
    pp: 35,
    priority: 0,
    description: '用毒刺攻击对手，有时会造成中毒。',
    effect: { type: 'status', chance: 30, value: 'poison' }
  },
  string_shot: {
    id: 'string_shot',
    name: '吐丝',
    type: 'bug',
    category: 'status',
    power: 0,
    accuracy: 95,
    pp: 40,
    priority: 0,
    description: '吐出丝降低对手速度。',
    effect: { type: 'stat_change', stat: 'speed', value: -1, target: 'opponent' }
  },
  harden: {
    id: 'harden',
    name: '变硬',
    type: 'normal',
    category: 'status',
    power: 0,
    accuracy: 100,
    pp: 30,
    priority: 0,
    description: '让身体变得坚硬，提高自身防御。',
    effect: { type: 'stat_change', stat: 'defense', value: 1, target: 'self' }
  },
  confusion: {
    id: 'confusion',
    name: '念力',
    type: 'psychic',
    category: 'special',
    power: 50,
    accuracy: 100,
    pp: 25,
    priority: 0,
    description: '用微弱的念力攻击对手，有时会造成混乱。',
    effect: { type: 'status', chance: 10, value: 'confusion' }
  },
  psybeam: {
    id: 'psybeam',
    name: '幻象光线',
    type: 'psychic',
    category: 'special',
    power: 65,
    accuracy: 100,
    pp: 20,
    priority: 0,
    description: '发射神秘的光线攻击对手，有时会造成混乱。',
    effect: { type: 'status', chance: 10, value: 'confusion' }
  },
  gust: {
    id: 'gust',
    name: '烈暴风',
    type: 'flying',
    category: 'special',
    power: 40,
    accuracy: 100,
    pp: 35,
    priority: 0,
    description: '掀起暴风攻击对手。'
  },
  silver_wind: {
    id: 'silver_wind',
    name: '银色旋风',
    type: 'bug',
    category: 'special',
    power: 60,
    accuracy: 100,
    pp: 5,
    priority: 0,
    description: '散布鳞粉攻击对手，有时会提高自身全部能力。',
    effect: { type: 'stat_change', chance: 10, stat: 'attack', value: 1, target: 'self' }
  },
  fury_attack: {
    id: 'fury_attack',
    name: '乱抓',
    type: 'normal',
    category: 'physical',
    power: 15,
    accuracy: 85,
    pp: 20,
    priority: 0,
    description: '用爪子连续攻击2-5次。',
    effect: { type: 'multi_hit', minHits: 2, maxHits: 5 }
  },
  pin_missile: {
    id: 'pin_missile',
    name: '飞弹针',
    type: 'bug',
    category: 'physical',
    power: 25,
    accuracy: 95,
    pp: 20,
    priority: 0,
    description: '发射锋利的针连续攻击2-5次。',
    effect: { type: 'multi_hit', minHits: 2, maxHits: 5 }
  },
  poison_jab: {
    id: 'poison_jab',
    name: '毒击',
    type: 'poison',
    category: 'physical',
    power: 80,
    accuracy: 100,
    pp: 20,
    priority: 0,
    description: '用充满毒素的拳头攻击对手，有时会造成中毒。',
    effect: { type: 'status', chance: 30, value: 'poison' }
  },
  aerial_ace: {
    id: 'aerial_ace',
    name: '燕返',
    type: 'flying',
    category: 'physical',
    power: 60,
    accuracy: 100,
    pp: 20,
    priority: 0,
    description: '以敏捷的攻击，必定命中。'
  },
  hurricane: {
    id: 'hurricane',
    name: '暴风',
    type: 'flying',
    category: 'special',
    power: 110,
    accuracy: 70,
    pp: 10,
    priority: 0,
    description: '掀起强烈的暴风攻击对手，有时会造成混乱。',
    effect: { type: 'status', chance: 30, value: 'confusion' }
  }
};

export function getMoveById(id: string): Move | undefined {
  return MOVE_DATA[id];
}

export function getAllMoves(): Move[] {
  return Object.values(MOVE_DATA);
}
