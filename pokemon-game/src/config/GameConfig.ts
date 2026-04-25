import { PokemonType } from '../types';

export const GAME_CONFIG = {
  CANVAS_WIDTH: 800,
  CANVAS_HEIGHT: 600,
  MAX_LEVEL: 100,
  EXP_BASE: 100,
  TEAM_SIZE: 6,
  PC_BOX_SIZE: 30,
  WILD_ENCOUNTER_RATE: 0.1,
};

export const TYPE_CHART: Record<PokemonType, Record<PokemonType, number>> = {
  normal: {
    normal: 1, fire: 1, water: 1, grass: 1, electric: 1, psychic: 1, ice: 1, dragon: 1,
    dark: 1, fairy: 1, fighting: 1, flying: 1, poison: 1, ground: 1, rock: 0.5, bug: 1,
    ghost: 0, steel: 0.5
  },
  fire: {
    normal: 1, fire: 0.5, water: 0.5, grass: 2, electric: 1, psychic: 1, ice: 2, dragon: 0.5,
    dark: 1, fairy: 1, fighting: 1, flying: 1, poison: 1, ground: 1, rock: 0.5, bug: 2,
    ghost: 1, steel: 2
  },
  water: {
    normal: 1, fire: 2, water: 0.5, grass: 0.5, electric: 1, psychic: 1, ice: 1, dragon: 0.5,
    dark: 1, fairy: 1, fighting: 1, flying: 1, poison: 1, ground: 2, rock: 2, bug: 1,
    ghost: 1, steel: 1
  },
  grass: {
    normal: 1, fire: 0.5, water: 2, grass: 0.5, electric: 1, psychic: 1, ice: 1, dragon: 0.5,
    dark: 1, fairy: 1, fighting: 1, flying: 0.5, poison: 0.5, ground: 2, rock: 2, bug: 0.5,
    ghost: 1, steel: 0.5
  },
  electric: {
    normal: 1, fire: 1, water: 2, grass: 0.5, electric: 0.5, psychic: 1, ice: 1, dragon: 0.5,
    dark: 1, fairy: 1, fighting: 1, flying: 2, poison: 1, ground: 0, rock: 1, bug: 1,
    ghost: 1, steel: 1
  },
  psychic: {
    normal: 1, fire: 1, water: 1, grass: 1, electric: 1, psychic: 0.5, ice: 1, dragon: 1,
    dark: 0, fairy: 1, fighting: 2, flying: 1, poison: 2, ground: 1, rock: 1, bug: 1,
    ghost: 1, steel: 0.5
  },
  ice: {
    normal: 1, fire: 0.5, water: 0.5, grass: 2, electric: 1, psychic: 1, ice: 0.5, dragon: 2,
    dark: 1, fairy: 1, fighting: 1, flying: 2, poison: 1, ground: 2, rock: 1, bug: 1,
    ghost: 1, steel: 0.5
  },
  dragon: {
    normal: 1, fire: 1, water: 1, grass: 1, electric: 1, psychic: 1, ice: 1, dragon: 2,
    dark: 1, fairy: 0, fighting: 1, flying: 1, poison: 1, ground: 1, rock: 1, bug: 1,
    ghost: 1, steel: 0.5
  },
  dark: {
    normal: 1, fire: 1, water: 1, grass: 1, electric: 1, psychic: 2, ice: 1, dragon: 1,
    dark: 0.5, fairy: 0.5, fighting: 0.5, flying: 1, poison: 1, ground: 1, rock: 1, bug: 1,
    ghost: 2, steel: 1
  },
  fairy: {
    normal: 1, fire: 0.5, water: 1, grass: 1, electric: 1, psychic: 1, ice: 1, dragon: 2,
    dark: 2, fairy: 1, fighting: 2, flying: 1, poison: 0.5, ground: 1, rock: 1, bug: 1,
    ghost: 1, steel: 0.5
  },
  fighting: {
    normal: 2, fire: 1, water: 1, grass: 1, electric: 1, psychic: 0.5, ice: 2, dragon: 1,
    dark: 2, fairy: 0.5, fighting: 1, flying: 0.5, poison: 0.5, ground: 1, rock: 2, bug: 0.5,
    ghost: 0, steel: 2
  },
  flying: {
    normal: 1, fire: 1, water: 1, grass: 2, electric: 0.5, psychic: 1, ice: 1, dragon: 1,
    dark: 1, fairy: 1, fighting: 2, flying: 1, poison: 1, ground: 1, rock: 0.5, bug: 2,
    ghost: 1, steel: 0.5
  },
  poison: {
    normal: 1, fire: 1, water: 1, grass: 2, electric: 1, psychic: 1, ice: 1, dragon: 1,
    dark: 1, fairy: 1, fighting: 1, flying: 1, poison: 0.5, ground: 0.5, rock: 0.5, bug: 1,
    ghost: 0.5, steel: 0
  },
  ground: {
    normal: 1, fire: 2, water: 1, grass: 0.5, electric: 2, psychic: 1, ice: 1, dragon: 1,
    dark: 1, fairy: 1, fighting: 1, flying: 0, poison: 2, ground: 1, rock: 2, bug: 0.5,
    ghost: 1, steel: 2
  },
  rock: {
    normal: 1, fire: 2, water: 1, grass: 1, electric: 1, psychic: 1, ice: 2, dragon: 1,
    dark: 1, fairy: 1, fighting: 0.5, flying: 2, poison: 1, ground: 0.5, rock: 1, bug: 2,
    ghost: 1, steel: 0.5
  },
  bug: {
    normal: 1, fire: 0.5, water: 1, grass: 2, electric: 1, psychic: 2, ice: 1, dragon: 1,
    dark: 2, fairy: 0.5, fighting: 0.5, flying: 0.5, poison: 0.5, ground: 1, rock: 1, bug: 1,
    ghost: 0.5, steel: 0.5
  },
  ghost: {
    normal: 0, fire: 1, water: 1, grass: 1, electric: 1, psychic: 2, ice: 1, dragon: 1,
    dark: 0.5, fairy: 1, fighting: 1, flying: 1, poison: 1, ground: 1, rock: 1, bug: 1,
    ghost: 2, steel: 1
  },
  steel: {
    normal: 1, fire: 0.5, water: 0.5, grass: 1, electric: 0.5, psychic: 1, ice: 2, dragon: 1,
    dark: 1, fairy: 2, fighting: 1, flying: 1, poison: 0, ground: 1, rock: 2, bug: 1,
    ghost: 1, steel: 0.5
  }
};

export const TYPE_COLORS: Record<PokemonType, string> = {
  normal: '#A8A878',
  fire: '#F08030',
  water: '#6890F0',
  grass: '#78C850',
  electric: '#F8D030',
  psychic: '#F85888',
  ice: '#98D8D8',
  dragon: '#7038F8',
  dark: '#705848',
  fairy: '#EE99AC',
  fighting: '#C03028',
  flying: '#A890F0',
  poison: '#A040A0',
  ground: '#E0C068',
  rock: '#B8A038',
  bug: '#A8B820',
  ghost: '#705898',
  steel: '#B8B8D0'
};

export const TYPE_NAMES: Record<PokemonType, string> = {
  normal: '一般',
  fire: '火',
  water: '水',
  grass: '草',
  electric: '电',
  psychic: '超能力',
  ice: '冰',
  dragon: '龙',
  dark: '恶',
  fairy: '妖精',
  fighting: '格斗',
  flying: '飞行',
  poison: '毒',
  ground: '地面',
  rock: '岩石',
  bug: '虫',
  ghost: '幽灵',
  steel: '钢'
};
