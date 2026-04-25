import { PlayerData, OwnedPokemon, InventoryItem } from '../types';
import { PokemonManager } from './PokemonManager';
import { getPokemonById } from '../config/PokemonData';

const SAVE_KEY = 'pokemon_game_save';

export class SaveSystem {
  
  static createNewPlayerData(playerName: string): PlayerData {
    return {
      name: playerName,
      team: [],
      pcPokemon: [],
      inventory: [
        { itemId: 'potion', quantity: 5 },
        { itemId: 'pokeball', quantity: 10 },
        { itemId: 'antidote', quantity: 3 }
      ],
      money: 1000,
      badges: 0,
      currentLocation: 'pallet_town',
      pokedexSeen: [],
      pokedexCaught: [],
      gameTime: 0
    };
  }

  static saveGame(playerData: PlayerData): boolean {
    try {
      const saveData = JSON.stringify(playerData);
      localStorage.setItem(SAVE_KEY, saveData);
      return true;
    } catch (error) {
      console.error('保存游戏失败:', error);
      return false;
    }
  }

  static loadGame(): PlayerData | null {
    try {
      const saveData = localStorage.getItem(SAVE_KEY);
      
      if (!saveData) {
        return null;
      }
      
      return JSON.parse(saveData) as PlayerData;
    } catch (error) {
      console.error('加载游戏失败:', error);
      return null;
    }
  }

  static hasSaveGame(): boolean {
    return localStorage.getItem(SAVE_KEY) !== null;
  }

  static deleteSaveGame(): boolean {
    try {
      localStorage.removeItem(SAVE_KEY);
      return true;
    } catch (error) {
      console.error('删除存档失败:', error);
      return false;
    }
  }

  static updateGameTime(playerData: PlayerData, deltaTime: number): PlayerData {
    return {
      ...playerData,
      gameTime: playerData.gameTime + deltaTime
    };
  }

  static formatGameTime(gameTime: number): string {
    const hours = Math.floor(gameTime / 3600);
    const minutes = Math.floor((gameTime % 3600) / 60);
    const seconds = Math.floor(gameTime % 60);
    
    const hoursStr = hours.toString().padStart(2, '0');
    const minutesStr = minutes.toString().padStart(2, '0');
    const secondsStr = seconds.toString().padStart(2, '0');
    
    return `${hoursStr}:${minutesStr}:${secondsStr}`;
  }

  static quickSave(playerData: PlayerData): boolean {
    return this.saveGame(playerData);
  }

  static quickLoad(): PlayerData | null {
    return this.loadGame();
  }

  static exportSaveGame(playerData: PlayerData): string {
    return btoa(JSON.stringify(playerData));
  }

  static importSaveGame(encodedData: string): PlayerData | null {
    try {
      const decodedData = atob(encodedData);
      return JSON.parse(decodedData) as PlayerData;
    } catch (error) {
      console.error('导入存档失败:', error);
      return null;
    }
  }

  static validateSaveData(playerData: PlayerData): boolean {
    if (!playerData.name || typeof playerData.name !== 'string') {
      return false;
    }
    
    if (!Array.isArray(playerData.team) || playerData.team.length > 6) {
      return false;
    }
    
    if (!Array.isArray(playerData.pcPokemon)) {
      return false;
    }
    
    if (!Array.isArray(playerData.inventory)) {
      return false;
    }
    
    if (typeof playerData.money !== 'number' || playerData.money < 0) {
      return false;
    }
    
    if (typeof playerData.badges !== 'number' || playerData.badges < 0) {
      return false;
    }
    
    if (!playerData.currentLocation || typeof playerData.currentLocation !== 'string') {
      return false;
    }
    
    if (!Array.isArray(playerData.pokedexSeen)) {
      return false;
    }
    
    if (!Array.isArray(playerData.pokedexCaught)) {
      return false;
    }
    
    if (typeof playerData.gameTime !== 'number' || playerData.gameTime < 0) {
      return false;
    }
    
    return true;
  }

  static migrateSaveData(playerData: PlayerData): PlayerData {
    const migratedData = { ...playerData };
    
    if (!migratedData.inventory) {
      migratedData.inventory = [];
    }
    
    if (!migratedData.pcPokemon) {
      migratedData.pcPokemon = [];
    }
    
    if (!migratedData.pokedexSeen) {
      migratedData.pokedexSeen = [];
    }
    
    if (!migratedData.pokedexCaught) {
      migratedData.pokedexCaught = [];
    }
    
    if (!migratedData.gameTime) {
      migratedData.gameTime = 0;
    }
    
    return migratedData;
  }

  static createBackupSave(playerData: PlayerData): boolean {
    try {
      const backupKey = `${SAVE_KEY}_backup_${Date.now()}`;
      localStorage.setItem(backupKey, JSON.stringify(playerData));
      return true;
    } catch (error) {
      console.error('创建备份存档失败:', error);
      return false;
    }
  }

  static listBackupSaves(): Array<{ key: string; timestamp: number }> {
    const backups: Array<{ key: string; timestamp: number }> = [];
    
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      
      if (key && key.startsWith(`${SAVE_KEY}_backup_`)) {
        const timestamp = parseInt(key.replace(`${SAVE_KEY}_backup_`, ''), 10);
        if (!isNaN(timestamp)) {
          backups.push({ key, timestamp });
        }
      }
    }
    
    return backups.sort((a, b) => b.timestamp - a.timestamp);
  }

  static loadBackupSave(key: string): PlayerData | null {
    try {
      const saveData = localStorage.getItem(key);
      
      if (!saveData) {
        return null;
      }
      
      return JSON.parse(saveData) as PlayerData;
    } catch (error) {
      console.error('加载备份存档失败:', error);
      return null;
    }
  }
}
