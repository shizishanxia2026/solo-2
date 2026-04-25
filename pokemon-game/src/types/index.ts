export type PokemonType = 
  | 'normal' 
  | 'fire' 
  | 'water' 
  | 'grass' 
  | 'electric' 
  | 'psychic' 
  | 'ice' 
  | 'dragon' 
  | 'dark' 
  | 'fairy'
  | 'fighting'
  | 'flying'
  | 'poison'
  | 'ground'
  | 'rock'
  | 'bug'
  | 'ghost'
  | 'steel';

export type MoveCategory = 'physical' | 'special' | 'status';

export type ItemType = 'heal' | 'status_heal' | 'pokeball' | 'key_item' | 'held_item';

export type Stats = {
  hp: number;
  attack: number;
  defense: number;
  specialAttack: number;
  specialDefense: number;
  speed: number;
};

export type Pokemon = {
  id: number;
  name: string;
  types: PokemonType[];
  baseStats: Stats;
  moves: string[];
  evolutions?: EvolutionData[];
  description: string;
  sprite?: string;
};

export type OwnedPokemon = {
  pokemonId: number;
  nickname?: string;
  level: number;
  experience: number;
  ivs: Stats;
  evs: Stats;
  currentHp: number;
  moves: OwnedMove[];
  heldItem?: string;
  statusCondition?: string;
  isShiny: boolean;
  caughtTime: number;
};

export type OwnedMove = {
  moveId: string;
  pp: number;
  maxPp: number;
};

export type Move = {
  id: string;
  name: string;
  type: PokemonType;
  category: MoveCategory;
  power: number;
  accuracy: number;
  pp: number;
  priority: number;
  description: string;
  effect?: MoveEffect;
};

export type MoveEffect = {
  type: 'damage' | 'stat_change' | 'status' | 'heal' | 'recoil' | 'multi_hit';
  chance?: number;
  value?: number;
  stat?: keyof Stats;
  target?: 'self' | 'opponent';
  minHits?: number;
  maxHits?: number;
};

export type EvolutionData = {
  toPokemonId: number;
  method: 'level' | 'stone' | 'trade' | 'friendship';
  requirement?: number | string;
  level?: number;
  stone?: string;
};

export type Item = {
  id: string;
  name: string;
  type: ItemType;
  description: string;
  price?: number;
  effect?: ItemEffect;
};

export type ItemEffect = {
  type: 'heal_hp' | 'heal_status' | 'cure_all' | 'capture_bonus' | 'stat_boost' | 'ev_boost';
  value?: number;
  stat?: keyof Stats;
  statuses?: string[];
  captureRate?: number;
};

export type BattleState = {
  playerPokemon: OwnedPokemon;
  opponentPokemon: OwnedPokemon;
  playerTeam: OwnedPokemon[];
  opponentTeam: OwnedPokemon[];
  turn: 'player' | 'opponent';
  isWildBattle: boolean;
  wildPokemon?: Pokemon;
  battleLog: string[];
  isFinished: boolean;
  winner?: 'player' | 'opponent';
  canCapture: boolean;
};

export type PlayerData = {
  name: string;
  team: OwnedPokemon[];
  pcPokemon: OwnedPokemon[];
  inventory: InventoryItem[];
  money: number;
  badges: number;
  currentLocation: string;
  pokedexSeen: number[];
  pokedexCaught: number[];
  gameTime: number;
};

export type InventoryItem = {
  itemId: string;
  quantity: number;
};

export type MapArea = {
  id: string;
  name: string;
  description: string;
  wildPokemon: WildPokemonData[];
  connections: string[];
  npcs: NPCData[];
  shops?: ShopData;
  isGym?: boolean;
  gymLeader?: string;
};

export type WildPokemonData = {
  pokemonId: number;
  minLevel: number;
  maxLevel: number;
  encounterRate: number;
  area?: 'grass' | 'water' | 'cave' | 'fishing';
};

export type NPCData = {
  id: string;
  name: string;
  dialogue: string[];
  isTrainer?: boolean;
  team?: number[];
  givesItem?: string;
  isGymLeader?: boolean;
};

export type ShopData = {
  items: string[];
  isPokemart: boolean;
};
