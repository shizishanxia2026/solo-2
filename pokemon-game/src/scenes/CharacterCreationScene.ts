import Phaser from 'phaser';
import { SaveSystem } from '../systems/SaveSystem';
import { PokemonManager } from '../systems/PokemonManager';
import { getPokemonById } from '../config/PokemonData';

interface StarterPokemon {
  id: number;
  name: string;
  description: string;
}

export class CharacterCreationScene extends Phaser.Scene {
  
  private playerName: string = '';
  private nameInputText?: Phaser.GameObjects.Text;
  private selectedStarter: number = 0;
  private starterOptions: StarterPokemon[] = [
    { id: 1, name: '妙蛙种子', description: '草属性的宝可梦，适合新手训练家。' },
    { id: 4, name: '小火龙', description: '火属性的宝可梦，攻击力很强。' },
    { id: 7, name: '杰尼龟', description: '水属性的宝可梦，防御力很高。' }
  ];
  private state: 'name' | 'starter' = 'name';
  private cursorKeys?: Phaser.Types.Input.Keyboard.CursorKeys;
  
  constructor() {
    super({ key: 'CharacterCreationScene' });
  }
  
  create() {
    const { width, height } = this.scale;
    
    this.add.rectangle(width / 2, height / 2, width, height, 0x1a1a2e);
    
    this.cursorKeys = this.input.keyboard?.createCursorKeys();
    
    this.showNameInput();
    
    this.input.keyboard?.on('keydown', (event: KeyboardEvent) => {
      if (this.state === 'name') {
        this.handleNameInput(event);
      }
    });
    
    this.input.keyboard?.on('keydown-LEFT', () => {
      if (this.state === 'starter') {
        this.selectedStarter = Math.max(0, this.selectedStarter - 1);
        this.updateStarterSelection();
      }
    });
    
    this.input.keyboard?.on('keydown-RIGHT', () => {
      if (this.state === 'starter') {
        this.selectedStarter = Math.min(this.starterOptions.length - 1, this.selectedStarter + 1);
        this.updateStarterSelection();
      }
    });
    
    this.input.keyboard?.on('keydown-SPACE', () => {
      this.confirmSelection();
    });
    
    this.input.keyboard?.on('keydown-ENTER', () => {
      this.confirmSelection();
    });
  }
  
  private showNameInput() {
    const { width, height } = this.scale;
    
    this.add.text(width / 2, 100, '创建你的角色', {
      fontSize: '48px',
      color: '#FFD700',
      fontStyle: 'bold'
    }).setOrigin(0.5);
    
    this.add.text(width / 2, 200, '请输入你的名字：', {
      fontSize: '28px',
      color: '#FFFFFF'
    }).setOrigin(0.5);
    
    this.add.rectangle(width / 2, 280, 300, 60, 0x333333)
      .setStrokeStyle(2, 0xFFD700);
    
    this.nameInputText = this.add.text(width / 2, 280, '', {
      fontSize: '32px',
      color: '#FFFFFF'
    }).setOrigin(0.5);
    
    this.add.text(width / 2, 350, '（最多10个字符，按回车确认）', {
      fontSize: '18px',
      color: '#AAAAAA'
    }).setOrigin(0.5);
  }
  
  private handleNameInput(event: KeyboardEvent) {
    if (event.key === 'Backspace') {
      this.playerName = this.playerName.slice(0, -1);
    } else if (event.key.length === 1 && this.playerName.length < 10) {
      if (/^[a-zA-Z0-9\u4e00-\u9fa5]$/.test(event.key)) {
        this.playerName += event.key;
      }
    }
    
    if (this.nameInputText) {
      this.nameInputText.setText(this.playerName);
    }
  }
  
  private confirmSelection() {
    if (this.state === 'name') {
      if (this.playerName.trim().length === 0) {
        this.showMessage('请输入一个有效的名字！');
        return;
      }
      
      this.state = 'starter';
      this.showStarterSelection();
    } else {
      this.confirmStarter();
    }
  }
  
  private showStarterSelection() {
    const { width, height } = this.scale;
    
    this.children.list.forEach(child => {
      if (child instanceof Phaser.GameObjects.Text && 
          (child.text.includes('创建你的角色') || 
           child.text.includes('请输入你的名字') ||
           child.text.includes('最多10个字符'))) {
        child.destroy();
      }
      if (child instanceof Phaser.GameObjects.Rectangle && 
          child.width === 300 && child.height === 60) {
        child.destroy();
      }
    });
    
    if (this.nameInputText) {
      this.nameInputText.destroy();
    }
    
    this.add.text(width / 2, 100, `你好，${this.playerName}！`, {
      fontSize: '36px',
      color: '#FFD700',
      fontStyle: 'bold'
    }).setOrigin(0.5);
    
    this.add.text(width / 2, 160, '选择你的初始宝可梦：', {
      fontSize: '24px',
      color: '#FFFFFF'
    }).setOrigin(0.5);
    
    const startX = width / 2 - 300;
    const spacing = 300;
    
    for (let i = 0; i < this.starterOptions.length; i++) {
      const option = this.starterOptions[i];
      const pokemon = getPokemonById(option.id);
      
      if (pokemon) {
        const x = startX + i * spacing;
        
        const container = this.add.container(x, 300);
        
        const background = this.add.rectangle(0, 0, 250, 200, 0x333333)
          .setStrokeStyle(3, 0x666666);
        container.add(background);
        
        const nameText = this.add.text(0, -70, pokemon.name, {
          fontSize: '28px',
          color: '#FFFFFF',
          fontStyle: 'bold'
        }).setOrigin(0.5);
        container.add(nameText);
        
        const typesText = this.add.text(0, -40, pokemon.types.join(' / '), {
          fontSize: '18px',
          color: '#AAAAAA'
        }).setOrigin(0.5);
        container.add(typesText);
        
        const descText = this.add.text(0, 20, option.description, {
          fontSize: '16px',
          color: '#CCCCCC',
          align: 'center',
          wordWrap: { width: 200 }
        }).setOrigin(0.5);
        container.add(descText);
        
        container.setSize(250, 200);
        container.setInteractive({ useHandCursor: true });
        
        container.on('pointerdown', () => {
          this.selectedStarter = i;
          this.updateStarterSelection();
        });
      }
    }
    
    this.add.text(width / 2, 480, '使用方向键选择，按回车确认', {
      fontSize: '18px',
      color: '#AAAAAA'
    }).setOrigin(0.5);
    
    this.updateStarterSelection();
  }
  
  private updateStarterSelection() {
    const containers = this.children.list.filter(child => 
      child instanceof Phaser.GameObjects.Container
    );
    
    containers.forEach((container, index) => {
      if (container instanceof Phaser.GameObjects.Container) {
        const background = container.list.find(child => 
          child instanceof Phaser.GameObjects.Rectangle && child.width === 250
        ) as Phaser.GameObjects.Rectangle;
        
        if (background) {
          if (index === this.selectedStarter) {
            background.setStrokeStyle(4, 0xFFD700);
            background.fillColor = 0x444444;
          } else {
            background.setStrokeStyle(3, 0x666666);
            background.fillColor = 0x333333;
          }
        }
      }
    });
  }
  
  private confirmStarter() {
    const starter = this.starterOptions[this.selectedStarter];
    const pokemon = getPokemonById(starter.id);
    
    if (!pokemon) {
      this.showMessage('选择失败，请重试。');
      return;
    }
    
    const playerData = SaveSystem.createNewPlayerData(this.playerName);
    
    const starterPokemon = PokemonManager.createOwnedPokemon(
      starter.id,
      5,
      { nickname: pokemon.name }
    );
    
    if (starterPokemon) {
      playerData.team = [starterPokemon];
      playerData.pokedexSeen = [starter.id];
      playerData.pokedexCaught = [starter.id];
    }
    
    if (SaveSystem.saveGame(playerData)) {
      this.showMessage(`恭喜！${pokemon.name} 成为了你的伙伴！`);
      this.time.delayedCall(2500, () => {
        this.scene.start('WorldScene', { playerData });
      });
    } else {
      this.showMessage('保存游戏失败，请重试。');
    }
  }
  
  private showMessage(message: string) {
    const { width, height } = this.scale;
    
    const existingMsg = this.children.list.find(child => 
      child instanceof Phaser.GameObjects.Rectangle && child.width === width * 0.8
    );
    if (existingMsg) {
      existingMsg.destroy();
      const textToRemove = this.children.list.find(child =>
        child instanceof Phaser.GameObjects.Text && child.text === message
      );
      if (textToRemove) {
        textToRemove.destroy();
      }
    }
    
    this.add.rectangle(width / 2, height / 2, width * 0.8, 100, 0x000000, 0.9)
      .setOrigin(0.5);
    
    this.add.text(width / 2, height / 2, message, {
      fontSize: '24px',
      color: '#FFFFFF',
      align: 'center',
      wordWrap: { width: width * 0.7 }
    }).setOrigin(0.5);
  }
}
