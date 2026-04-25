import { OwnedPokemon, Pokemon, Stats, OwnedMove } from '../types';
import { getPokemonById } from '../config/PokemonData';
import { getMoveById } from '../config/MoveData';
import { BattleSystem } from './BattleSystem';
import { GAME_CONFIG } from '../config/GameConfig';

export class PokemonManager {
  
  static createOwnedPokemon(
    pokemonId: number,
    level: number,
    options?: {
      ivs?: Stats;
      evs?: Stats;
      nickname?: string;
      isShiny?: boolean;
      moves?: string[];
    }
  ): OwnedPokemon | null {
    const pokemon = getPokemonById(pokemonId);
    
    if (!pokemon) {
      return null;
    }
    
    const ivs = options?.ivs || this.generateRandomIVs();
    const evs = options?.evs || {
      hp: 0,
      attack: 0,
      defense: 0,
      specialAttack: 0,
      specialDefense: 0,
      speed: 0
    };
    
    const stats = BattleSystem.calculateStats(pokemon.baseStats, level, ivs, evs);
    
    const moves: OwnedMove[] = [];
    const moveIds = options?.moves || pokemon.moves.slice(0, 4);
    
    for (const moveId of moveIds) {
      const move = getMoveById(moveId);
      if (move) {
        moves.push({
          moveId,
          pp: move.pp,
          maxPp: move.pp
        });
      }
    }
    
    return {
      pokemonId,
      nickname: options?.nickname,
      level,
      experience: this.getExperienceForLevel(level),
      ivs,
      evs,
      currentHp: stats.hp,
      moves,
      heldItem: undefined,
      statusCondition: undefined,
      isShiny: options?.isShiny || false,
      caughtTime: Date.now()
    };
  }

  static generateRandomIVs(): Stats {
    return {
      hp: Math.floor(Math.random() * 32),
      attack: Math.floor(Math.random() * 32),
      defense: Math.floor(Math.random() * 32),
      specialAttack: Math.floor(Math.random() * 32),
      specialDefense: Math.floor(Math.random() * 32),
      speed: Math.floor(Math.random() * 32)
    };
  }

  static getExperienceForLevel(level: number): number {
    return Math.floor(level * level * level);
  }

  static getLevelForExperience(experience: number): number {
    return Math.floor(Math.pow(experience, 1/3));
  }

  static getExperienceToNextLevel(ownedPokemon: OwnedPokemon): number {
    const nextLevelExperience = this.getExperienceForLevel(ownedPokemon.level + 1);
    return Math.max(0, nextLevelExperience - ownedPokemon.experience);
  }

  static addExperience(ownedPokemon: OwnedPokemon, experience: number): { 
    pokemon: OwnedPokemon; leveledUp: boolean; newLevel: number } {
    const newExperience = ownedPokemon.experience + experience;
    const newLevel = this.getLevelForExperience(newExperience);
    
    const leveledUp = newLevel > ownedPokemon.level;
    
    const pokemon = getPokemonById(ownedPokemon.pokemonId);
    let newCurrentHp = ownedPokemon.currentHp;
    
    if (leveledUp && pokemon) {
      const oldStats = BattleSystem.calculateStats(
        pokemon.baseStats,
        ownedPokemon.level,
        ownedPokemon.ivs,
        ownedPokemon.evs
      );
      
      const newStats = BattleSystem.calculateStats(
        pokemon.baseStats,
        newLevel,
        ownedPokemon.ivs,
        ownedPokemon.evs
      );
      
      newCurrentHp = Math.min(
        newStats.hp,
        ownedPokemon.currentHp + (newStats.hp - oldStats.hp)
      );
    }
    
    return {
      pokemon: {
        ...ownedPokemon,
        experience: newExperience,
        level: newLevel,
        currentHp: newCurrentHp
      },
      leveledUp,
      newLevel
    };
  }

  static calculateWildEncounterExperience(
    defeatedPokemon: OwnedPokemon,
    wildPokemon: Pokemon,
    isTrainerBattle: boolean = false
  ): number {
    const baseExperience = this.getExperienceForLevel(wildPokemon.baseStats.hp);
    const levelBonus = defeatedPokemon.level * 10;
    const trainerBonus = isTrainerBattle ? 1.5 : 1;
    
    return Math.floor(baseExperience * trainerBonus + levelBonus);
  }

  static canEvolve(ownedPokemon: OwnedPokemon): { canEvolve: boolean; evolutionId?: number } {
    const pokemon = getPokemonById(ownedPokemon.pokemonId);
    
    if (!pokemon || !pokemon.evolutions) {
      return { canEvolve: false };
    }
    
    for (const evolution of pokemon.evolutions) {
      switch (evolution.method) {
        case 'level':
          if (ownedPokemon.level >= (evolution.level || 0)) {
            return { canEvolve: true, evolutionId: evolution.toPokemonId };
          }
          break;
      }
    }
    
    return { canEvolve: false };
  }

  static evolve(ownedPokemon: OwnedPokemon, evolutionId: number): OwnedPokemon | null {
    const newPokemon = getPokemonById(evolutionId);
    const oldPokemon = getPokemonById(ownedPokemon.pokemonId);
    
    if (!newPokemon || !oldPokemon) {
      return null;
    }
    
    const oldStats = BattleSystem.calculateStats(
      oldPokemon.baseStats,
      ownedPokemon.level,
      ownedPokemon.ivs,
      ownedPokemon.evs
    );
    
    const newStats = BattleSystem.calculateStats(
      newPokemon.baseStats,
      ownedPokemon.level,
      ownedPokemon.ivs,
      ownedPokemon.evs
    );
    
    const hpDifference = newStats.hp - oldStats.hp;
    
    return {
      ...ownedPokemon,
      pokemonId: evolutionId,
      currentHp: Math.min(newStats.hp, ownedPokemon.currentHp + hpDifference),
      moves: [
        ...ownedPokemon.moves,
        ...newPokemon.moves
          .filter(m => !ownedPokemon.moves.some(om => om.moveId === m))
          .slice(0, 4 - ownedPokemon.moves.length)
          .map(moveId => {
            const move = getMoveById(moveId);
            if (!move) return null;
            return {
              moveId,
              pp: move.pp,
              maxPp: move.pp
            };
          })
          .filter(Boolean) as OwnedMove[]
      ].slice(0, 4)
    };
  }

  static healPokemon(ownedPokemon: OwnedPokemon): OwnedPokemon {
    const pokemon = getPokemonById(ownedPokemon.pokemonId);
    
    if (!pokemon) {
      return ownedPokemon;
    }
    
    const stats = BattleSystem.calculateStats(
      pokemon.baseStats,
      ownedPokemon.level,
      ownedPokemon.ivs,
      ownedPokemon.evs
    );
    
    return {
      ...ownedPokemon,
      currentHp: stats.hp,
      statusCondition: undefined,
      moves: ownedPokemon.moves.map(m => ({
        ...m,
        pp: m.maxPp
      }))
    };
  }

  static healAllPokemon(pokemons: OwnedPokemon[]): OwnedPokemon[] {
    return pokemons.map(p => this.healPokemon(p));
  }

  static isFainted(ownedPokemon: OwnedPokemon): boolean {
    return ownedPokemon.currentHp <= 0;
  }

  static hasUsableMoves(ownedPokemon: OwnedPokemon): boolean {
    return ownedPokemon.moves.some(m => m.pp > 0);
  }

  static canBattle(ownedPokemon: OwnedPokemon): boolean {
    return !this.isFainted(ownedPokemon) && this.hasUsableMoves(ownedPokemon);
  }

  static getDisplayStats(ownedPokemon: OwnedPokemon): Stats {
    const pokemon = getPokemonById(ownedPokemon.pokemonId);
    
    if (!pokemon) {
      return {
        hp: 0,
        attack: 0,
        defense: 0,
        specialAttack: 0,
        specialDefense: 0,
        speed: 0
      };
    }
    
    return BattleSystem.calculateStats(
      pokemon.baseStats,
      ownedPokemon.level,
      ownedPokemon.ivs,
      ownedPokemon.evs
    );
  }

  static calculateIVPercentage(ivs: Stats): number {
    const totalMaxIVs = 6 * 31;
    const totalIVs = ivs.hp + ivs.attack + ivs.defense + ivs.specialAttack + ivs.specialDefense + ivs.speed;
    return Math.floor((totalIVs / totalMaxIVs) * 100);
  }
}
