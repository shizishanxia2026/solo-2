import { Pokemon, PokemonType } from '../types';

export const POKEMON_DATA: Record<number, Pokemon> = {
  1: {
    id: 1,
    name: '妙蛙种子',
    types: ['grass', 'poison'],
    baseStats: {
      hp: 45,
      attack: 49,
      defense: 49,
      specialAttack: 65,
      specialDefense: 65,
      speed: 45
    },
    moves: ['tackle', 'vine_whip', 'razor_leaf', 'solar_beam'],
    evolutions: [
      { toPokemonId: 2, method: 'level', level: 16 }
    ],
    description: '当它背上的种子长大时，会开出美丽的花朵。它喜欢在阳光下睡觉。'
  },
  2: {
    id: 2,
    name: '妙蛙草',
    types: ['grass', 'poison'],
    baseStats: {
      hp: 60,
      attack: 62,
      defense: 63,
      specialAttack: 80,
      specialDefense: 80,
      speed: 60
    },
    moves: ['tackle', 'vine_whip', 'razor_leaf', 'solar_beam', 'sludge_bomb'],
    evolutions: [
      { toPokemonId: 3, method: 'level', level: 32 }
    ],
    description: '它背上的花蕾开始绽放。当它进化完全时，花朵会完全盛开。'
  },
  3: {
    id: 3,
    name: '妙蛙花',
    types: ['grass', 'poison'],
    baseStats: {
      hp: 80,
      attack: 82,
      defense: 83,
      specialAttack: 100,
      specialDefense: 100,
      speed: 80
    },
    moves: ['tackle', 'vine_whip', 'razor_leaf', 'solar_beam', 'sludge_bomb', 'petal_dance'],
    description: '它背上的巨大花朵盛开着，散发着迷人的香气。据说这种香气能治愈心灵的伤痛。'
  },
  4: {
    id: 4,
    name: '小火龙',
    types: ['fire'],
    baseStats: {
      hp: 39,
      attack: 52,
      defense: 43,
      specialAttack: 60,
      specialDefense: 50,
      speed: 65
    },
    moves: ['scratch', 'ember', 'flamethrower', 'fire_blast'],
    evolutions: [
      { toPokemonId: 5, method: 'level', level: 16 }
    ],
    description: '它尾巴上的火焰是它生命力的象征。如果火焰熄灭，它就会死去。'
  },
  5: {
    id: 5,
    name: '火恐龙',
    types: ['fire'],
    baseStats: {
      hp: 58,
      attack: 64,
      defense: 58,
      specialAttack: 80,
      specialDefense: 65,
      speed: 80
    },
    moves: ['scratch', 'ember', 'flamethrower', 'fire_blast', 'dragon_rage'],
    evolutions: [
      { toPokemonId: 6, method: 'level', level: 36 }
    ],
    description: '它变得更加凶猛，爪子和牙齿都变得锋利。它能用火焰熔化岩石。'
  },
  6: {
    id: 6,
    name: '喷火龙',
    types: ['fire', 'flying'],
    baseStats: {
      hp: 78,
      attack: 84,
      defense: 78,
      specialAttack: 109,
      specialDefense: 85,
      speed: 100
    },
    moves: ['scratch', 'ember', 'flamethrower', 'fire_blast', 'dragon_rage', 'wing_attack'],
    description: '传说中的强大龙类宝可梦。它能喷出摄氏1000度的火焰，融化一切。'
  },
  7: {
    id: 7,
    name: '杰尼龟',
    types: ['water'],
    baseStats: {
      hp: 44,
      attack: 48,
      defense: 65,
      specialAttack: 50,
      specialDefense: 64,
      speed: 43
    },
    moves: ['tackle', 'water_gun', 'bubble', 'hydro_pump'],
    evolutions: [
      { toPokemonId: 8, method: 'level', level: 16 }
    ],
    description: '它的背壳不仅用于保护，还能减少水中的阻力，让它游得更快。'
  },
  8: {
    id: 8,
    name: '卡咪龟',
    types: ['water'],
    baseStats: {
      hp: 59,
      attack: 63,
      defense: 80,
      specialAttack: 65,
      specialDefense: 80,
      speed: 58
    },
    moves: ['tackle', 'water_gun', 'bubble', 'hydro_pump', 'ice_beam'],
    evolutions: [
      { toPokemonId: 9, method: 'level', level: 36 }
    ],
    description: '它的尾巴像海浪一样飘动。它被认为是长寿的象征。'
  },
  9: {
    id: 9,
    name: '水箭龟',
    types: ['water'],
    baseStats: {
      hp: 79,
      attack: 83,
      defense: 100,
      specialAttack: 85,
      specialDefense: 105,
      speed: 78
    },
    moves: ['tackle', 'water_gun', 'bubble', 'hydro_pump', 'ice_beam', 'aqua_tail'],
    description: '它的背壳上有两门水炮，可以发射高压水柱，威力足以击穿钢板。'
  },
  10: {
    id: 10,
    name: '绿毛虫',
    types: ['bug'],
    baseStats: {
      hp: 45,
      attack: 30,
      defense: 35,
      specialAttack: 20,
      specialDefense: 20,
      speed: 45
    },
    moves: ['tackle', 'string_shot'],
    evolutions: [
      { toPokemonId: 11, method: 'level', level: 7 }
    ],
    description: '它的身体柔软，容易被踩扁。但它会用丝缠住敌人来保护自己。'
  },
  11: {
    id: 11,
    name: '铁甲蛹',
    types: ['bug'],
    baseStats: {
      hp: 50,
      attack: 20,
      defense: 55,
      specialAttack: 25,
      specialDefense: 25,
      speed: 30
    },
    moves: ['harden'],
    evolutions: [
      { toPokemonId: 12, method: 'level', level: 10 }
    ],
    description: '它在蛹中一动不动，等待着进化的时刻。虽然看起来很脆弱，但它的外壳其实很硬。'
  },
  12: {
    id: 12,
    name: '巴大蝶',
    types: ['bug', 'flying'],
    baseStats: {
      hp: 60,
      attack: 45,
      defense: 50,
      specialAttack: 80,
      specialDefense: 80,
      speed: 70
    },
    moves: ['confusion', 'psybeam', 'gust', 'silver_wind'],
    description: '它的翅膀上覆盖着美丽的鳞粉。据说鳞粉的颜色会根据它的心情变化。'
  },
  13: {
    id: 13,
    name: '独角虫',
    types: ['bug', 'poison'],
    baseStats: {
      hp: 40,
      attack: 35,
      defense: 30,
      specialAttack: 20,
      specialDefense: 20,
      speed: 50
    },
    moves: ['tackle', 'string_shot', 'poison_sting'],
    evolutions: [
      { toPokemonId: 14, method: 'level', level: 7 }
    ],
    description: '它头上的毒针很危险，但身体却很柔软。它喜欢在草丛中觅食。'
  },
  14: {
    id: 14,
    name: '铁壳昆',
    types: ['bug', 'poison'],
    baseStats: {
      hp: 45,
      attack: 25,
      defense: 50,
      specialAttack: 25,
      specialDefense: 25,
      speed: 35
    },
    moves: ['harden'],
    evolutions: [
      { toPokemonId: 15, method: 'level', level: 10 }
    ],
    description: '它悬挂在树枝上等待进化。虽然看起来很安静，但它的毒针依然很危险。'
  },
  15: {
    id: 15,
    name: '大针蜂',
    types: ['bug', 'poison'],
    baseStats: {
      hp: 65,
      attack: 80,
      defense: 40,
      specialAttack: 45,
      specialDefense: 80,
      speed: 75
    },
    moves: ['fury_attack', 'pin_missile', 'poison_jab', 'aerial_ace'],
    description: '它是非常凶猛的宝可梦，会用毒针攻击任何入侵者。它的飞行速度很快。'
  },
  16: {
    id: 16,
    name: '波波',
    types: ['normal', 'flying'],
    baseStats: {
      hp: 40,
      attack: 45,
      defense: 40,
      specialAttack: 35,
      specialDefense: 35,
      speed: 56
    },
    moves: ['tackle', 'gust', 'wing_attack'],
    evolutions: [
      { toPokemonId: 17, method: 'level', level: 18 }
    ],
    description: '它很胆小，容易受惊。但当它被训练后，会成为非常可靠的伙伴。'
  },
  17: {
    id: 17,
    name: '比比鸟',
    types: ['normal', 'flying'],
    baseStats: {
      hp: 63,
      attack: 60,
      defense: 55,
      specialAttack: 50,
      specialDefense: 50,
      speed: 71
    },
    moves: ['tackle', 'gust', 'wing_attack', 'aerial_ace'],
    evolutions: [
      { toPokemonId: 18, method: 'level', level: 36 }
    ],
    description: '它的领地意识很强，会用爪子攻击入侵者。它的视力很好，能从高空发现猎物。'
  },
  18: {
    id: 18,
    name: '比雕',
    types: ['normal', 'flying'],
    baseStats: {
      hp: 83,
      attack: 80,
      defense: 75,
      specialAttack: 70,
      specialDefense: 70,
      speed: 101
    },
    moves: ['tackle', 'gust', 'wing_attack', 'aerial_ace', 'hurricane'],
    description: '它是传说中的神鸟，拥有惊人的飞行能力。据说它能在一天内环游世界。'
  },
  19: {
    id: 19,
    name: '小拉达',
    types: ['normal'],
    baseStats: {
      hp: 30,
      attack: 56,
      defense: 35,
      specialAttack: 25,
      specialDefense: 35,
      speed: 72
    },
    moves: ['tackle', 'quick_attack', 'bite'],
    evolutions: [
      { toPokemonId: 20, method: 'level', level: 20 }
    ],
    description: '它的繁殖能力很强，数量很多。但它的牙齿很锋利，能咬断任何东西。'
  },
  20: {
    id: 20,
    name: '拉达',
    types: ['normal'],
    baseStats: {
      hp: 55,
      attack: 81,
      defense: 60,
      specialAttack: 50,
      specialDefense: 70,
      speed: 97
    },
    moves: ['tackle', 'quick_attack', 'bite', 'super_fang'],
    description: '它变得更大更强壮了。它的胡须能感知周围的环境，帮助它在黑暗中行动。'
  }
};

export function getPokemonById(id: number): Pokemon | undefined {
  return POKEMON_DATA[id];
}

export function getAllPokemon(): Pokemon[] {
  return Object.values(POKEMON_DATA);
}
