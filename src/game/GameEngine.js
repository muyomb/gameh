import { GAME_CONFIG as C } from "../config/game.config.js";
import { Enemy, Tower, Projectile } from "./Entities.js";

export class GameEngine {
  constructor(events, logger) {
    this.events=events;this.logger=logger;this.reset();
  }
  reset() {
    this.gold=C.initialGold;this.lives=C.initialLives;this.wave=0;this.score=0;
    this.enemies=[];this.towers=[];this.projectiles=[];this.running=false;this.paused=false;
    this.waveActive=false;this.spawnQueue=0;this.spawnTimer=0;this.nextId=1;this.selectedTowerType="arrow";
    this.events?.emit("state",this.snapshot());
  }
  startWave() {
    if(this.waveActive||this.wave>=C.totalWaves||this.lives<=0)return false;
    this.wave++;this.waveActive=true;this.spawnQueue=5+this.wave*2;this.spawnTimer=0;
    this.events.emit("log",`Wave ${this.wave} started`);this.events.emit("state",this.snapshot());return true;
  }
  placeTower(type,x,y) {
    const stats=C.towers[type];if(!stats||this.gold<stats.cost)return false;
    const key=`${Math.round(x/C.tile)},${Math.round(y/C.tile)}`;
    if(this.#distanceToPath(x,y)<44)return false;
    if(this.towers.some(t=>`${Math.round(t.x/C.tile)},${Math.round(t.y/C.tile)}`===key))return false;
    this.gold-=stats.cost;this.towers.push(new Tower(this.nextId++,type,x,y,stats));
    this.events.emit("log",`${type} tower built`);this.events.emit("state",this.snapshot());return true;
  }
  upgradeTower(id) {
    const tower=this.towers.find(t=>t.id===id);if(!tower||this.gold<100)return false;
    this.gold-=100;tower.level++;this.events.emit("log",`Tower upgraded to level ${tower.level}`);this.events.emit("state",this.snapshot());return true;
  }
  update(dt,now) {
    if(this.paused||this.lives<=0)return;
    if(this.waveActive&&this.spawnQueue>0){this.spawnTimer-=dt;if(this.spawnTimer<=0){this.enemies.push(new Enemy({id:this.nextId++,wave:this.wave,path:C.path}));this.spawnQueue--;this.spawnTimer=0.8;}}
    for(const enemy of this.enemies){if(enemy.dead)continue;if(enemy.update(dt,now)){enemy.dead=true;this.lives--;this.events.emit("log","An enemy reached the exit");}}
    for(const tower of this.towers)tower.update(dt,this.enemies,(source,target)=>this.projectiles.push(new Projectile(source,target)));
    for(const projectile of this.projectiles)projectile.update(dt,this.enemies,now);
    const dead=this.enemies.filter(e=>e.dead&&e.hp<=0);
    for(const enemy of dead){this.gold+=enemy.reward;this.score+=enemy.reward*10;enemy.reward=0;}
    this.enemies=this.enemies.filter(e=>!e.dead);this.projectiles=this.projectiles.filter(p=>!p.dead);
    if(this.waveActive&&this.spawnQueue===0&&this.enemies.length===0){
      this.waveActive=false;
      if(this.lives>0){
        this.gold+=35+this.wave*5;
        this.events.emit("log",`Wave ${this.wave} cleared — bonus awarded`);
        if(this.wave>=C.totalWaves)this.events.emit("victory",{score:this.score,wave:this.wave});
      }
    }
    if(this.lives<=0)this.events.emit("gameover",{score:this.score,wave:this.wave});
  }
  #distanceToPath(x,y) {
    let best=Infinity;
    for(let i=0;i<C.path.length-1;i++){
      const a=C.path[i],b=C.path[i+1],dx=b.x-a.x,dy=b.y-a.y;
      const t=Math.max(0,Math.min(1,((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy)));
      best=Math.min(best,Math.hypot(x-(a.x+t*dx),y-(a.y+t*dy)));
    }
    return best;
  }
  snapshot() {
    return {
      gold:this.gold,lives:this.lives,wave:this.wave,score:this.score,
      waveActive:this.waveActive,spawnQueue:this.spawnQueue,spawnTimer:this.spawnTimer,nextId:this.nextId,
      towers:this.towers.map(t=>({id:t.id,type:t.type,x:t.x,y:t.y,level:t.level,cooldown:t.cooldown})),
      enemies:this.enemies.map(e=>({id:e.id,segment:e.segment,x:e.x,y:e.y,maxHp:e.maxHp,hp:e.hp,speed:e.speed,reward:e.reward,progress:e.progress,slowUntil:e.slowUntil})),
      projectiles:this.projectiles.filter(p=>!p.dead).map(p=>({x:p.x,y:p.y,targetId:p.target?.id, speed:p.speed,damage:p.damage,splash:p.splash,slow:p.slow,color:p.color,radius:p.radius})),
      paused:this.paused
    };
  }
  restore(data) {
    if(!data||!Array.isArray(data.towers))return false;
    this.reset();this.gold=Number(data.gold)||0;this.lives=Number(data.lives)||C.initialLives;
    this.wave=Number(data.wave)||0;this.score=Number(data.score)||0;this.waveActive=Boolean(data.waveActive);
    this.spawnQueue=Math.max(0,Number(data.spawnQueue)||0);this.spawnTimer=Math.max(0,Number(data.spawnTimer)||0);
    for(const saved of data.towers){
      const stats=C.towers[saved.type];if(!stats)continue;
      const tower=new Tower(saved.id,saved.type,saved.x,saved.y,stats);
      tower.level=Math.max(1,Number(saved.level)||1);tower.cooldown=Math.max(0,Number(saved.cooldown)||0);
      this.towers.push(tower);this.nextId=Math.max(this.nextId,Number(tower.id)+1||1);
    }
    const byId=new Map();
    for(const saved of data.enemies??[]){
      const enemy=new Enemy({id:saved.id,wave:this.wave,path:C.path});
      Object.assign(enemy,{segment:saved.segment,x:saved.x,y:saved.y,maxHp:saved.maxHp,hp:saved.hp,speed:saved.speed,reward:saved.reward,progress:saved.progress,slowUntil:saved.slowUntil});
      this.enemies.push(enemy);byId.set(enemy.id,enemy);this.nextId=Math.max(this.nextId,Number(enemy.id)+1||1);
    }
    for(const saved of data.projectiles??[]){
      const target=byId.get(saved.targetId);if(!target)continue;
      const projectile=Object.assign(Object.create(Projectile.prototype),saved,{target,dead:false});
      delete projectile.targetId;this.projectiles.push(projectile);
    }
    this.nextId=Math.max(this.nextId,Number(data.nextId)||1);
    this.paused=false;this.events.emit("state",this.snapshot());return true;
  }
}
