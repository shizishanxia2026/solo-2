import Phaser from 'phaser';
import { SaveSystem } from '../systems/SaveSystem';
import { getPokemonById } from '../config/PokemonData';
import { PokemonManager } from '../systems/PokemonManager';

export class MainMenuScene extends Phaser.Scene {
  
  private menuItems: Phaser.GameObjects.Text[] = [];
  private selectedIndex: number = 0;
  private cursorKeys?: Phaser.Types.Input.Keyboard.CursorKeys;
  
  constructor() {
    super({ key: 'MainMenuScene' });
  }
  
  create() {
    const { width, height } = this.scale;
    
    this.add.rectangle(width / 2, height / 2, width, height, 0x1a1a2e);
    
    this.add.text(width / 2, 100, '神兽精灵', {
      fontSize: '64px',
      color: '#FFD700',
      fontStyle: 'bold'
    }).setOrigin(0.5);
    
    this.add.text(width / 2, 160, 'Pokemon-style Adventure', {
      fontSize: '24px',
      color: '#FFFFFF'
    }).setOrigin(0.5);
    
    const hasSave = SaveSystem.hasSaveGame();
    
    const yOffset = 300;
    const spacing = 60;
    
    if (hasSave) {
      this.createMenuItem(width / 2, yOffset, '继续游戏');
      this.createMenuItem(width / 2, yOffset + spacing, '新游戏');
      this.createMenuItem(width / 2, yOffset + spacing * 2, '退出');
    } else {
      this.createMenuItem(width / 2, yOffset, '新游戏');
      this.createMenuItem(width / 2, yOffset + spacing, '退出');
    }
    
    this.updateMenuSelection();
    
    this.cursorKeys = this.input.keyboard?.createCursorKeys();
    
    this.input.keyboard?.on('keydown-UP', () => {
      this.selectedIndex = Math.max(0, this.selectedIndex - 1);
      this.updateMenuSelection();
    });
    
    this.input.keyboard?.on('keydown-DOWN', () => {
      this.selectedIndex = Math.min(this.menuItems.length - 1, this.selectedIndex + 1);
      this.updateMenuSelection();
    });
    
    this.input.keyboard?.on('keydown-SPACE', () => {
      this.selectMenuItem();
    });
    
    this.input.keyboard?.on('keydown-ENTER', () => {
      this.selectMenuItem();
    });
    
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      for (let i = 0; i < this.menuItems.length; i++) {
        const item = this.menuItems[i];
        if (this.isPointInTextBounds(pointer.x, pointer.y, item)) {
          this.selectedIndex = i;
          this.updateMenuSelection();
          this.selectMenuItem();
          break;
        }
      }
    });
  }
  
  private createMenuItem(x: number, y: number, text: string) {
    const menuItem = this.add.text(x, y, text, {
      fontSize: '28px',
      color: '#AAAAAA',
      fontStyle: 'bold'
    }).setOrigin(0.5);
    
    menuItem.setInteractive({ useHandCursor: true });
    
    menuItem.on('pointerover', () => {
      const index = this.menuItems.indexOf(menuItem);
      if (index !== -1) {
        this.selectedIndex = index;
        this.updateMenuSelection();
      }
    });
    
    this.menuItems.push(menuItem);
  }
  
  private updateMenuSelection() {
    for (let i = 0; i < this.menuItems.length; i++) {
      const item = this.menuItems[i];
      if (i === this.selectedIndex) {
        item.setColor('#FFD700');
        item.setFontStyle('bold italic');
      } else {
        item.setColor('#AAAAAA');
        item.setFontStyle('bold');
      }
    }
  }
  
  private selectMenuItem() {
    const hasSave = SaveSystem.hasSaveGame();
    
    if (hasSave) {
      switch (this.selectedIndex) {
        case 0:
          this.continueGame();
          break;
        case 1:
          this.startNewGame();
          break;
        case 2:
          this.quitGame();
          break;
      }
    } else {
      switch (this.selectedIndex) {
        case 0:
          this.startNewGame();
          break;
        case 1:
          this.quitGame();
          break;
      }
    }
  }
  
  private continueGame() {
    const playerData = SaveSystem.loadGame();
    
    if (playerData) {
      this.scene.start('WorldScene', { playerData });
    } else {
      this.showMessage('无法加载存档，将开始新游戏。');
      this.time.delayedCall(2000, () => {
        this.startNewGame();
      });
    }
  }
  
  private startNewGame() {
    this.scene.start('CharacterCreationScene');
  }
  
  private quitGame() {
    this.showMessage('感谢游玩！再见！');
    this.time.delayedCall(1500, () => {
      this.game.destroy(true);
    });
  }
  
  private showMessage(message: string) {
    const { width, height } = this.scale;
    
    this.add.rectangle(width / 2, height / 2, width * 0.8, 100, 0x000000, 0.8)
      .setOrigin(0.5);
    
    this.add.text(width / 2, height / 2, message, {
      fontSize: '24px',
      color: '#FFFFFF'
    }).setOrigin(0.5);
  }
  
  private isPointInTextBounds(x: number, y: number, text: Phaser.GameObjects.Text): boolean {
    const bounds = text.getBounds();
    return x >= bounds.left && x <= bounds.right &&
           y >= bounds.top && y <= bounds.bottom;
  }
}
