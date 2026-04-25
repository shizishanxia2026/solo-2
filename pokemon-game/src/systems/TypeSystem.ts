import { PokemonType } from '../types';
import { TYPE_CHART } from '../config/GameConfig';

export class TypeSystem {
  
  static getTypeEffectiveness(attackType: PokemonType, defenseType: PokemonType): number {
    if (!TYPE_CHART[attackType] || !TYPE_CHART[attackType][defenseType]) {
      return 1;
    }
    return TYPE_CHART[attackType][defenseType];
  }

  static calculateTypeMultiplier(attackType: PokemonType, defenseTypes: PokemonType[]): number {
    let multiplier = 1;
    
    for (const defenseType of defenseTypes) {
      const effectiveness = this.getTypeEffectiveness(attackType, defenseType);
      multiplier *= effectiveness;
    }
    
    return multiplier;
  }

  static isSuperEffective(attackType: PokemonType, defenseTypes: PokemonType[]): boolean {
    return this.calculateTypeMultiplier(attackType, defenseTypes) > 1;
  }

  static isNotVeryEffective(attackType: PokemonType, defenseTypes: PokemonType[]): boolean {
    const multiplier = this.calculateTypeMultiplier(attackType, defenseTypes);
    return multiplier < 1 && multiplier > 0;
  }

  static hasNoEffect(attackType: PokemonType, defenseTypes: PokemonType[]): boolean {
    return this.calculateTypeMultiplier(attackType, defenseTypes) === 0;
  }

  static getEffectivenessMessage(attackType: PokemonType, defenseTypes: PokemonType[]): string {
    const multiplier = this.calculateTypeMultiplier(attackType, defenseTypes);
    
    if (multiplier === 0) {
      return '没有效果...';
    } else if (multiplier < 0.5) {
      return '效果不是很好...';
    } else if (multiplier < 1) {
      return '效果不是很好...';
    } else if (multiplier === 1) {
      return '';
    } else if (multiplier < 2) {
      return '效果拔群！';
    } else {
      return '效果非常拔群！';
    }
  }

  static getStrongAgainst(type: PokemonType): PokemonType[] {
    const strong: PokemonType[] = [];
    
    for (const otherType of Object.keys(TYPE_CHART[type]) as PokemonType[]) {
      if (TYPE_CHART[type][otherType] > 1) {
        strong.push(otherType);
      }
    }
    
    return strong;
  }

  static getWeakAgainst(type: PokemonType): PokemonType[] {
    const weak: PokemonType[] = [];
    
    for (const otherType of Object.keys(TYPE_CHART[type]) as PokemonType[]) {
      if (TYPE_CHART[type][otherType] < 1 && TYPE_CHART[type][otherType] > 0) {
        weak.push(otherType);
      }
    }
    
    return weak;
  }

  static getImmuneTo(type: PokemonType): PokemonType[] {
    const immune: PokemonType[] = [];
    
    for (const otherType of Object.keys(TYPE_CHART[type]) as PokemonType[]) {
      if (TYPE_CHART[type][otherType] === 0) {
        immune.push(otherType);
      }
    }
    
    return immune;
  }
}
