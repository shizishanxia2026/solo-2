import Phaser from 'phaser';
import { PlayerData, OwnedPokemon } from '../types';
import { SaveSystem } from '../systems/SaveSystem';
import { PokemonManager } from '../systems/PokemonManager';
import { InventorySystem } from '../systems/InventorySystem';
import { PokedexSystem } from '../systems/PokedexSystem';
import { getPokemonById } from '../config/PokemonData';
import { getItemById } from '../config/ItemData';
import { TYPE_NAMES } from '../config/GameConfig';

type MenuPage = 'main' | 'team' | 'inventory' | 'pokedex' | 'save';

export class MenuScene extends Phaser.Scene {
  
  private playerData!: PlayerData;
  private currentPage: MenuPage = 'main';
  private selectedIndex: number = 0;
  private teamSelectedIndex: number = 0;
  private inventorySelectedIndex: number = 0;
  private pokedexSelectedIndex: number = 0;
  private cursorKeys?: Phaser.Types.Input.Keyboard.CursorKeys;
  private contentContainer?: Phaser.GameObjects.Container;
  
  constructor() {
    super({ key: 'MenuScene' });
  }
  
  init(data: { playerData: PlayerData }) {
    this.playerData = data.playerData;
  }
  
  create() {
    const { width, height } = this.scale;
    
    this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.85);
    
    this.add.text(width / 2, 40, '菜单', {
      fontSize: '48px',
      color: '#FFD700',
      fontStyle: 'bold'
    }).setOrigin(0.5);
    
    this.cursorKeys = this.input.keyboard?.createCursorKeys();
    
    this.renderMainMenu();
    
    this.input.keyboard?.on('keydown-X', () => {
      this.handleBack();
    });
    
    this.input.keyboard?.on('keydown-Z', () => {
      this.handleConfirm();
    });
    
    this.input.keyboard?.on('keydown-UP', () => {
      this.handleNavigation('up');
    });
    
    this.input.keyboard?.on('keydown-DOWN', () => {
      this.handleNavigation('down');
    });
    
    this.input.keyboard?.on('keydown-LEFT', () => {
      this.handleNavigation('left');
    });
    
    this.input.keyboard?.on('keydown-RIGHT', () => {
      this.handleNavigation('right');
    });
    
    this.input.keyboard?.on('keydown-ESCAPE', () => {
      this.scene.stop();
      this.scene.resume('WorldScene');
    });
  }
  
  private renderMainMenu() {
    const { width, height } = this.scale;
    
    if (this.contentContainer) {
      this.contentContainer.destroy();
    }
    
    this.contentContainer = this.add.container(width / 2, height / 2);
    
    const options = [
      { text: '队伍', key: 'team' },
      { text: '背包', key: 'inventory' },
      { text: '图鉴', key: 'pokedex' },
      { text: '保存', key: 'save' },
      { text: '返回游戏', key: 'return' }
    ];
    
    const startY = -100;
    const spacing = 50;
    
    for (let i = 0; i < options.length; i++) {
      const option = options[i];
      const y = startY + i * spacing;
      
      const btnBg = this.add.rectangle(0, y, 200, 40, 0x333333, 1)
        .setStrokeStyle(2, 0x666666)
        .setOrigin(0.5);
      this.contentContainer.add(btnBg);
      
      const btnText = this.add.text(0, y, option.text, {
        fontSize: '24px',
        color: '#FFFFFF',
        fontStyle: 'bold'
      }).setOrigin(0.5);
      this.contentContainer.add(btnText);
    }
    
    const infoText = this.add.text(0, 180, '方向键：选择 | Z：确认 | X/ESC：返回', {
      fontSize: '16px',
      color: '#AAAAAA'
    }).setOrigin(0.5);
    this.contentContainer.add(infoText);
    
    this.currentPage = 'main';
    this.selectedIndex = 0;
    this.updateMainMenuSelection();
  }
  
  private updateMainMenuSelection() {
    if (!this.contentContainer) {
      return;
    }
    
    const buttons = this.contentContainer.list.filter(child => 
      child instanceof Phaser.GameObjects.Rectangle
    );
    
    buttons.forEach((btn, index) => {
      if (btn instanceof Phaser.GameObjects.Rectangle) {
        if (index === this.selectedIndex) {
          btn.fillColor = 0x444444;
          btn.strokeColor = 0xFFD700;
          btn.lineWidth = 3;
        } else {
          btn.fillColor = 0x333333;
          btn.strokeColor = 0x666666;
          btn.lineWidth = 2;
        }
      }
    });
  }
  
  private renderTeamPage() {
    const { width, height } = this.scale;
    
    if (this.contentContainer) {
      this.contentContainer.destroy();
    }
    
    this.contentContainer = this.add.container(width / 2, height / 2);
    
    const title = this.add.text(0, -220, '当前队伍', {
      fontSize: '32px',
      color: '#FFFFFF',
      fontStyle: 'bold'
    }).setOrigin(0.5);
    this.contentContainer.add(title);
    
    const team = this.playerData.team;
    
    if (team.length === 0) {
      const noPokemonText = this.add.text(0, 0, '队伍中没有宝可梦！', {
        fontSize: '24px',
        color: '#AAAAAA'
      }).setOrigin(0.5);
      this.contentContainer.add(noPokemonText);
    } else {
      const startY = -150;
      const spacing = 90;
      
      for (let i = 0; i < team.length; i++) {
        const ownedPokemon = team[i];
        const pokemon = getPokemonById(ownedPokemon.pokemonId);
        
        if (!pokemon) {
          continue;
        }
        
        const y = startY + i * spacing;
        const stats = PokemonManager.getDisplayStats(ownedPokemon);
        const hpPercent = (ownedPokemon.currentHp / stats.hp) * 100;
        const isFainted = PokemonManager.isFainted(ownedPokemon);
        
        const bgColor = isFainted ? 0x444444 : 0x333333;
        
        const bg = this.add.rectangle(0, y, 500, 80, bgColor, 1)
          .setStrokeStyle(2, i === this.teamSelectedIndex ? 0xFFD700 : 0x666666)
          .setOrigin(0.5);
        this.contentContainer.add(bg);
        
        const nameText = this.add.text(-230, y - 20, 
          `${pokemon.name} Lv.${ownedPokemon.level}`, {
          fontSize: '20px',
          color: isFainted ? '#999999' : '#FFFFFF',
          fontStyle: 'bold'
        }).setOrigin(0, 0.5);
        this.contentContainer.add(nameText);
        
        const typesText = this.add.text(-230, y + 5, 
          pokemon.types.map(t => TYPE_NAMES[t as keyof typeof TYPE_NAMES] || t).join(' / '), {
          fontSize: '14px',
          color: '#AAAAAA'
        }).setOrigin(0, 0.5);
        this.contentContainer.add(typesText);
        
        if (isFainted) {
          const faintedText = this.add.text(0, y + 20, '已倒下', {
            fontSize: '16px',
            color: '#FF6666',
            fontStyle: 'bold'
          }).setOrigin(0.5);
          this.contentContainer.add(faintedText);
        } else {
          const hpBg = this.add.rectangle(-100, y + 20, 200, 15, 0x555555, 1)
            .setOrigin(0, 0.5);
          this.contentContainer.add(hpBg);
          
          const hpFillColor = hpPercent > 50 ? 0x00FF00 : hpPercent > 20 ? 0xFFFF00 : 0xFF0000;
          const hpFill = this.add.rectangle(-100, y + 20, 200 * (hpPercent / 100), 15, hpFillColor, 1)
            .setOrigin(0, 0.5);
          this.contentContainer.add(hpFill);
          
          const hpText = this.add.text(120, y + 20, 
            `${ownedPokemon.currentHp}/${stats.hp}`, {
            fontSize: '14px',
            color: '#FFFFFF'
          }).setOrigin(1, 0.5);
          this.contentContainer.add(hpText);
        }
      }
    }
    
    const backText = this.add.text(0, 200, '按 X 返回主菜单', {
      fontSize: '18px',
      color: '#AAAAAA'
    }).setOrigin(0.5);
    this.contentContainer.add(backText);
    
    this.currentPage = 'team';
    this.teamSelectedIndex = 0;
  }
  
  private renderInventoryPage() {
    const { width, height } = this.scale;
    
    if (this.contentContainer) {
      this.contentContainer.destroy();
    }
    
    this.contentContainer = this.add.container(width / 2, height / 2);
    
    const title = this.add.text(0, -220, '背包', {
      fontSize: '32px',
      color: '#FFFFFF',
      fontStyle: 'bold'
    }).setOrigin(0.5);
    this.contentContainer.add(title);
    
    const moneyText = this.add.text(0, -180, `持有金钱：${this.playerData.money}`, {
      fontSize: '20px',
      color: '#FFD700'
    }).setOrigin(0.5);
    this.contentContainer.add(moneyText);
    
    const inventory = this.playerData.inventory;
    
    if (inventory.length === 0) {
      const noItemText = this.add.text(0, 0, '背包是空的！', {
        fontSize: '24px',
        color: '#AAAAAA'
      }).setOrigin(0.5);
      this.contentContainer.add(noItemText);
    } else {
      const startY = -120;
      const spacing = 45;
      const maxDisplay = 7;
      const startIndex = Math.max(0, this.inventorySelectedIndex - 2);
      
      for (let i = 0; i < maxDisplay; i++) {
        const itemIndex = startIndex + i;
        
        if (itemIndex >= inventory.length) {
          break;
        }
        
        const inventoryItem = inventory[itemIndex];
        const item = getItemById(inventoryItem.itemId);
        
        if (!item) {
          continue;
        }
        
        const y = startY + i * spacing;
        const isSelected = itemIndex === this.inventorySelectedIndex;
        
        const bg = this.add.rectangle(0, y, 450, 40, 0x333333, 1)
          .setStrokeStyle(2, isSelected ? 0xFFD700 : 0x666666)
          .setOrigin(0.5);
        this.contentContainer.add(bg);
        
        const nameText = this.add.text(-210, y, item.name, {
          fontSize: '18px',
          color: '#FFFFFF'
        }).setOrigin(0, 0.5);
        this.contentContainer.add(nameText);
        
        const countText = this.add.text(210, y, `x${inventoryItem.quantity}`, {
          fontSize: '16px',
          color: '#AAAAAA'
        }).setOrigin(1, 0.5);
        this.contentContainer.add(countText);
      }
    }
    
    const backText = this.add.text(0, 200, '按 X 返回主菜单', {
      fontSize: '18px',
      color: '#AAAAAA'
    }).setOrigin(0.5);
    this.contentContainer.add(backText);
    
    this.currentPage = 'inventory';
  }
  
  private renderPokedexPage() {
    const { width, height } = this.scale;
    
    if (this.contentContainer) {
      this.contentContainer.destroy();
    }
    
    this.contentContainer = this.add.container(width / 2, height / 2);
    
    const title = this.add.text(0, -220, '图鉴', {
      fontSize: '32px',
      color: '#FFFFFF',
      fontStyle: 'bold'
    }).setOrigin(0.5);
    this.contentContainer.add(title);
    
    const completion = PokedexSystem.getPokedexCompletion(this.playerData);
    const statsText = this.add.text(0, -180, 
      `已发现：${completion.seenCount}/${completion.totalCount} | 已捕获：${completion.caughtCount}/${completion.totalCount}`, {
      fontSize: '18px',
      color: '#FFD700'
    }).setOrigin(0.5);
    this.contentContainer.add(statsText);
    
    const pokedexList = PokedexSystem.getPokedexList(this.playerData);
    
    if (pokedexList.length === 0) {
      const noPokemonText = this.add.text(0, 0, '图鉴中没有宝可梦！', {
        fontSize: '24px',
        color: '#AAAAAA'
      }).setOrigin(0.5);
      this.contentContainer.add(noPokemonText);
    } else {
      const startY = -120;
      const spacing = 45;
      const maxDisplay = 7;
      const startIndex = Math.max(0, this.pokedexSelectedIndex - 2);
      
      for (let i = 0; i < maxDisplay; i++) {
        const pokemonIndex = startIndex + i;
        
        if (pokemonIndex >= pokedexList.length) {
          break;
        }
        
        const pokedexEntry = pokedexList[pokemonIndex];
        const pokemon = getPokemonById(pokedexEntry.pokemonId);
        
        if (!pokemon) {
          continue;
        }
        
        const y = startY + i * spacing;
        const isSelected = pokemonIndex === this.pokedexSelectedIndex;
        
        let textColor = '#AAAAAA';
        let bgColor = 0x222222;
        
        if (pokedexEntry.isCaught) {
          textColor = '#FFFFFF';
          bgColor = 0x333333;
        } else if (pokedexEntry.isSeen) {
          textColor = '#CCCCCC';
          bgColor = 0x2A2A2A;
        }
        
        const bg = this.add.rectangle(0, y, 450, 40, bgColor, 1)
          .setStrokeStyle(2, isSelected ? 0xFFD700 : 0x666666)
          .setOrigin(0.5);
        this.contentContainer.add(bg);
        
        const idText = this.add.text(-210, y, `#${pokemon.id.toString().padStart(3, '0')}`, {
          fontSize: '16px',
          color: textColor
        }).setOrigin(0, 0.5);
        this.contentContainer.add(idText);
        
        const nameText = this.add.text(-140, y, 
          pokedexEntry.isSeen ? pokemon.name : '???', {
          fontSize: '18px',
          color: textColor,
          fontStyle: 'bold'
        }).setOrigin(0, 0.5);
        this.contentContainer.add(nameText);
        
        if (pokedexEntry.isCaught) {
          const caughtIcon = this.add.text(210, y, '●', {
            fontSize: '20px',
            color: '#00FF00'
          }).setOrigin(1, 0.5);
          this.contentContainer.add(caughtIcon);
        } else if (pokedexEntry.isSeen) {
          const seenIcon = this.add.text(210, y, '○', {
            fontSize: '20px',
            color: '#FFFF00'
          }).setOrigin(1, 0.5);
          this.contentContainer.add(seenIcon);
        }
      }
    }
    
    const backText = this.add.text(0, 200, '按 X 返回主菜单', {
      fontSize: '18px',
      color: '#AAAAAA'
    }).setOrigin(0.5);
    this.contentContainer.add(backText);
    
    this.currentPage = 'pokedex';
  }
  
  private renderSavePage() {
    const { width, height } = this.scale;
    
    if (this.contentContainer) {
      this.contentContainer.destroy();
    }
    
    this.contentContainer = this.add.container(width / 2, height / 2);
    
    const title = this.add.text(0, -150, '保存游戏', {
      fontSize: '32px',
      color: '#FFFFFF',
      fontStyle: 'bold'
    }).setOrigin(0.5);
    this.contentContainer.add(title);
    
    const nameText = this.add.text(0, -80, `训练家：${this.playerData.name}`, {
      fontSize: '22px',
      color: '#FFD700'
    }).setOrigin(0.5);
    this.contentContainer.add(nameText);
    
    const badgesText = this.add.text(0, -40, `徽章：${this.playerData.badges}/8`, {
      fontSize: '20px',
      color: '#FFFFFF'
    }).setOrigin(0.5);
    this.contentContainer.add(badgesText);
    
    const moneyText = this.add.text(0, 0, `金钱：${this.playerData.money}`, {
      fontSize: '20px',
      color: '#FFFFFF'
    }).setOrigin(0.5);
    this.contentContainer.add(moneyText);
    
    const locationText = this.add.text(0, 40, `当前位置：${this.playerData.currentLocation}`, {
      fontSize: '20px',
      color: '#FFFFFF'
    }).setOrigin(0.5);
    this.contentContainer.add(locationText);
    
    const timeText = this.add.text(0, 80, 
      `游戏时间：${SaveSystem.formatGameTime(this.playerData.gameTime)}`, {
      fontSize: '20px',
      color: '#FFFFFF'
    }).setOrigin(0.5);
    this.contentContainer.add(timeText);
    
    const saveBtnBg = this.add.rectangle(0, 150, 200, 50, 0x4CAF50, 1)
      .setStrokeStyle(3, 0xFFD700)
      .setOrigin(0.5);
    this.contentContainer.add(saveBtnBg);
    
    const saveBtnText = this.add.text(0, 150, '保存游戏', {
      fontSize: '24px',
      color: '#FFFFFF',
      fontStyle: 'bold'
    }).setOrigin(0.5);
    this.contentContainer.add(saveBtnText);
    
    const backText = this.add.text(0, 210, '按 X 返回主菜单', {
      fontSize: '18px',
      color: '#AAAAAA'
    }).setOrigin(0.5);
    this.contentContainer.add(backText);
    
    this.currentPage = 'save';
    this.selectedIndex = 0;
  }
  
  private handleNavigation(direction: string) {
    switch (this.currentPage) {
      case 'main':
        {
          const totalOptions = 5;
          if (direction === 'up') {
            this.selectedIndex = Math.max(0, this.selectedIndex - 1);
          } else if (direction === 'down') {
            this.selectedIndex = Math.min(totalOptions - 1, this.selectedIndex + 1);
          }
          this.updateMainMenuSelection();
        }
        break;
        
      case 'team':
        {
          const totalPokemon = this.playerData.team.length;
          if (totalPokemon > 0) {
            if (direction === 'up') {
              this.teamSelectedIndex = Math.max(0, this.teamSelectedIndex - 1);
            } else if (direction === 'down') {
              this.teamSelectedIndex = Math.min(totalPokemon - 1, this.teamSelectedIndex + 1);
            }
            this.renderTeamPage();
          }
        }
        break;
        
      case 'inventory':
        {
          const totalItems = this.playerData.inventory.length;
          if (totalItems > 0) {
            if (direction === 'up') {
              this.inventorySelectedIndex = Math.max(0, this.inventorySelectedIndex - 1);
            } else if (direction === 'down') {
              this.inventorySelectedIndex = Math.min(totalItems - 1, this.inventorySelectedIndex + 1);
            }
            this.renderInventoryPage();
          }
        }
        break;
        
      case 'pokedex':
        {
          const totalPokemon = PokedexSystem.getPokedexList(this.playerData).length;
          if (totalPokemon > 0) {
            if (direction === 'up') {
              this.pokedexSelectedIndex = Math.max(0, this.pokedexSelectedIndex - 1);
            } else if (direction === 'down') {
              this.pokedexSelectedIndex = Math.min(totalPokemon - 1, this.pokedexSelectedIndex + 1);
            }
            this.renderPokedexPage();
          }
        }
        break;
    }
  }
  
  private handleConfirm() {
    switch (this.currentPage) {
      case 'main':
        {
          const options = ['team', 'inventory', 'pokedex', 'save', 'return'];
          const selectedOption = options[this.selectedIndex];
          
          switch (selectedOption) {
            case 'team':
              this.renderTeamPage();
              break;
            case 'inventory':
              this.renderInventoryPage();
              break;
            case 'pokedex':
              this.renderPokedexPage();
              break;
            case 'save':
              this.renderSavePage();
              break;
            case 'return':
              this.scene.stop();
              this.scene.resume('WorldScene');
              break;
          }
        }
        break;
        
      case 'save':
        {
          if (SaveSystem.saveGame(this.playerData)) {
            this.showMessage('游戏已保存！');
          } else {
            this.showMessage('保存失败！');
          }
        }
        break;
    }
  }
  
  private handleBack() {
    if (this.currentPage !== 'main') {
      this.renderMainMenu();
    } else {
      this.scene.stop();
      this.scene.resume('WorldScene');
    }
  }
  
  private showMessage(message: string) {
    const { width, height } = this.scale;
    
    const existingMsg = this.children.list.find(child => 
      child instanceof Phaser.GameObjects.Rectangle && child.width === 400
    );
    if (existingMsg) {
      existingMsg.destroy();
    }
    
    const msgContainer = this.add.container(width / 2, height / 2);
    
    const bg = this.add.rectangle(0, 0, 400, 100, 0x000000, 0.9)
      .setStrokeStyle(2, 0xFFD700)
      .setOrigin(0.5);
    msgContainer.add(bg);
    
    const text = this.add.text(0, 0, message, {
      fontSize: '24px',
      color: '#FFFFFF',
      fontStyle: 'bold'
    }).setOrigin(0.5);
    msgContainer.add(text);
    
    this.time.delayedCall(2000, () => {
      msgContainer.destroy();
    });
  }
}
