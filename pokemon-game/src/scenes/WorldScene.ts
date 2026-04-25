import Phaser from 'phaser';
import { PlayerData, OwnedPokemon, NPCData } from '../types';
import { SaveSystem } from '../systems/SaveSystem';
import { getMapAreaById, MAP_DATA } from '../config/MapData';
import { getPokemonById } from '../config/PokemonData';
import { PokemonManager } from '../systems/PokemonManager';
import { PokedexSystem } from '../systems/PokedexSystem';

interface PlayerSprite {
  sprite: Phaser.GameObjects.Sprite;
  direction: 'up' | 'down' | 'left' | 'right';
}

export class WorldScene extends Phaser.Scene {
  
  private playerData!: PlayerData;
  private currentAreaId: string = 'pallet_town';
  private playerSprite?: PlayerSprite;
  private cursorKeys?: Phaser.Types.Input.Keyboard.CursorKeys;
  private isMoving: boolean = false;
  private encounterTimer: number = 0;
  private menuOpen: boolean = false;
  private dialogueBox?: Phaser.GameObjects.Container;
  private currentDialogueIndex: number = 0;
  private currentDialogue: string[] = [];
  private interactingNPC?: NPCData;
  
  constructor() {
    super({ key: 'WorldScene' });
  }
  
  init(data: { playerData?: PlayerData }) {
    if (data.playerData) {
      this.playerData = data.playerData;
      this.currentAreaId = this.playerData.currentLocation;
    }
  }
  
  create() {
    const { width, height } = this.scale;
    
    this.cursorKeys = this.input.keyboard?.createCursorKeys();
    
    this.renderMap();
    
    this.createPlayerSprite();
    
    this.createUI();
    
    this.input.keyboard?.on('keydown-X', () => {
      if (!this.menuOpen && !this.dialogueBox) {
        this.openMenu();
      } else if (this.menuOpen) {
        this.closeMenu();
      }
    });
    
    this.input.keyboard?.on('keydown-Z', () => {
      if (this.dialogueBox) {
        this.advanceDialogue();
      } else {
        this.checkInteraction();
      }
    });
    
    this.input.keyboard?.on('keydown-ESCAPE', () => {
      if (this.menuOpen) {
        this.closeMenu();
      } else if (this.dialogueBox) {
        this.closeDialogue();
      }
    });
  }
  
  private renderMap() {
    const { width, height } = this.scale;
    
    this.children.list.forEach(child => {
      if (child instanceof Phaser.GameObjects.Rectangle ||
          child instanceof Phaser.GameObjects.Text ||
          child instanceof Phaser.GameObjects.Container) {
        if (!child.name || child.name !== 'ui') {
          child.destroy();
        }
      }
    });
    
    const area = getMapAreaById(this.currentAreaId);
    
    if (!area) {
      return;
    }
    
    let bgColor = 0x87CEEB;
    
    switch (this.currentAreaId) {
      case 'pallet_town':
      case 'viridian_city':
        bgColor = 0x90EE90;
        break;
      case 'route_1':
      case 'route_22':
        bgColor = 0x7CFC00;
        break;
    }
    
    this.add.rectangle(width / 2, height / 2, width, height, bgColor);
    
    this.add.text(width / 2, 50, area.name, {
      fontSize: '32px',
      color: '#000000',
      fontStyle: 'bold',
      backgroundColor: 'rgba(255, 255, 255, 0.8)'
    }).setOrigin(0.5)
      .setPadding(20, 10);
    
    this.add.text(width / 2, height - 80, area.description, {
      fontSize: '16px',
      color: '#000000',
      backgroundColor: 'rgba(255, 255, 255, 0.8)',
      align: 'center',
      wordWrap: { width: width - 100 }
    }).setOrigin(0.5)
      .setPadding(10);
    
    if (area.connections.length > 0) {
      this.add.text(width / 2, height - 30, '可用路线：' + area.connections.map(id => {
        const connArea = getMapAreaById(id);
        return connArea ? connArea.name : id;
      }).join('、'), {
        fontSize: '14px',
        color: '#000088',
        backgroundColor: 'rgba(255, 255, 255, 0.6)'
      }).setOrigin(0.5);
    }
  }
  
  private createPlayerSprite() {
    const { width, height } = this.scale;
    
    const sprite = this.add.sprite(width / 2, height / 2, '')
      .setOrigin(0.5);
    
    const graphics = this.add.graphics();
    graphics.fillStyle(0xFF6B6B, 1);
    graphics.fillRect(-15, -20, 30, 40);
    graphics.fillStyle(0xFFE4C4, 1);
    graphics.fillCircle(0, -25, 12);
    graphics.fillStyle(0x4169E1, 1);
    graphics.fillRect(-20, 10, 15, 10);
    graphics.fillRect(5, 10, 15, 10);
    graphics.generateTexture('player', 50, 60);
    graphics.destroy();
    
    sprite.setTexture('player');
    
    this.playerSprite = {
      sprite,
      direction: 'down'
    };
  }
  
  private createUI() {
    const { width, height } = this.scale;
    
    const moneyText = this.add.text(20, 20, `钱：${this.playerData.money}`, {
      fontSize: '18px',
      color: '#000000',
      backgroundColor: 'rgba(255, 215, 0, 0.8)'
    }).setOrigin(0, 0)
      .setPadding(10, 5)
      .setName('ui');
    
    const badgeText = this.add.text(width - 20, 20, `徽章：${this.playerData.badges}/8`, {
      fontSize: '18px',
      color: '#000000',
      backgroundColor: 'rgba(255, 215, 0, 0.8)'
    }).setOrigin(1, 0)
      .setPadding(10, 5)
      .setName('ui');
    
    if (this.playerData.team.length > 0) {
      const leadPokemon = this.playerData.team[0];
      const pokemon = getPokemonById(leadPokemon.pokemonId);
      
      if (pokemon) {
        const stats = PokemonManager.getDisplayStats(leadPokemon);
        const hpPercent = (leadPokemon.currentHp / stats.hp) * 100;
        
        const teamInfo = this.add.container(width - 20, 60);
        
        const bg = this.add.rectangle(0, 0, 200, 80, 0xFFFFFF, 0.9)
          .setOrigin(1, 0);
        teamInfo.add(bg);
        
        const nameText = this.add.text(-10, 10, `${pokemon.name} Lv.${leadPokemon.level}`, {
          fontSize: '16px',
          color: '#000000',
          fontStyle: 'bold'
        }).setOrigin(1, 0);
        teamInfo.add(nameText);
        
        const hpBar = this.add.rectangle(-10, 40, 180, 20, 0xCCCCCC, 1)
          .setOrigin(1, 0);
        teamInfo.add(hpBar);
        
        const hpFillColor = hpPercent > 50 ? 0x00FF00 : hpPercent > 20 ? 0xFFFF00 : 0xFF0000;
        const hpFill = this.add.rectangle(-10, 40, 180 * (hpPercent / 100), 20, hpFillColor, 1)
          .setOrigin(1, 0);
        teamInfo.add(hpFill);
        
        const hpText = this.add.text(-10, 38, `${leadPokemon.currentHp}/${stats.hp}`, {
          fontSize: '12px',
          color: '#000000'
        }).setOrigin(1, 0);
        teamInfo.add(hpText);
        
        teamInfo.setName('ui');
      }
    }
    
    const controlsText = this.add.text(20, height - 20, '方向键：移动 | Z：互动 | X：菜单', {
      fontSize: '14px',
      color: '#000000',
      backgroundColor: 'rgba(255, 255, 255, 0.8)'
    }).setOrigin(0, 1)
      .setPadding(10, 5)
      .setName('ui');
  }
  
  update() {
    if (this.menuOpen || this.dialogueBox) {
      return;
    }
    
    if (!this.cursorKeys || !this.playerSprite) {
      return;
    }
    
    const speed = 4;
    let moved = false;
    
    if (this.cursorKeys.up?.isDown) {
      this.playerSprite.sprite.y -= speed;
      this.playerSprite.direction = 'up';
      moved = true;
    }
    if (this.cursorKeys.down?.isDown) {
      this.playerSprite.sprite.y += speed;
      this.playerSprite.direction = 'down';
      moved = true;
    }
    if (this.cursorKeys.left?.isDown) {
      this.playerSprite.sprite.x -= speed;
      this.playerSprite.direction = 'left';
      moved = true;
    }
    if (this.cursorKeys.right?.isDown) {
      this.playerSprite.sprite.x += speed;
      this.playerSprite.direction = 'right';
      moved = true;
    }
    
    const { width, height } = this.scale;
    this.playerSprite.sprite.x = Phaser.Math.Clamp(this.playerSprite.sprite.x, 50, width - 50);
    this.playerSprite.sprite.y = Phaser.Math.Clamp(this.playerSprite.sprite.y, 100, height - 100);
    
    if (moved) {
      this.encounterTimer++;
      
      const area = getMapAreaById(this.currentAreaId);
      
      if (area && area.wildPokemon.length > 0 && this.encounterTimer > 60) {
        if (Math.random() < 0.02) {
          this.triggerWildEncounter();
        }
      }
      
      if (this.encounterTimer > 120) {
        this.encounterTimer = 0;
      }
    }
    
    this.checkMapTransition();
  }
  
  private checkMapTransition() {
    const { width, height } = this.scale;
    const area = getMapAreaById(this.currentAreaId);
    
    if (!area || !this.playerSprite) {
      return;
    }
    
    if (area.connections.length > 0) {
      const x = this.playerSprite.sprite.x;
      const y = this.playerSprite.sprite.y;
      
      if (x < 30 || x > width - 30 || y < 120 || y > height - 120) {
        const nextAreaId = area.connections[Math.floor(Math.random() * area.connections.length)];
        const nextArea = getMapAreaById(nextAreaId);
        
        if (nextArea) {
          this.showTransitionMessage(`前往 ${nextArea.name}...`);
          
          this.time.delayedCall(1000, () => {
            this.currentAreaId = nextAreaId;
            this.playerData.currentLocation = nextAreaId;
            SaveSystem.saveGame(this.playerData);
            this.renderMap();
            this.encounterTimer = 0;
            
            if (this.playerSprite) {
              this.playerSprite.sprite.setPosition(width / 2, height / 2);
            }
            
            this.children.list.forEach(child => {
              if (child.name === 'ui') {
                child.destroy();
              }
            });
            this.createUI();
          });
        }
      }
    }
  }
  
  private showTransitionMessage(message: string) {
    const { width, height } = this.scale;
    
    this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.8)
      .setOrigin(0.5);
    
    this.add.text(width / 2, height / 2, message, {
      fontSize: '32px',
      color: '#FFFFFF'
    }).setOrigin(0.5);
  }
  
  private triggerWildEncounter() {
    const area = getMapAreaById(this.currentAreaId);
    
    if (!area || area.wildPokemon.length === 0) {
      return;
    }
    
    let totalRate = 0;
    for (const pokemon of area.wildPokemon) {
      totalRate += pokemon.encounterRate;
    }
    
    let randomValue = Math.random() * totalRate;
    let selectedPokemon = area.wildPokemon[0];
    
    for (const pokemon of area.wildPokemon) {
      if (randomValue < pokemon.encounterRate) {
        selectedPokemon = pokemon;
        break;
      }
      randomValue -= pokemon.encounterRate;
    }
    
    const level = Phaser.Math.Between(selectedPokemon.minLevel, selectedPokemon.maxLevel);
    
    const wildPokemon = PokemonManager.createOwnedPokemon(selectedPokemon.pokemonId, level);
    
    if (!wildPokemon) {
      return;
    }
    
    const pokemonData = getPokemonById(selectedPokemon.pokemonId);
    
    if (pokemonData) {
      this.playerData = PokedexSystem.markAsSeen(this.playerData, selectedPokemon.pokemonId);
      SaveSystem.saveGame(this.playerData);
      
      this.showTransitionMessage(`野生的 ${pokemonData.name} 出现了！`);
      
      this.time.delayedCall(1500, () => {
        this.scene.start('BattleScene', {
          playerData: this.playerData,
          wildPokemon,
          isWildBattle: true
        });
      });
    }
  }
  
  private checkInteraction() {
    const area = getMapAreaById(this.currentAreaId);
    
    if (!area || !this.playerSprite) {
      return;
    }
    
    for (const npc of area.npcs) {
      this.showDialogue(npc.dialogue, npc);
      break;
    }
  }
  
  private showDialogue(dialogue: string[], npc?: NPCData) {
    const { width, height } = this.scale;
    
    this.currentDialogue = dialogue;
    this.currentDialogueIndex = 0;
    this.interactingNPC = npc;
    
    this.dialogueBox = this.add.container(width / 2, height - 120);
    
    const bg = this.add.rectangle(0, 0, width - 40, 180, 0xFFFFFF, 0.95)
      .setStrokeStyle(4, 0x333333)
      .setOrigin(0.5);
    this.dialogueBox.add(bg);
    
    if (npc) {
      const nameBg = this.add.rectangle(-(width - 80) / 2 + 60, -70, 120, 30, 0x4169E1, 1)
        .setOrigin(0.5);
      this.dialogueBox.add(nameBg);
      
      const nameText = this.add.text(-(width - 80) / 2 + 60, -70, npc.name, {
        fontSize: '16px',
        color: '#FFFFFF',
        fontStyle: 'bold'
      }).setOrigin(0.5);
      this.dialogueBox.add(nameText);
    }
    
    const dialogueText = this.add.text(0, 0, dialogue[0], {
      fontSize: '20px',
      color: '#000000',
      wordWrap: { width: width - 80 },
      lineSpacing: 8
    }).setOrigin(0.5)
      .setName('dialogueText');
    this.dialogueBox.add(dialogueText);
    
    const continueText = this.add.text((width - 80) / 2 - 20, 60, '▶', {
      fontSize: '24px',
      color: '#666666'
    }).setOrigin(1, 0.5);
    this.dialogueBox.add(continueText);
  }
  
  private advanceDialogue() {
    if (!this.dialogueBox) {
      return;
    }
    
    this.currentDialogueIndex++;
    
    if (this.currentDialogueIndex >= this.currentDialogue.length) {
      this.closeDialogue();
      
      if (this.interactingNPC) {
        if (this.interactingNPC.givesItem) {
          // 给予道具
        }
        if (this.interactingNPC.isTrainer && this.interactingNPC.team) {
          // 开始训练家对战
        }
      }
    } else {
      const dialogueText = this.dialogueBox.list.find(child => 
        child instanceof Phaser.GameObjects.Text && child.name === 'dialogueText'
      ) as Phaser.GameObjects.Text;
      
      if (dialogueText) {
        dialogueText.setText(this.currentDialogue[this.currentDialogueIndex]);
      }
    }
  }
  
  private closeDialogue() {
    if (this.dialogueBox) {
      this.dialogueBox.destroy();
      this.dialogueBox = undefined;
      this.currentDialogue = [];
      this.currentDialogueIndex = 0;
      this.interactingNPC = undefined;
    }
  }
  
  private openMenu() {
    this.menuOpen = true;
    this.scene.launch('MenuScene', { playerData: this.playerData });
    this.scene.pause();
  }
  
  private closeMenu() {
    this.menuOpen = false;
    this.scene.stop('MenuScene');
    this.scene.resume();
  }
}
