import { 
  BattleState, 
  OwnedPokemon, 
  Move, 
  PokemonType,
  Stats
} from '../types';
import { TypeSystem } from './TypeSystem';
import { getPokemonById, POKEMON_DATA } from '../config/PokemonData';
import { getMoveById } from '../config/MoveData';
import { GAME_CONFIG } from '../config/GameConfig';

export class BattleSystem {
  
  static createBattleState(
    playerTeam: OwnedPokemon[],
    opponentTeam: OwnedPokemon[],
    isWildBattle: boolean = false
  ): BattleState {
    const playerPokemon = playerTeam[0];
    const opponentPokemon = opponentTeam[0];
    
    return {
      playerPokemon,
      opponentPokemon,
      playerTeam,
      opponentTeam,
      turn: playerPokemon.ivs.speed >= opponentPokemon.ivs.speed ? 'player' : 'opponent',
      isWildBattle,
      battleLog: [],
      isFinished: false,
      canCapture: isWildBattle
    };
  }

  static calculateStats(baseStats: Stats, level: number, ivs: Stats, evs: Stats): Stats {
    const stats: Stats = {
      hp: 0,
      attack: 0,
      defense: 0,
      specialAttack: 0,
      specialDefense: 0,
      speed: 0
    };
    
    stats.hp = Math.floor(((2 * baseStats.hp + ivs.hp + Math.floor(evs.hp / 4)) * level) / 100) + level + 10;
    
    for (const stat of ['attack', 'defense', 'specialAttack', 'specialDefense', 'speed'] as const) {
      stats[stat] = Math.floor(
        ((2 * baseStats[stat] + ivs[stat] + Math.floor(evs[stat] / 4)) * level) / 100 + 5
      );
    }
    
    return stats;
  }

  static calculateDamage(
    attacker: OwnedPokemon,
    defender: OwnedPokemon,
    move: Move,
    isCrit: boolean = false
  ): { damage: number; effectiveness: number; isCrit: boolean } {
    const attackerPokemon = getPokemonById(attacker.pokemonId);
    const defenderPokemon = getPokemonById(defender.pokemonId);
    
    if (!attackerPokemon || !defenderPokemon) {
      return { damage: 0, effectiveness: 1, isCrit: false };
    }
    
    const attackerStats = this.calculateStats(
      attackerPokemon.baseStats,
      attacker.level,
      attacker.ivs,
      attacker.evs
    );
    
    const defenderStats = this.calculateStats(
      defenderPokemon.baseStats,
      defender.level,
      defender.ivs,
      defender.evs
    );
    
    const isSpecial = move.category === 'special';
    const attackStat = isSpecial ? attackerStats.specialAttack : attackerStats.attack;
    const defenseStat = isSpecial ? defenderStats.specialDefense : defenderStats.defense;
    
    let level = attacker.level;
    if (isCrit) {
      level *= 2;
    }
    
    const baseDamage = Math.floor((level * 2 / 5 + 2) * move.power * attackStat / defenseStat) / 50 + 2;
    
    const typeMultiplier = TypeSystem.calculateTypeMultiplier(move.type, defenderPokemon.types);
    
    const stab = attackerPokemon.types.includes(move.type) ? 1.5 : 1;
    
    const randomFactor = Math.random() * 0.15 + 0.85;
    
    const damage = Math.floor(baseDamage * typeMultiplier * stab * randomFactor);
    
    return {
      damage: Math.max(1, damage),
      effectiveness: typeMultiplier,
      isCrit
    };
  }

  static isCriticalHit(attackerSpeed: number, baseCritRate: number = 1): boolean {
    const critChance = Math.floor(attackerSpeed / 2) * baseCritRate / 512;
    return Math.random() < critChance;
  }

  static executeMove(
    state: BattleState,
    move: Move,
    isPlayerMove: boolean
  ): BattleState {
    const newState = { ...state, battleLog: [...state.battleLog] };
    
    const attacker = isPlayerMove ? state.playerPokemon : state.opponentPokemon;
    const defender = isPlayerMove ? state.opponentPokemon : state.playerPokemon;
    
    const attackerPokemon = getPokemonById(attacker.pokemonId);
    const defenderPokemon = getPokemonById(defender.pokemonId);
    
    if (!attackerPokemon || !defenderPokemon) {
      return newState;
    }
    
    const attackerName = isPlayerMove ? attackerPokemon.name : defenderPokemon.name;
    newState.battleLog.push(`${attackerName} 使用了 ${move.name}！`);
    
    if (move.accuracy < 100 && Math.random() * 100 > move.accuracy) {
      newState.battleLog.push('但是没有命中...');
      return newState;
    }
    
    if (move.category === 'status') {
      return this.handleStatusMove(newState, move, attacker, defender, isPlayerMove);
    }
    
    const isCrit = this.isCriticalHit(
      this.calculateStats(attackerPokemon.baseStats, attacker.level, attacker.ivs, attacker.evs).speed
    );
    
    const { damage, effectiveness, isCrit: actualCrit } = this.calculateDamage(
      attacker,
      defender,
      move,
      isCrit
    );
    
    if (actualCrit) {
      newState.battleLog.push('击中了要害！');
    }
    
    const effectivenessMessage = TypeSystem.getEffectivenessMessage(move.type, defenderPokemon.types);
    if (effectivenessMessage) {
      newState.battleLog.push(effectivenessMessage);
    }
    
    if (isPlayerMove) {
      newState.opponentPokemon = {
        ...newState.opponentPokemon,
        currentHp: Math.max(0, newState.opponentPokemon.currentHp - damage)
      };
    } else {
      newState.playerPokemon = {
        ...newState.playerPokemon,
        currentHp: Math.max(0, newState.playerPokemon.currentHp - damage)
      };
    }
    
    if (move.effect && move.effect.chance && Math.random() * 100 <= move.effect.chance) {
      newState.battleLog.push('发生了追加效果！');
    }
    
    return this.checkBattleEnd(newState);
  }

  static handleStatusMove(
    state: BattleState,
    move: Move,
    attacker: OwnedPokemon,
    defender: OwnedPokemon,
    isPlayerMove: boolean
  ): BattleState {
    const newState = { ...state, battleLog: [...state.battleLog] };
    
    if (move.effect) {
      switch (move.effect.type) {
        case 'stat_change':
          {
            const target = move.effect.target === 'self' ? attacker : defender;
            const stat = move.effect.stat!;
            const value = move.effect.value!;
            
            const attackerPokemon = getPokemonById(attacker.pokemonId);
            const defenderPokemon = getPokemonById(defender.pokemonId);
            
            if (move.effect.target === 'self' && attackerPokemon) {
              newState.battleLog.push(`${attackerPokemon.name} 的 ${this.getStatName(stat)} ${value > 0 ? '上升' : '下降'}了！`);
            } else if (defenderPokemon) {
              newState.battleLog.push(`${defenderPokemon.name} 的 ${this.getStatName(stat)} ${value > 0 ? '上升' : '下降'}了！`);
            }
          }
          break;
        case 'heal':
          {
            const attackerPokemon = getPokemonById(attacker.pokemonId);
            const stats = attackerPokemon 
              ? this.calculateStats(attackerPokemon.baseStats, attacker.level, attacker.ivs, attacker.evs)
              : { hp: 0 };
            
            const healAmount = Math.floor(stats.hp * 0.5);
            
            if (isPlayerMove) {
              newState.playerPokemon = {
                ...newState.playerPokemon,
                currentHp: Math.min(
                  stats.hp,
                  newState.playerPokemon.currentHp + healAmount
                )
              };
            } else {
              newState.opponentPokemon = {
                ...newState.opponentPokemon,
                currentHp: Math.min(
                  stats.hp,
                  newState.opponentPokemon.currentHp + healAmount
                )
              };
            }
            
            if (attackerPokemon) {
              newState.battleLog.push(`${attackerPokemon.name} 恢复了 HP！`);
            }
          }
          break;
        case 'status':
          {
            const defenderPokemon = getPokemonById(defender.pokemonId);
            
            if (isPlayerMove) {
              newState.opponentPokemon = {
                ...newState.opponentPokemon,
                statusCondition: move.effect.value as string
              };
            } else {
              newState.playerPokemon = {
                ...newState.playerPokemon,
                statusCondition: move.effect.value as string
              };
            }
            
            if (defenderPokemon) {
              newState.battleLog.push(`${defenderPokemon.name} 陷入了 ${this.getStatusName(move.effect.value as string)} 状态！`);
            }
          }
          break;
      }
    }
    
    return newState;
  }

  static checkBattleEnd(state: BattleState): BattleState {
    const newState = { ...state };
    
    if (newState.playerPokemon.currentHp <= 0) {
      const playerPokemonData = getPokemonById(newState.playerPokemon.pokemonId);
      newState.battleLog.push(`${playerPokemonData?.name || '你的宝可梦'} 倒下了！`);
      
      const nextPokemon = newState.playerTeam.find(p => p.currentHp > 0 && p !== newState.playerPokemon);
      
      if (nextPokemon) {
        newState.battleLog.push('你还有其他宝可梦！');
      } else {
        newState.isFinished = true;
        newState.winner = 'opponent';
        newState.battleLog.push('你输掉了这场战斗...');
      }
    }
    
    if (newState.opponentPokemon.currentHp <= 0) {
      const opponentPokemonData = getPokemonById(newState.opponentPokemon.pokemonId);
      newState.battleLog.push(`${opponentPokemonData?.name || '对手的宝可梦'} 倒下了！`);
      
      const nextPokemon = newState.opponentTeam.find(p => p.currentHp > 0 && p !== newState.opponentPokemon);
      
      if (nextPokemon) {
        newState.battleLog.push('对手还有其他宝可梦！');
      } else {
        newState.isFinished = true;
        newState.winner = 'player';
        newState.battleLog.push('你赢得了这场战斗！');
      }
    }
    
    return newState;
  }

  static switchPokemon(state: BattleState, newPokemon: OwnedPokemon, isPlayer: boolean): BattleState {
    const newState = { ...state, battleLog: [...state.battleLog] };
    
    const newPokemonData = getPokemonById(newPokemon.pokemonId);
    const oldPokemonData = getPokemonById(
      isPlayer ? state.playerPokemon.pokemonId : state.opponentPokemon.pokemonId
    );
    
    if (newPokemonData && oldPokemonData) {
      newState.battleLog.push(`回来吧，${oldPokemonData.name}！`);
      newState.battleLog.push(`去吧，${newPokemonData.name}！`);
    }
    
    if (isPlayer) {
      newState.playerPokemon = newPokemon;
    } else {
      newState.opponentPokemon = newPokemon;
    }
    
    return newState;
  }

  static runAway(state: BattleState): { success: boolean; message: string } {
    if (!state.isWildBattle) {
      return { success: false, message: '在训练家对战中不能逃跑！' };
    }
    
    const playerPokemon = getPokemonById(state.playerPokemon.pokemonId);
    const opponentPokemon = getPokemonById(state.opponentPokemon.pokemonId);
    
    if (!playerPokemon || !opponentPokemon) {
      return { success: false, message: '逃跑失败！' };
    }
    
    const playerStats = this.calculateStats(
      playerPokemon.baseStats,
      state.playerPokemon.level,
      state.playerPokemon.ivs,
      state.playerPokemon.evs
    );
    
    const opponentStats = this.calculateStats(
      opponentPokemon.baseStats,
      state.opponentPokemon.level,
      state.opponentPokemon.ivs,
      state.opponentPokemon.evs
    );
    
    const runChance = Math.min(100, (playerStats.speed * 128) / opponentStats.speed + 30);
    
    if (Math.random() * 100 < runChance) {
      return { success: true, message: '成功逃跑了！' };
    }
    
    return { success: false, message: '逃跑失败！' };
  }

  static getStatName(stat: keyof Stats): string {
    const statNames: Record<keyof Stats, string> = {
      hp: 'HP',
      attack: '攻击',
      defense: '防御',
      specialAttack: '特攻',
      specialDefense: '特防',
      speed: '速度'
    };
    return statNames[stat];
  }

  static getStatusName(status: string): string {
    const statusNames: Record<string, string> = {
      burn: '灼伤',
      freeze: '冰冻',
      paralysis: '麻痹',
      poison: '中毒',
      sleep: '睡眠',
      confusion: '混乱'
    };
    return statusNames[status] || status;
  }
}
