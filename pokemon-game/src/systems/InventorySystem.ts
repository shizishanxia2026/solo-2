import { InventoryItem, OwnedPokemon, Item } from '../types';
import { getItemById } from '../config/ItemData';
import { PokemonManager } from './PokemonManager';

export class InventorySystem {
  
  static addItem(inventory: InventoryItem[], itemId: string, quantity: number = 1): InventoryItem[] {
    const newInventory = [...inventory];
    
    const existingItem = newInventory.find(i => i.itemId === itemId);
    
    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      newInventory.push({
        itemId,
        quantity
      });
    }
    
    return newInventory;
  }

  static removeItem(inventory: InventoryItem[], itemId: string, quantity: number = 1): InventoryItem[] {
    const newInventory = [...inventory];
    
    const existingItem = newInventory.find(i => i.itemId === itemId);
    
    if (existingItem) {
      existingItem.quantity -= quantity;
      
      if (existingItem.quantity <= 0) {
        const index = newInventory.indexOf(existingItem);
        if (index > -1) {
          newInventory.splice(index, 1);
        }
      }
    }
    
    return newInventory;
  }

  static getItemCount(inventory: InventoryItem[], itemId: string): number {
    const item = inventory.find(i => i.itemId === itemId);
    return item ? item.quantity : 0;
  }

  static hasItem(inventory: InventoryItem[], itemId: string): boolean {
    return this.getItemCount(inventory, itemId) > 0;
  }

  static canUseItem(itemId: string, targetPokemon?: OwnedPokemon): boolean {
    const item = getItemById(itemId);
    
    if (!item) {
      return false;
    }
    
    if (!targetPokemon) {
      return false;
    }
    
    switch (item.type) {
      case 'heal':
        return !PokemonManager.isFainted(targetPokemon) && targetPokemon.currentHp < PokemonManager.getDisplayStats(targetPokemon).hp;
      case 'status_heal':
        return !PokemonManager.isFainted(targetPokemon) && !!targetPokemon.statusCondition;
      case 'pokeball':
        return true;
      default:
        return true;
    }
  }

  static useHealItem(
    inventory: InventoryItem[],
    itemId: string,
    targetPokemon: OwnedPokemon
  ): {
    success: boolean;
    inventory: InventoryItem[];
    pokemon: OwnedPokemon;
    message: string;
  } {
    const item = getItemById(itemId);
    
    if (!item || item.type !== 'heal' || !item.effect) {
      return {
        success: false,
        inventory,
        pokemon: targetPokemon,
        message: '无法使用这个道具。'
      };
    }
    
    if (!this.hasItem(inventory, itemId)) {
      return {
        success: false,
        inventory,
        pokemon: targetPokemon,
        message: '没有这个道具了。'
      };
    }
    
    const pokemon = getItemById(targetPokemon.pokemonId);
    if (!pokemon) {
      return {
        success: false,
        inventory,
        pokemon: targetPokemon,
        message: '找不到这个宝可梦。'
      };
    }
    
    const maxHp = PokemonManager.getDisplayStats(targetPokemon).hp;
    let healAmount: number;
    
    if (item.effect.value === -1) {
      healAmount = maxHp - targetPokemon.currentHp;
    } else {
      healAmount = item.effect.value;
    }
    
    const newHp = Math.min(maxHp, targetPokemon.currentHp + healAmount);
    const actualHeal = newHp - targetPokemon.currentHp;
    
    const newPokemon = {
      ...targetPokemon,
      currentHp: newHp
    };
    
    const newInventory = this.removeItem(inventory, itemId, 1);
    
    return {
      success: true,
      inventory: newInventory,
      pokemon: newPokemon,
      message: `${pokemon.name} 恢复了 ${actualHeal} 点 HP！`
    };
  }

  static useStatusHealItem(
    inventory: InventoryItem[],
    itemId: string,
    targetPokemon: OwnedPokemon
  ): {
    success: boolean;
    inventory: InventoryItem[];
    pokemon: OwnedPokemon;
    message: string;
  } {
    const item = getItemById(itemId);
    
    if (!item || item.type !== 'status_heal' || !item.effect) {
      return {
        success: false,
        inventory,
        pokemon: targetPokemon,
        message: '无法使用这个道具。'
      };
    }
    
    if (!this.hasItem(inventory, itemId)) {
      return {
        success: false,
        inventory,
        pokemon: targetPokemon,
        message: '没有这个道具了。'
      };
    }
    
    if (!targetPokemon.statusCondition) {
      return {
        success: false,
        inventory,
        pokemon: targetPokemon,
        message: '这个宝可梦没有异常状态。'
      };
    }
    
    const pokemon = getItemById(targetPokemon.pokemonId);
    if (!pokemon) {
      return {
        success: false,
        inventory,
        pokemon: targetPokemon,
        message: '找不到这个宝可梦。'
      };
    }
    
    let canCure = false;
    
    if (item.effect.type === 'cure_all') {
      canCure = true;
    } else if (item.effect.statuses && item.effect.statuses.includes(targetPokemon.statusCondition)) {
      canCure = true;
    }
    
    if (!canCure) {
      return {
        success: false,
        inventory,
        pokemon: targetPokemon,
        message: '这个道具无法治愈这种状态。'
      };
    }
    
    const newPokemon = {
      ...targetPokemon,
      statusCondition: undefined
    };
    
    const newInventory = this.removeItem(inventory, itemId, 1);
    
    return {
      success: true,
      inventory: newInventory,
      pokemon: newPokemon,
      message: `${pokemon.name} 的异常状态被治愈了！`
    };
  }

  static calculateCaptureChance(
    itemId: string,
    wildPokemon: OwnedPokemon,
    wildPokemonData: { baseStats: { hp: number } },
    currentHp: number,
    statusCondition?: string,
    turnCount: number = 1,
    hasCaughtBefore: boolean = false
  ): number {
    const item = getItemById(itemId);
    
    if (!item || item.type !== 'pokeball' || !item.effect) {
      return 0;
    }
    
    const ballBonus = item.effect.captureRate || 1;
    const maxHp = wildPokemonData.baseStats.hp;
    
    let statusBonus = 1;
    if (statusCondition) {
      switch (statusCondition) {
        case 'sleep':
        case 'freeze':
          statusBonus = 2;
          break;
        case 'paralysis':
        case 'poison':
        case 'burn':
          statusBonus = 1.5;
          break;
      }
    }
    
    const formula = Math.min(255, 
      Math.floor(
        (Math.floor(maxHp * 255 / 4) - Math.floor(currentHp * 255 / 4)) * ballBonus / Math.floor(maxHp / 4)
      ) * statusBonus
    );
    
    let finalFormula = formula;
    
    if (itemId === 'timerball') {
      finalFormula = Math.min(255, formula * Math.min(4, Math.floor(turnCount / 10 + 1)));
    } else if (itemId === 'quickball' && turnCount === 1) {
      finalFormula = Math.min(255, formula * 4);
    } else if (itemId === 'nestball') {
      finalFormula = Math.min(255, formula * Math.max(1, 8 - Math.floor(wildPokemon.level / 10)));
    } else if (itemId === 'repeatball' && hasCaughtBefore) {
      finalFormula = Math.min(255, formula * 3);
    }
    
    return finalFormula;
  }

  static attemptCapture(
    captureChance: number,
    ballType: string = 'pokeball'
  ): { success: boolean; shakes: number; message: string } {
    if (ballType === 'masterball') {
      return {
        success: true,
        shakes: 4,
        message: '完美！'
      };
    }
    
    const shakes = [
      Math.random() * 255 < captureChance,
      Math.random() * 255 < captureChance,
      Math.random() * 255 < captureChance,
      Math.random() * 255 < captureChance
    ];
    
    const successShakes = shakes.filter(s => s).length;
    const success = successShakes === 4;
    
    let message = '';
    if (successShakes === 0) {
      message = '宝可梦挣脱了！';
    } else if (successShakes === 1) {
      message = '还差一点！';
    } else if (successShakes === 2) {
      message = '快要成功了！';
    } else if (successShakes === 3) {
      message = '几乎成功了！';
    } else {
      message = '太棒了！';
    }
    
    return {
      success,
      shakes: successShakes,
      message
    };
  }
}
