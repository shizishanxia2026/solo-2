import { Item, ItemType } from '../types';

export const ITEM_DATA: Record<string, Item> = {
  potion: {
    id: 'potion',
    name: '药水',
    type: 'heal',
    description: '恢复一只宝可梦20点HP。',
    price: 300,
    effect: { type: 'heal_hp', value: 20 }
  },
  super_potion: {
    id: 'super_potion',
    name: '高级药水',
    type: 'heal',
    description: '恢复一只宝可梦50点HP。',
    price: 700,
    effect: { type: 'heal_hp', value: 50 }
  },
  hyper_potion: {
    id: 'hyper_potion',
    name: '超级药水',
    type: 'heal',
    description: '恢复一只宝可梦200点HP。',
    price: 1500,
    effect: { type: 'heal_hp', value: 200 }
  },
  max_potion: {
    id: 'max_potion',
    name: '全满药水',
    type: 'heal',
    description: '完全恢复一只宝可梦的HP。',
    price: 2500,
    effect: { type: 'heal_hp', value: -1 }
  },
  antidote: {
    id: 'antidote',
    name: '解毒药',
    type: 'status_heal',
    description: '治愈一只宝可梦的中毒状态。',
    price: 100,
    effect: { type: 'heal_status', statuses: ['poison'] }
  },
  burn_heal: {
    id: 'burn_heal',
    name: '灼伤药',
    type: 'status_heal',
    description: '治愈一只宝可梦的灼伤状态。',
    price: 250,
    effect: { type: 'heal_status', statuses: ['burn'] }
  },
  ice_heal: {
    id: 'ice_heal',
    name: '解冻药',
    type: 'status_heal',
    description: '解冻一只被冰冻的宝可梦。',
    price: 250,
    effect: { type: 'heal_status', statuses: ['freeze'] }
  },
  awake: {
    id: 'awake',
    name: '清醒药',
    type: 'status_heal',
    description: '让一只睡眠中的宝可梦醒来。',
    price: 200,
    effect: { type: 'heal_status', statuses: ['sleep'] }
  },
  parlyz_heal: {
    id: 'parlyz_heal',
    name: '解麻药',
    type: 'status_heal',
    description: '治愈一只宝可梦的麻痹状态。',
    price: 200,
    effect: { type: 'heal_status', statuses: ['paralysis'] }
  },
  full_heal: {
    id: 'full_heal',
    name: '全满药',
    type: 'status_heal',
    description: '治愈一只宝可梦的所有异常状态。',
    price: 600,
    effect: { type: 'cure_all' }
  },
  full_restore: {
    id: 'full_restore',
    name: '全复药',
    type: 'heal',
    description: '完全恢复一只宝可梦的HP和所有异常状态。',
    price: 3000,
    effect: { type: 'cure_all' }
  },
  pokeball: {
    id: 'pokeball',
    name: '精灵球',
    type: 'pokeball',
    description: '用于捕捉野生宝可梦的道具。',
    price: 200,
    effect: { type: 'capture_bonus', captureRate: 1 }
  },
  greatball: {
    id: 'greatball',
    name: '超级球',
    type: 'pokeball',
    description: '比精灵球更容易捕捉宝可梦。',
    price: 600,
    effect: { type: 'capture_bonus', captureRate: 1.5 }
  },
  ultraball: {
    id: 'ultraball',
    name: '高级球',
    type: 'pokeball',
    description: '捕捉宝可梦的成功率很高。',
    price: 1200,
    effect: { type: 'capture_bonus', captureRate: 2 }
  },
  premierball: {
    id: 'premierball',
    name: '纪念球',
    type: 'pokeball',
    description: '作为纪念品的特殊精灵球。',
    price: 200,
    effect: { type: 'capture_bonus', captureRate: 1 }
  },
  repeatball: {
    id: 'repeatball',
    name: '重复球',
    type: 'pokeball',
    description: '对已经捕捉过的宝可梦效果更好。',
    price: 1000,
    effect: { type: 'capture_bonus', captureRate: 1 }
  },
  timerball: {
    id: 'timerball',
    name: '计时球',
    type: 'pokeball',
    description: '回合数越多，捕捉成功率越高。',
    price: 1000,
    effect: { type: 'capture_bonus', captureRate: 1 }
  },
  quickball: {
    id: 'quickball',
    name: '先机球',
    type: 'pokeball',
    description: '战斗开始时使用效果最好。',
    price: 1000,
    effect: { type: 'capture_bonus', captureRate: 1 }
  },
  duskball: {
    id: 'duskball',
    name: '黑暗球',
    type: 'pokeball',
    description: '在夜晚或洞穴中效果更好。',
    price: 1000,
    effect: { type: 'capture_bonus', captureRate: 1 }
  },
  healball: {
    id: 'healball',
    name: '治愈球',
    type: 'pokeball',
    description: '捕捉后恢复宝可梦的HP和异常状态。',
    price: 300,
    effect: { type: 'capture_bonus', captureRate: 1 }
  },
  nestball: {
    id: 'nestball',
    name: '巢穴球',
    type: 'pokeball',
    description: '对等级低的宝可梦效果更好。',
    price: 1000,
    effect: { type: 'capture_bonus', captureRate: 1 }
  },
  netball: {
    id: 'netball',
    name: '捕网球',
    type: 'pokeball',
    description: '对水属性和虫属性宝可梦效果更好。',
    price: 1000,
    effect: { type: 'capture_bonus', captureRate: 1 }
  },
  diveball: {
    id: 'diveball',
    name: '潜水球',
    type: 'pokeball',
    description: '对在水中的宝可梦效果更好。',
    price: 1000,
    effect: { type: 'capture_bonus', captureRate: 1 }
  },
  luxuryball: {
    id: 'luxuryball',
    name: '豪华球',
    type: 'pokeball',
    description: '让捕捉到的宝可梦更容易亲近。',
    price: 1000,
    effect: { type: 'capture_bonus', captureRate: 1 }
  },
  masterball: {
    id: 'masterball',
    name: '大师球',
    type: 'pokeball',
    description: '必定能捕捉到任何宝可梦。',
    price: 0,
    effect: { type: 'capture_bonus', captureRate: 255 }
  },
  hp_up: {
    id: 'hp_up',
    name: 'HP增强剂',
    type: 'held_item',
    description: '提高一只宝可梦的HP基础点数。',
    price: 9800,
    effect: { type: 'ev_boost', stat: 'hp', value: 10 }
  },
  protein: {
    id: 'protein',
    name: '蛋白质',
    type: 'held_item',
    description: '提高一只宝可梦的攻击基础点数。',
    price: 9800,
    effect: { type: 'ev_boost', stat: 'attack', value: 10 }
  },
  iron: {
    id: 'iron',
    name: '铁',
    type: 'held_item',
    description: '提高一只宝可梦的防御基础点数。',
    price: 9800,
    effect: { type: 'ev_boost', stat: 'defense', value: 10 }
  },
  calcium: {
    id: 'calcium',
    name: '钙',
    type: 'held_item',
    description: '提高一只宝可梦的特攻基础点数。',
    price: 9800,
    effect: { type: 'ev_boost', stat: 'specialAttack', value: 10 }
  },
  zinc: {
    id: 'zinc',
    name: '锌',
    type: 'held_item',
    description: '提高一只宝可梦的特防基础点数。',
    price: 9800,
    effect: { type: 'ev_boost', stat: 'specialDefense', value: 10 }
  },
  carbos: {
    id: 'carbos',
    name: '神奇糖果',
    type: 'held_item',
    description: '提高一只宝可梦的速度基础点数。',
    price: 9800,
    effect: { type: 'ev_boost', stat: 'speed', value: 10 }
  },
  rare_candy: {
    id: 'rare_candy',
    name: '神奇糖果',
    type: 'key_item',
    description: '让一只宝可梦升一级。',
    price: 0,
    effect: { type: 'stat_boost', stat: 'hp', value: 1 }
  }
};

export function getItemById(id: string): Item | undefined {
  return ITEM_DATA[id];
}

export function getAllItems(): Item[] {
  return Object.values(ITEM_DATA);
}
