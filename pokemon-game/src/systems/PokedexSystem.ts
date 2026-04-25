import { Pokemon, OwnedPokemon, PlayerData } from '../types';
import { getPokemonById, getAllPokemon } from '../config/PokemonData';

export class PokedexSystem {
  
  static isSeen(playerData: PlayerData, pokemonId: number): boolean {
    return playerData.pokedexSeen.includes(pokemonId);
  }

  static isCaught(playerData: PlayerData, pokemonId: number): boolean {
    return playerData.pokedexCaught.includes(pokemonId);
  }

  static markAsSeen(playerData: PlayerData, pokemonId: number): PlayerData {
    if (this.isSeen(playerData, pokemonId)) {
      return playerData;
    }
    
    return {
      ...playerData,
      pokedexSeen: [...playerData.pokedexSeen, pokemonId]
    };
  }

  static markAsCaught(playerData: PlayerData, pokemonId: number): PlayerData {
    let newPlayerData = this.markAsSeen(playerData, pokemonId);
    
    if (this.isCaught(newPlayerData, pokemonId)) {
      return newPlayerData;
    }
    
    return {
      ...newPlayerData,
      pokedexCaught: [...newPlayerData.pokedexCaught, pokemonId]
    };
  }

  static markMultipleAsSeen(playerData: PlayerData, pokemonIds: number[]): PlayerData {
    let newPlayerData = { ...playerData };
    
    for (const pokemonId of pokemonIds) {
      newPlayerData = this.markAsSeen(newPlayerData, pokemonId);
    }
    
    return newPlayerData;
  }

  static markMultipleAsCaught(playerData: PlayerData, pokemonIds: number[]): PlayerData {
    let newPlayerData = { ...playerData };
    
    for (const pokemonId of pokemonIds) {
      newPlayerData = this.markAsCaught(newPlayerData, pokemonId);
    }
    
    return newPlayerData;
  }

  static getSeenCount(playerData: PlayerData): number {
    return playerData.pokedexSeen.length;
  }

  static getCaughtCount(playerData: PlayerData): number {
    return playerData.pokedexCaught.length;
  }

  static getTotalPokemonCount(): number {
    return getAllPokemon().length;
  }

  static getPokedexCompletion(playerData: PlayerData): {
    seenPercentage: number;
    caughtPercentage: number;
    seenCount: number;
    caughtCount: number;
    totalCount: number;
  } {
    const totalCount = this.getTotalPokemonCount();
    const seenCount = this.getSeenCount(playerData);
    const caughtCount = this.getCaughtCount(playerData);
    
    return {
      seenPercentage: totalCount > 0 ? Math.floor((seenCount / totalCount) * 100) : 0,
      caughtPercentage: totalCount > 0 ? Math.floor((caughtCount / totalCount) * 100) : 0,
      seenCount,
      caughtCount,
      totalCount
    };
  }

  static getPokedexData(pokemonId: number, playerData: PlayerData): {
    pokemon: Pokemon | undefined;
    isSeen: boolean;
    isCaught: boolean;
  } {
    const pokemon = getPokemonById(pokemonId);
    
    return {
      pokemon,
      isSeen: this.isSeen(playerData, pokemonId),
      isCaught: this.isCaught(playerData, pokemonId)
    };
  }

  static getPokedexList(playerData: PlayerData): Array<{
    pokemonId: number;
    isSeen: boolean;
    isCaught: boolean;
  }> {
    const allPokemon = getAllPokemon();
    
    return allPokemon.map(pokemon => ({
      pokemonId: pokemon.id,
      isSeen: this.isSeen(playerData, pokemon.id),
      isCaught: this.isCaught(playerData, pokemon.id)
    }));
  }

  static getSeenPokemon(playerData: PlayerData): Pokemon[] {
    const allPokemon = getAllPokemon();
    
    return allPokemon.filter(pokemon => this.isSeen(playerData, pokemon.id));
  }

  static getCaughtPokemon(playerData: PlayerData): Pokemon[] {
    const allPokemon = getAllPokemon();
    
    return allPokemon.filter(pokemon => this.isCaught(playerData, pokemon.id));
  }

  static getUnseenPokemon(playerData: PlayerData): Pokemon[] {
    const allPokemon = getAllPokemon();
    
    return allPokemon.filter(pokemon => !this.isSeen(playerData, pokemon.id));
  }

  static getUncaughtPokemon(playerData: PlayerData): Pokemon[] {
    const allPokemon = getAllPokemon();
    
    return allPokemon.filter(pokemon => !this.isCaught(playerData, pokemon.id));
  }

  static canEvolveInto(playerData: PlayerData, pokemonId: number): boolean {
    const pokemon = getPokemonById(pokemonId);
    
    if (!pokemon || !pokemon.evolutions) {
      return false;
    }
    
    for (const evolution of pokemon.evolutions) {
      if (this.isSeen(playerData, evolution.toPokemonId)) {
        return true;
      }
    }
    
    return false;
  }

  static addPokemonToTeam(
    playerData: PlayerData,
    pokemon: OwnedPokemon
  ): {
    success: boolean;
    playerData: PlayerData;
    message: string;
  } {
    const pokemonData = getPokemonById(pokemon.pokemonId);
    
    if (!pokemonData) {
      return {
        success: false,
        playerData,
        message: '无法添加这个宝可梦。'
      };
    }
    
    let newPlayerData = this.markAsCaught(playerData, pokemon.pokemonId);
    
    if (newPlayerData.team.length < 6) {
      return {
        success: true,
        playerData: {
          ...newPlayerData,
          team: [...newPlayerData.team, pokemon]
        },
        message: `${pokemonData.name} 加入了你的队伍！`
      };
    } else {
      return {
        success: true,
        playerData: {
          ...newPlayerData,
          pcPokemon: [...newPlayerData.pcPokemon, pokemon]
        },
        message: `${pokemonData.name} 被传送到了电脑中。`
      };
    }
  }

  static switchPokemonBetweenTeamAndPC(
    playerData: PlayerData,
    teamIndex: number,
    pcIndex: number
  ): {
    success: boolean;
    playerData: PlayerData;
    message: string;
  } {
    if (teamIndex < 0 || teamIndex >= playerData.team.length) {
      return {
        success: false,
        playerData,
        message: '队伍中没有这个宝可梦。'
      };
    }
    
    if (pcIndex < 0 || pcIndex >= playerData.pcPokemon.length) {
      return {
        success: false,
        playerData,
        message: '电脑中没有这个宝可梦。'
      };
    }
    
    const newTeam = [...playerData.team];
    const newPC = [...playerData.pcPokemon];
    
    const temp = newTeam[teamIndex];
    newTeam[teamIndex] = newPC[pcIndex];
    newPC[pcIndex] = temp;
    
    return {
      success: true,
      playerData: {
        ...playerData,
        team: newTeam,
        pcPokemon: newPC
      },
      message: '交换成功！'
    };
  }
}
