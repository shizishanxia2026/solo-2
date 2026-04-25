import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  
  constructor() {
    super({ key: 'BootScene' });
  }
  
  preload() {
    this.load.image('background', 'assets/background.png');
  }
  
  create() {
    this.scene.start('MainMenuScene');
  }
}
