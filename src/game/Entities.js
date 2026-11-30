const distance = (a,b) => Math.hypot(a.x-b.x,a.y-b.y);
export class Enemy {
  constructor({ id, wave, path }) {
    this.id=id; this.path=path; this.segment=0; this.x=path[0].x; this.y=path[0].y;
    this.maxHp=42+wave*16; this.hp=this.maxHp; this.speed=42+wave*2.5; this.reward=12+wave*2;
    this.progress=0; this.slowUntil=0; this.dead=false;
  }
  update(dt, now) {
    if (this.dead) return false;
    let remaining=this.speed*(now<this.slowUntil?0.55:1)*dt;
    while (remaining>0 && this.segment<this.path.length-1) {
      const target=this.path[this.segment+1], dx=target.x-this.x, dy=target.y-this.y, d=Math.hypot(dx,dy);
      if (d<=remaining) { this.x=target.x; this.y=target.y; remaining-=d; this.segment++; }
      else { this.x+=dx/d*remaining; this.y+=dy/d*remaining; remaining=0; }
    }
    this.progress=this.segment+(this.segment<this.path.length-1?distance(this,this.path[this.segment+1])/10000:0);
    return this.segment>=this.path.length-1;
  }
  takeDamage(amount, slow = 0, now = 0) { this.hp-=amount; if(slow) this.slowUntil=Math.max(this.slowUntil,now+1200); if(this.hp<=0)this.dead=true; return this.dead; }
}
export class Tower {
  constructor(id,type,x,y,stats) { this.id=id;this.type=type;this.x=x;this.y=y;this.level=1;this.cooldown=0;this.stats={...stats}; }
  get range(){return this.stats.range+(this.level-1)*8;}
  get damage(){return this.stats.damage*(1+(this.level-1)*0.55);}
  update(dt,enemies,spawnProjectile) {
    this.cooldown-=dt;if(this.cooldown>0)return;
    let target=null,best=-1;
    for(const enemy of enemies){if(enemy.dead)continue;const d=Math.hypot(enemy.x-this.x,enemy.y-this.y);if(d<=this.range&&enemy.progress>best){best=enemy.progress;target=enemy;}}
    if(target){spawnProjectile(this,target);this.cooldown=this.stats.cooldown;}
  }
}
export class Projectile {
  constructor(tower,target) { this.x=tower.x;this.y=tower.y;this.target=target;this.speed=tower.stats.projectileSpeed;this.damage=tower.damage;this.splash=tower.stats.splash??0;this.slow=tower.stats.slow??0;this.color=tower.stats.color;this.radius=tower.stats.radius;this.dead=false; }
  update(dt,enemies,now) {
    if(this.dead)return;
    if(!this.target||this.target.dead){this.dead=true;return;}
    const dx=this.target.x-this.x,dy=this.target.y-this.y,d=Math.hypot(dx,dy),step=this.speed*dt;
    if(d<=step+this.radius){
      if(this.splash){for(const enemy of enemies)if(!enemy.dead&&Math.hypot(enemy.x-this.target.x,enemy.y-this.target.y)<=this.splash)enemy.takeDamage(this.damage,0,now);}
      else this.target.takeDamage(this.damage,this.slow,now);
      this.dead=true;return;
    }
    this.x+=dx/d*step;this.y+=dy/d*step;
  }
}
