import { MapArea } from '../types';

export const MAP_DATA: Record<string, MapArea> = {
  pallet_town: {
    id: 'pallet_town',
    name: '真新镇',
    description: '一个宁静的小镇，是很多宝可梦训练家的起点。',
    wildPokemon: [],
    connections: ['route_1'],
    npcs: [
      {
        id: 'professor_oak',
        name: '大木博士',
        dialogue: [
          '欢迎来到宝可梦的世界！',
          '我是大木博士，这里的宝可梦研究专家。',
          '在你开始冒险之前，选择一只初始宝可梦吧！'
        ]
      },
      {
        id: 'mom',
        name: '妈妈',
        dialogue: [
          '孩子，你终于要开始你的冒险了！',
          '要好好照顾你的宝可梦哦！',
          '记得经常回来看看！'
        ]
      }
    ],
    shops: {
      items: ['potion', 'pokeball', 'antidote'],
      isPokemart: true
    }
  },
  route_1: {
    id: 'route_1',
    name: '1号道路',
    description: '连接真新镇和常磐市的道路，有很多野生宝可梦。',
    wildPokemon: [
      { pokemonId: 16, minLevel: 3, maxLevel: 5, encounterRate: 30, area: 'grass' },
      { pokemonId: 19, minLevel: 2, maxLevel: 4, encounterRate: 30, area: 'grass' },
      { pokemonId: 10, minLevel: 3, maxLevel: 6, encounterRate: 40, area: 'grass' }
    ],
    connections: ['pallet_town', 'viridian_city'],
    npcs: [
      {
        id: 'youngster',
        name: '少年',
        dialogue: [
          '嘿！看到那边的草丛了吗？',
          '那里有很多野生宝可梦！',
          '小心别被它们打败了！'
        ]
      },
      {
        id: 'lass',
        name: '少女',
        dialogue: [
          '前面就是常磐市了！',
          '那里有宝可梦中心可以恢复你的宝可梦。',
          '还有宝可梦商店可以购买道具哦！'
        ],
        givesItem: 'potion'
      }
    ]
  },
  viridian_city: {
    id: 'viridian_city',
    name: '常磐市',
    description: '一个绿意盎然的城市，有宝可梦中心和商店。',
    wildPokemon: [],
    connections: ['route_1', 'route_22'],
    npcs: [
      {
        id: 'nurse_joy',
        name: '乔伊小姐',
        dialogue: [
          '欢迎来到宝可梦中心！',
          '我会帮你恢复你的宝可梦。',
          '好了，你的宝可梦已经完全恢复了！'
        ]
      },
      {
        id: 'gym_guide',
        name: '道馆向导',
        dialogue: [
          '这里是常磐道馆，由坂木老大坐镇。',
          '不过据说他现在不在...',
          '你可以先去其他地方挑战道馆。'
        ]
      }
    ],
    shops: {
      items: ['potion', 'super_potion', 'pokeball', 'greatball', 'antidote', 'burn_heal', 'parlyz_heal'],
      isPokemart: true
    },
    isGym: true,
    gymLeader: '坂木'
  },
  route_22: {
    id: 'route_22',
    name: '22号道路',
    description: '通往宝可梦联盟的道路，有很多野生宝可梦。',
    wildPokemon: [
      { pokemonId: 16, minLevel: 5, maxLevel: 7, encounterRate: 25, area: 'grass' },
      { pokemonId: 19, minLevel: 4, maxLevel: 6, encounterRate: 25, area: 'grass' },
      { pokemonId: 13, minLevel: 4, maxLevel: 7, encounterRate: 30, area: 'grass' },
      { pokemonId: 10, minLevel: 5, maxLevel: 8, encounterRate: 20, area: 'grass' }
    ],
    connections: ['viridian_city'],
    npcs: [
      {
        id: 'rival_encounter',
        name: '劲敌',
        dialogue: [
          '是你！',
          '怎么样，你的宝可梦变强了吗？',
          '让我来测试一下吧！'
        ],
        isTrainer: true,
        team: [2, 5, 8]
      }
    ]
  }
};

export function getMapAreaById(id: string): MapArea | undefined {
  return MAP_DATA[id];
}

export function getAllMapAreas(): MapArea[] {
  return Object.values(MAP_DATA);
}
