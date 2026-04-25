import Phaser from 'phaser';
import { PlayerData, OwnedPokemon, BattleState, Move, InventoryItem } from '../types';
import { SaveSystem } from '../systems/SaveSystem';
import { BattleSystem } from '../systems/BattleSystem';
import { PokemonManager } from '../systems/PokemonManager';
import { InventorySystem } from '../systems/InventorySystem';
import { PokedexSystem } from '../systems/PokedexSystem';
import { getPokemonById } from '../config/PokemonData';
import { getMoveById } from '../config/MoveData';
import { getItemById } from '../config/ItemData';
import { TYPE_COLORS, TYPE_NAMES } from '../config/GameConfig';

type BattleUIState = 'menu' | 'moves' | 'items' | 'switch' | 'battle' | 'result';

export class BattleScene extends Phaser.Scene {
  
  private playerData!: PlayerData;
  private battleState!: BattleState;
  private isWildBattle: boolean = false;
  private wildPokemon?: OwnedPokemon;
  private uiState: BattleUIState = 'menu';
  private selectedMoveIndex: number = 0;
  private selectedItemIndex: number = 0;
  private selectedPokemonIndex: number = 0;
  private battleLog: Phaser.GameObjects.Text[] = [];
  private logIndex: number = 0;
  private isAnimating: boolean = false;
  private cursorKeys?: Phaser.Types.Input.Keyboard.CursorKeys;
  private resultMessage: string = '';
  private earnedMoney: number = 0;
  private earnedExp: number = 0;
  
  constructor() {
    super({ key: 'BattleScene' });
  }
  
  init(data: { 
    playerData: PlayerData; 
    wildPokemon?: OwnedPokemon; 
    opponentTeam?: OwnedPokemon[];
    isWildBattle: boolean 
  }) {
    this.playerData = data.playerData;
    this.isWildBattle = data.isWildBattle;
    
    if (data.wildPokemon) {
      this.wildPokemon = data.wildPokemon;
      this.battleState = BattleSystem.createBattleState(
        this.playerData.team,
        [data.wildPokemon],
        true
      );
    } else if (data.opponentTeam) {
      this.battleState = BattleSystem.createBattleState(
        this.playerData.team,
        data.opponentTeam,
        false
      );
    }
  }
  
  create() {
    const { width, height } = this.scale;
    
    this.cursorKeys = this.input.keyboard?.createCursorKeys();
    
    this.renderBattleBackground();
    this.renderPokemonSprites();
    this.renderHealthBars();
    this.renderBattleMenu();
    
    this.input.keyboard?.on('keydown-X', () => {
      if (!this.isAnimating) {
        this.handleBackAction();
      }
    });
    
    this.input.keyboard?.on('keydown-Z', () => {
      if (!this.isAnimating) {
        this.handleConfirmAction();
      }
    });
    
    this.input.keyboard?.on('keydown-UP', () => {
      if (!this.isAnimating) {
        this.handleNavigation('up');
      }
    });
    
    this.input.keyboard?.on('keydown-DOWN', () => {
      if (!this.isAnimating) {
        this.handleNavigation('down');
      }
    });
    
    this.input.keyboard?.on('keydown-LEFT', () => {
      if (!this.isAnimating) {
        this.handleNavigation('left');
      }
    });
    
    this.input.keyboard?.on('keydown-RIGHT', () => {
      if (!this.isAnimating) {
        this.handleNavigation('right');
      }
    });
  }
  
  private renderBattleBackground() {
    const { width, height } = this.scale;
    
    const battleBg = this.add.rectangle(width / 2, height / 2 - 80, width, height * 0.6, 0x87CEEB);
    
    const ground = this.add.rectangle(width / 2, height / 2, width, height * 0.2, 0x7CFC00);
  }
  
  private renderPokemonSprites() {
    const { width, height } = this.scale;
    
    const playerPokemon = getPokemonById(this.battleState.playerPokemon.pokemonId);
    const opponentPokemon = getPokemonById(this.battleState.opponentPokemon.pokemonId);
    
    if (playerPokemon) {
      const graphics = this.add.graphics();
      graphics.fillStyle(0x4169E1, 1);
      graphics.fillEllipse(0, 0, 60, 50);
      graphics.fillStyle(0x87CEEB, 1);
      graphics.fillCircle(-15, -10, 10);
      graphics.fillCircle(15, -10, 10);
      graphics.generateTexture('player_pokemon', 120, 100);
      graphics.destroy();
      
      const playerSprite = this.add.sprite(width / 4, height / 2 - 20, 'player_pokemon')
        .setOrigin(0.5)
        .setScale(1.2)
        .setName('player_sprite');
    }
    
    if (opponentPokemon) {
      const graphics = this.add.graphics();
      graphics.fillStyle(0xFF6347, 1);
      graphics.fillEllipse(0, 0, 60, 50);
      graphics.fillStyle(0xFFFFFF, 1);
      graphics.fillCircle(-15, -10, 10);
      graphics.fillCircle(15, -10, 10);
      graphics.generateTexture('opponent_pokemon', 120, 100);
      graphics.destroy();
      
      const opponentSprite = this.add.sprite(width * 3 / 4, height / 2 - 120, 'opponent_pokemon')
        .setOrigin(0.5)
        .setScale(0.9)
        .setName('opponent_sprite');
    }
  }
  
  private renderHealthBars() {
    const { width, height } = this.scale;
    
    const playerPokemon = getPokemonById(this.battleState.playerPokemon.pokemonId);
    const opponentPokemon = getPokemonById(this.battleState.opponentPokemon.pokemonId);
    
    if (playerPokemon) {
      this.renderHealthBar(
        width / 4,
        height / 2 + 80,
        playerPokemon,
        this.battleState.playerPokemon,
        true
      );
    }
    
    if (opponentPokemon) {
      this.renderHealthBar(
        width * 3 / 4,
        height / 2 - 180,
        opponentPokemon,
        this.battleState.opponentPokemon,
        false
      );
    }
  }
  
  private renderHealthBar(
    x: number,
    y: number,
    pokemonData: { name: string; types: string[] },
    ownedPokemon: OwnedPokemon,
    isPlayer: boolean
  ) {
    const stats = PokemonManager.getDisplayStats(ownedPokemon);
    const hpPercent = (ownedPokemon.currentHp / stats.hp) * 100;
    
    const container = this.add.container(x, y);
    container.setName(isPlayer ? 'player_hp_bar' : 'opponent_hp_bar');
    
    const bg = this.add.rectangle(0, 0, 200, 80, 0xFFFFFF, 0.9)
      .setStrokeStyle(3, 0x333333)
      .setOrigin(0.5);
    container.add(bg);
    
    const nameText = this.add.text(-80, -25, pokemonData.name, {
      fontSize: '18px',
      color: '#000000',
      fontStyle: 'bold'
    }).setOrigin(0, 0.5);
    container.add(nameText);
    
    const levelText = this.add.text(80, -25, `Lv.${ownedPokemon.level}`, {
      fontSize: '16px',
      color: '#666666'
    }).setOrigin(1, 0.5);
    container.add(levelText);
    
    let typeX = -80;
    for (const type of pokemonData.types) {
      const typeColor = TYPE_COLORS[type as keyof typeof TYPE_COLORS] || 0x888888;
      const typeBg = this.add.rectangle(typeX + 30, 5, 60, 20, typeColor)
        .setOrigin(0, 0.5);
      container.add(typeBg);
      
      const typeText = this.add.text(typeX + 60, 5, TYPE_NAMES[type as keyof typeof TYPE_NAMES] || type, {
        fontSize: '12px',
        color: '#FFFFFF',
        fontStyle: 'bold'
      }).setOrigin(0.5, 0.5);
      container.add(typeText);
      
      typeX += 70;
    }
    
    const hpBg = this.add.rectangle(0, 25, 180, 16, 0xCCCCCC, 1)
      .setOrigin(0.5);
    container.add(hpBg);
    
    const hpFillColor = hpPercent > 50 ? 0x00FF00 : hpPercent > 20 ? 0xFFFF00 : 0xFF0000;
    const hpFill = this.add.rectangle(-90, 25, 180 * (hpPercent / 100), 16, hpFillColor, 1)
      .setOrigin(0, 0.5)
      .setName('hp_fill');
    container.add(hpFill);
    
    if (isPlayer) {
      const hpText = this.add.text(80, 25, `${ownedPokemon.currentHp}/${stats.hp}`, {
        fontSize: '12px',
        color: '#000000'
      }).setOrigin(1, 0.5)
        .setName('hp_text');
      container.add(hpText);
    }
  }
  
  private renderBattleMenu() {
    const { width, height } = this.scale;
    
    const menuContainer = this.add.container(width / 2, height - 120);
    menuContainer.setName('battle_menu');
    
    const bg = this.add.rectangle(0, 0, width - 40, 180, 0xFFFFFF, 0.95)
      .setStrokeStyle(4, 0x333333)
      .setOrigin(0.5);
    menuContainer.add(bg);
    
    this.renderMainMenu(menuContainer);
  }
  
  private renderMainMenu(container: Phaser.GameObjects.Container) {
    const { width } = this.scale;
    
    container.list.forEach(child => {
      if (child instanceof Phaser.GameObjects.Text || child instanceof Phaser.GameObjects.Rectangle) {
        if (child !== container.list[0]) {
          child.destroy();
        }
      }
    });
    
    const options = [
      { text: '战斗', key: 'fight' },
      { text: '道具', key: 'item' },
      { text: '宝可梦', key: 'pokemon' },
      { text: '逃跑', key: 'run' }
    ];
    
    const startX = -(width - 80) / 2 + 100;
    const spacing = 250;
    
    for (let i = 0; i < options.length; i++) {
      const option = options[i];
      const x = startX + (i % 2) * spacing;
      const y = Math.floor(i / 2) * 50 - 20;
      
      const btnBg = this.add.rectangle(x, y, 200, 40, 0xDDDDDD, 1)
        .setStrokeStyle(2, 0x888888)
        .setOrigin(0.5)
        .setData('option', option.key);
      container.add(btnBg);
      
      const btnText = this.add.text(x, y, option.text, {
        fontSize: '24px',
        color: '#000000',
        fontStyle: 'bold'
      }).setOrigin(0.5)
        .setData('option', option.key);
      container.add(btnText);
    }
    
    this.uiState = 'menu';
    this.updateMenuSelection(container, 0);
  }
  
  private renderMovesMenu(container: Phaser.GameObjects.Container) {
    const { width } = this.scale;
    
    container.list.forEach(child => {
      if (child instanceof Phaser.GameObjects.Text || child instanceof Phaser.GameObjects.Rectangle) {
        if (child !== container.list[0]) {
          child.destroy();
        }
      }
    });
    
    const moves = this.battleState.playerPokemon.moves;
    const startX = -(width - 80) / 2 + 100;
    const spacing = 250;
    
    for (let i = 0; i < 4; i++) {
      if (i >= moves.length) {
        break;
      }
      
      const ownedMove = moves[i];
      const move = getMoveById(ownedMove.moveId);
      
      if (!move) {
        continue;
      }
      
      const x = startX + (i % 2) * spacing;
      const y = Math.floor(i / 2) * 60 - 20;
      
      const typeColor = TYPE_COLORS[move.type] || 0x888888;
      const btnBg = this.add.rectangle(x, y, 200, 50, typeColor, 0.8)
        .setStrokeStyle(2, 0x333333)
        .setOrigin(0.5)
        .setData('moveIndex', i);
      container.add(btnBg);
      
      const nameText = this.add.text(x - 90, y - 15, move.name, {
        fontSize: '18px',
        color: '#FFFFFF',
        fontStyle: 'bold'
      }).setOrigin(0, 0.5);
      container.add(nameText);
      
      const ppText = this.add.text(x + 90, y + 10, `PP: ${ownedMove.pp}/${ownedMove.maxPp}`, {
        fontSize: '14px',
        color: '#FFFFFF'
      }).setOrigin(1, 0.5);
      container.add(ppText);
      
      const powerText = this.add.text(x - 90, y + 10, 
        move.power > 0 ? `威力: ${move.power}` : '变化', {
        fontSize: '14px',
        color: '#FFFFFF'
      }).setOrigin(0, 0.5);
      container.add(powerText);
    }
    
    const backText = this.add.text(0, 55, '按 X 返回', {
      fontSize: '16px',
      color: '#666666'
    }).setOrigin(0.5);
    container.add(backText);
    
    this.uiState = 'moves';
    this.selectedMoveIndex = 0;
    this.updateMoveSelection(container, 0);
  }
  
  private renderItemsMenu(container: Phaser.GameObjects.Container) {
    const { width, height } = this.scale;
    
    container.list.forEach(child => {
      if (child instanceof Phaser.GameObjects.Text || child instanceof Phaser.GameObjects.Rectangle) {
        if (child !== container.list[0]) {
          child.destroy();
        }
      }
    });
    
    const usableItems = this.playerData.inventory.filter(item => {
      const itemData = getItemById(item.itemId);
      if (!itemData) return false;
      
      if (itemData.type === 'pokeball' && this.isWildBattle) {
        return true;
      }
      
      if (itemData.type === 'heal') {
        return true;
      }
      
      if (itemData.type === 'status_heal') {
        return true;
      }
      
      return false;
    });
    
    if (usableItems.length === 0) {
      const noItemText = this.add.text(0, 0, '没有可用的道具！', {
        fontSize: '24px',
        color: '#666666'
      }).setOrigin(0.5);
      container.add(noItemText);
      
      const backText = this.add.text(0, 40, '按 X 返回', {
        fontSize: '16px',
        color: '#666666'
      }).setOrigin(0.5);
      container.add(backText);
      
      return;
    }
    
    const startY = -60;
    const spacing = 40;
    const maxDisplay = 4;
    const startIndex = Math.max(0, this.selectedItemIndex - 1);
    
    for (let i = 0; i < maxDisplay; i++) {
      const itemIndex = startIndex + i;
      
      if (itemIndex >= usableItems.length) {
        break;
      }
      
      const item = usableItems[itemIndex];
      const itemData = getItemById(item.itemId);
      
      if (!itemData) {
        continue;
      }
      
      const y = startY + i * spacing;
      
      const btnBg = this.add.rectangle(0, y, width - 80, 35, 0xEEEEEE, 1)
        .setStrokeStyle(1, 0xCCCCCC)
        .setOrigin(0.5)
        .setData('itemIndex', itemIndex);
      container.add(btnBg);
      
      const nameText = this.add.text(-(width - 100) / 2, y, itemData.name, {
        fontSize: '18px',
        color: '#000000'
      }).setOrigin(0, 0.5);
      container.add(nameText);
      
      const countText = this.add.text((width - 100) / 2, y, `x${item.quantity}`, {
        fontSize: '16px',
        color: '#666666'
      }).setOrigin(1, 0.5);
      container.add(countText);
    }
    
    const backText = this.add.text(0, 55, '按 X 返回', {
      fontSize: '16px',
      color: '#666666'
    }).setOrigin(0.5);
    container.add(backText);
    
    this.uiState = 'items';
  }
  
  private renderSwitchMenu(container: Phaser.GameObjects.Container) {
    const { width, height } = this.scale;
    
    container.list.forEach(child => {
      if (child instanceof Phaser.GameObjects.Text || child instanceof Phaser.GameObjects.Rectangle) {
        if (child !== container.list[0]) {
          child.destroy();
        }
      }
    });
    
    const team = this.playerData.team;
    
    if (team.length === 0) {
      const noPokemonText = this.add.text(0, 0, '没有宝可梦！', {
        fontSize: '24px',
        color: '#666666'
      }).setOrigin(0.5);
      container.add(noPokemonText);
      
      const backText = this.add.text(0, 40, '按 X 返回', {
        fontSize: '16px',
        color: '#666666'
      }).setOrigin(0.5);
      container.add(backText);
      
      return;
    }
    
    const startY = -60;
    const spacing = 50;
    const maxDisplay = 3;
    const startIndex = Math.max(0, this.selectedPokemonIndex - 1);
    
    for (let i = 0; i < maxDisplay; i++) {
      const pokemonIndex = startIndex + i;
      
      if (pokemonIndex >= team.length) {
        break;
      }
      
      const ownedPokemon = team[pokemonIndex];
      const pokemonData = getPokemonById(ownedPokemon.pokemonId);
      
      if (!pokemonData) {
        continue;
      }
      
      const y = startY + i * spacing;
      const stats = PokemonManager.getDisplayStats(ownedPokemon);
      const hpPercent = (ownedPokemon.currentHp / stats.hp) * 100;
      
      const isFainted = PokemonManager.isFainted(ownedPokemon);
      const isCurrent = ownedPokemon === this.battleState.playerPokemon;
      
      const bgColor = isFainted ? 0xCCCCCC : isCurrent ? 0xFFFF99 : 0xEEEEEE;
      
      const btnBg = this.add.rectangle(0, y, width - 80, 45, bgColor, 1)
        .setStrokeStyle(1, isCurrent ? 0xFFD700 : 0xCCCCCC)
        .setOrigin(0.5)
        .setData('pokemonIndex', pokemonIndex);
      container.add(btnBg);
      
      const nameText = this.add.text(-(width - 100) / 2, y - 10, 
        `${pokemonData.name} Lv.${ownedPokemon.level}`, {
        fontSize: '16px',
        color: isFainted ? '#999999' : '#000000',
        fontStyle: 'bold'
      }).setOrigin(0, 0.5);
      container.add(nameText);
      
      if (isCurrent) {
        const currentText = this.add.text((width - 100) / 2, y - 10, '当前', {
          fontSize: '12px',
          color: '#FFD700',
          fontStyle: 'bold'
        }).setOrigin(1, 0.5);
        container.add(currentText);
      }
      
      if (isFainted) {
        const faintedText = this.add.text(0, y + 10, '已倒下', {
          fontSize: '14px',
          color: '#FF0000',
          fontStyle: 'bold'
        }).setOrigin(0.5);
        container.add(faintedText);
      } else {
        const hpBg = this.add.rectangle(0, y + 10, 150, 12, 0xCCCCCC, 1)
          .setOrigin(0.5);
        container.add(hpBg);
        
        const hpFillColor = hpPercent > 50 ? 0x00FF00 : hpPercent > 20 ? 0xFFFF00 : 0xFF0000;
        const hpFill = this.add.rectangle(-75, y + 10, 150 * (hpPercent / 100), 12, hpFillColor, 1)
          .setOrigin(0, 0.5);
        container.add(hpFill);
        
        const hpText = this.add.text((width - 100) / 2, y + 10, 
          `${ownedPokemon.currentHp}/${stats.hp}`, {
          fontSize: '12px',
          color: '#000000'
        }).setOrigin(1, 0.5);
        container.add(hpText);
      }
    }
    
    const backText = this.add.text(0, 55, '按 X 返回', {
      fontSize: '16px',
      color: '#666666'
    }).setOrigin(0.5);
    container.add(backText);
    
    this.uiState = 'switch';
  }
  
  private renderBattleLog(container: Phaser.GameObjects.Container) {
    const { width } = this.scale;
    
    container.list.forEach(child => {
      if (child instanceof Phaser.GameObjects.Text || child instanceof Phaser.GameObjects.Rectangle) {
        if (child !== container.list[0]) {
          child.destroy();
        }
      }
    });
    
    const logText = this.add.text(0, 0, this.battleState.battleLog[this.logIndex] || '', {
      fontSize: '22px',
      color: '#000000',
      wordWrap: { width: width - 80 },
      lineSpacing: 8
    }).setOrigin(0.5);
    container.add(logText);
    
    const continueText = this.add.text((width - 80) / 2 - 20, 60, '▶', {
      fontSize: '24px',
      color: '#666666'
    }).setOrigin(1, 0.5);
    container.add(continueText);
    
    this.uiState = 'battle';
  }
  
  private updateMenuSelection(container: Phaser.GameObjects.Container, selectedIndex: number) {
    const buttons = container.list.filter(child => 
      child instanceof Phaser.GameObjects.Rectangle && child.data.has('option')
    );
    
    buttons.forEach((btn, index) => {
      if (btn instanceof Phaser.GameObjects.Rectangle) {
        if (index === selectedIndex) {
          btn.fillColor = 0xFFFF99;
          btn.strokeColor = 0xFFD700;
          btn.lineWidth = 3;
        } else {
          btn.fillColor = 0xDDDDDD;
          btn.strokeColor = 0x888888;
          btn.lineWidth = 2;
        }
      }
    });
  }
  
  private updateMoveSelection(container: Phaser.GameObjects.Container, selectedIndex: number) {
    const buttons = container.list.filter(child => 
      child instanceof Phaser.GameObjects.Rectangle && child.data.has('moveIndex')
    );
    
    buttons.forEach((btn, index) => {
      if (btn instanceof Phaser.GameObjects.Rectangle) {
        if (index === selectedIndex) {
          btn.strokeColor = 0xFFD700;
          btn.lineWidth = 4;
          btn.setScale(1.05);
        } else {
          btn.strokeColor = 0x333333;
          btn.lineWidth = 2;
          btn.setScale(1);
        }
      }
    });
  }
  
  private handleNavigation(direction: string) {
    const menuContainer = this.children.list.find(child => 
      child instanceof Phaser.GameObjects.Container && child.name === 'battle_menu'
    ) as Phaser.GameObjects.Container;
    
    if (!menuContainer) {
      return;
    }
    
    switch (this.uiState) {
      case 'menu':
        {
          const totalOptions = 4;
          switch (direction) {
            case 'up':
              this.selectedMoveIndex = (this.selectedMoveIndex - 2 + totalOptions) % totalOptions;
              break;
            case 'down':
              this.selectedMoveIndex = (this.selectedMoveIndex + 2) % totalOptions;
              break;
            case 'left':
              this.selectedMoveIndex = (this.selectedMoveIndex - 1 + totalOptions) % totalOptions;
              break;
            case 'right':
              this.selectedMoveIndex = (this.selectedMoveIndex + 1) % totalOptions;
              break;
          }
          this.updateMenuSelection(menuContainer, this.selectedMoveIndex);
        }
        break;
        
      case 'moves':
        {
          const totalMoves = Math.min(4, this.battleState.playerPokemon.moves.length);
          switch (direction) {
            case 'up':
              this.selectedMoveIndex = (this.selectedMoveIndex - 2 + totalMoves) % totalMoves;
              break;
            case 'down':
              this.selectedMoveIndex = (this.selectedMoveIndex + 2) % totalMoves;
              break;
            case 'left':
              this.selectedMoveIndex = (this.selectedMoveIndex - 1 + totalMoves) % totalMoves;
              break;
            case 'right':
              this.selectedMoveIndex = (this.selectedMoveIndex + 1) % totalMoves;
              break;
          }
          this.updateMoveSelection(menuContainer, this.selectedMoveIndex);
        }
        break;
        
      case 'items':
        {
          const totalItems = this.playerData.inventory.length;
          if (totalItems > 0) {
            switch (direction) {
              case 'up':
                this.selectedItemIndex = Math.max(0, this.selectedItemIndex - 1);
                this.renderItemsMenu(menuContainer);
                break;
              case 'down':
                this.selectedItemIndex = Math.min(totalItems - 1, this.selectedItemIndex + 1);
                this.renderItemsMenu(menuContainer);
                break;
            }
          }
        }
        break;
        
      case 'switch':
        {
          const totalPokemon = this.playerData.team.length;
          if (totalPokemon > 0) {
            switch (direction) {
              case 'up':
                this.selectedPokemonIndex = Math.max(0, this.selectedPokemonIndex - 1);
                this.renderSwitchMenu(menuContainer);
                break;
              case 'down':
                this.selectedPokemonIndex = Math.min(totalPokemon - 1, this.selectedPokemonIndex + 1);
                this.renderSwitchMenu(menuContainer);
                break;
            }
          }
        }
        break;
    }
  }
  
  private handleBackAction() {
    const menuContainer = this.children.list.find(child => 
      child instanceof Phaser.GameObjects.Container && child.name === 'battle_menu'
    ) as Phaser.GameObjects.Container;
    
    if (!menuContainer) {
      return;
    }
    
    switch (this.uiState) {
      case 'moves':
      case 'items':
      case 'switch':
        this.renderMainMenu(menuContainer);
        break;
    }
  }
  
  private handleConfirmAction() {
    const menuContainer = this.children.list.find(child => 
      child instanceof Phaser.GameObjects.Container && child.name === 'battle_menu'
    ) as Phaser.GameObjects.Container;
    
    if (!menuContainer) {
      return;
    }
    
    switch (this.uiState) {
      case 'menu':
        this.handleMenuSelection(menuContainer);
        break;
        
      case 'moves':
        this.executePlayerMove(menuContainer);
        break;
        
      case 'battle':
        this.advanceBattleLog(menuContainer);
        break;
        
      case 'result':
        this.endBattle();
        break;
    }
  }
  
  private handleMenuSelection(container: Phaser.GameObjects.Container) {
    const options = ['fight', 'item', 'pokemon', 'run'];
    const selectedOption = options[this.selectedMoveIndex];
    
    switch (selectedOption) {
      case 'fight':
        this.renderMovesMenu(container);
        break;
        
      case 'item':
        this.selectedItemIndex = 0;
        this.renderItemsMenu(container);
        break;
        
      case 'pokemon':
        this.selectedPokemonIndex = 0;
        this.renderSwitchMenu(container);
        break;
        
      case 'run':
        this.attemptRun(container);
        break;
    }
  }
  
  private executePlayerMove(container: Phaser.GameObjects.Container) {
    const moves = this.battleState.playerPokemon.moves;
    
    if (this.selectedMoveIndex >= moves.length) {
      return;
    }
    
    const ownedMove = moves[this.selectedMoveIndex];
    const move = getMoveById(ownedMove.moveId);
    
    if (!move) {
      return;
    }
    
    if (ownedMove.pp <= 0) {
      this.battleState.battleLog.push('PP 不足！');
      this.logIndex = this.battleState.battleLog.length - 1;
      this.renderBattleLog(container);
      return;
    }
    
    this.battleState = BattleSystem.executeMove(this.battleState, move, true);
    this.logIndex = 0;
    
    this.renderBattleLog(container);
  }
  
  private attemptRun(container: Phaser.GameObjects.Container) {
    if (!this.isWildBattle) {
      this.battleState.battleLog.push('在训练家对战中不能逃跑！');
      this.logIndex = 0;
      this.renderBattleLog(container);
      return;
    }
    
    const result = BattleSystem.runAway(this.battleState);
    
    this.battleState.battleLog.push(result.message);
    this.logIndex = 0;
    
    if (result.success) {
      this.battleState.isFinished = true;
      this.resultMessage = result.message;
    }
    
    this.renderBattleLog(container);
  }
  
  private advanceBattleLog(container: Phaser.GameObjects.Container) {
    this.logIndex++;
    
    if (this.battleState.isFinished) {
      this.showBattleResult(container);
      return;
    }
    
    if (this.logIndex < this.battleState.battleLog.length) {
      this.renderBattleLog(container);
    } else {
      this.executeOpponentTurn(container);
    }
  }
  
  private executeOpponentTurn(container: Phaser.GameObjects.Container) {
    this.isAnimating = true;
    
    const opponentPokemon = getPokemonById(this.battleState.opponentPokemon.pokemonId);
    
    if (!opponentPokemon) {
      this.isAnimating = false;
      this.renderMainMenu(container);
      return;
    }
    
    const moves = this.battleState.opponentPokemon.moves;
    
    if (moves.length === 0) {
      this.isAnimating = false;
      this.renderMainMenu(container);
      return;
    }
    
    const randomMoveIndex = Math.floor(Math.random() * moves.length);
    const ownedMove = moves[randomMoveIndex];
    const move = getMoveById(ownedMove.moveId);
    
    if (!move) {
      this.isAnimating = false;
      this.renderMainMenu(container);
      return;
    }
    
    this.battleState = BattleSystem.executeMove(this.battleState, move, false);
    this.logIndex = 0;
    
    this.isAnimating = false;
    this.renderBattleLog(container);
  }
  
  private showBattleResult(container: Phaser.GameObjects.Container) {
    const { width, height } = this.scale;
    
    container.list.forEach(child => {
      if (child instanceof Phaser.GameObjects.Text || child instanceof Phaser.GameObjects.Rectangle) {
        if (child !== container.list[0]) {
          child.destroy();
        }
      }
    });
    
    let resultText = '';
    let resultColor = 0x000000;
    
    if (this.battleState.winner === 'player') {
      resultText = '你赢得了战斗！';
      resultColor = 0x008800;
      
      const opponentPokemon = getPokemonById(this.battleState.opponentPokemon.pokemonId);
      if (opponentPokemon) {
        const expGain = PokemonManager.calculateWildEncounterExperience(
          this.battleState.opponentPokemon,
          opponentPokemon,
          !this.isWildBattle
        );
        
        const moneyGain = this.isWildBattle ? 0 : 1000;
        
        const result = PokemonManager.addExperience(
          this.battleState.playerPokemon,
          expGain
        );
        
        this.playerData.team = this.playerData.team.map(p => {
          if (p === this.battleState.playerPokemon) {
            return result.pokemon;
          }
          return p;
        });
        
        if (result.leveledUp) {
          this.battleState.battleLog.push(`${getPokemonById(result.pokemon.pokemonId)?.name} 升到了 Lv.${result.newLevel}！`);
        }
        
        this.earnedExp = expGain;
        this.earnedMoney = moneyGain;
        this.playerData.money += moneyGain;
      }
    } else if (this.battleState.winner === 'opponent') {
      resultText = '你输掉了战斗...';
      resultColor = 0x880000;
    } else {
      resultText = this.resultMessage;
    }
    
    const titleText = this.add.text(0, -40, resultText, {
      fontSize: '32px',
      color: `#${resultColor.toString(16).padStart(6, '0')}`,
      fontStyle: 'bold'
    }).setOrigin(0.5);
    container.add(titleText);
    
    if (this.earnedExp > 0) {
      const expText = this.add.text(0, 0, `获得经验：${this.earnedExp}`, {
        fontSize: '20px',
        color: '#000000'
      }).setOrigin(0.5);
      container.add(expText);
    }
    
    if (this.earnedMoney > 0) {
      const moneyText = this.add.text(0, 30, `获得金钱：${this.earnedMoney}`, {
        fontSize: '20px',
        color: '#000000'
      }).setOrigin(0.5);
      container.add(moneyText);
    }
    
    const continueText = this.add.text(0, 60, '按 Z 继续', {
      fontSize: '18px',
      color: '#666666'
    }).setOrigin(0.5);
    container.add(continueText);
    
    SaveSystem.saveGame(this.playerData);
    
    this.uiState = 'result';
  }
  
  private endBattle() {
    if (this.battleState.winner === 'opponent') {
      this.playerData.team = PokemonManager.healAllPokemon(this.playerData.team);
      this.playerData.currentLocation = 'pallet_town';
      this.playerData.money = Math.floor(this.playerData.money / 2);
      SaveSystem.saveGame(this.playerData);
    }
    
    this.scene.start('WorldScene', { playerData: this.playerData });
  }
}
