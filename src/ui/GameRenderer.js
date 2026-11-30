import { GAME_CONFIG as C } from "../config/game.config.js";
export class GameRenderer {
  constructor(canvas,engine){this.canvas=canvas;this.ctx=canvas.getContext("2d",{alpha:false});this.engine=engine;this.hover=null;this.debug=false;this.pathPoints=C.path;}
  render() {
    const c=this.ctx;c.clearRect(0,0,C.width,C.height);c.fillStyle="#111a23";c.fillRect(0,0,C.width,C.height);
    c.strokeStyle="#1d2a35";c.lineWidth=1;for(let x=0;x<C.width;x+=C.tile){c.beginPath();c.moveTo(x,0);c.lineTo(x,C.height);c.stroke();}for(let y=0;y<C.height;y+=C.tile){c.beginPath();c.moveTo(0,y);c.lineTo(C.width,y);c.stroke();}
    c.lineCap="round";c.lineJoin="round";c.strokeStyle="#65543e";c.lineWidth=48;c.beginPath();this.pathPoints.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.stroke();
    c.strokeStyle="#a18a63";c.lineWidth=3;c.stroke();
    for(const tower of this.engine.towers)this.#tower(tower);
    for(const enemy of this.engine.enemies)this.#enemy(enemy);
    for(const p of this.engine.projectiles){c.fillStyle=p.color;c.beginPath();c.arc(p.x,p.y,p.radius,0,Math.PI*2);c.fill();}
    if(this.hover){c.fillStyle="rgba(111,190,255,.14)";c.fillRect(this.hover.x-30,this.hover.y-30,60,60);c.strokeStyle="#79c8ff";c.strokeRect(this.hover.x-30,this.hover.y-30,60,60);}
    if(this.debug){c.fillStyle="#fff";c.font="12px monospace";c.fillText(`enemies:${this.engine.enemies.length} towers:${this.engine.towers.length} projectiles:${this.engine.projectiles.length}`,12,20);}
  }
  #tower(t){const c=this.ctx;c.fillStyle=t.type==="cannon"?"#d98c54":t.type==="frost"?"#62c8c2":"#5a9ec4";c.beginPath();c.arc(t.x,t.y,17,0,Math.PI*2);c.fill();c.strokeStyle="#d9e7f1";c.lineWidth=2;c.stroke();c.fillStyle="#101820";c.font="bold 12px sans-serif";c.textAlign="center";c.fillText(t.level,t.x,t.y+4);}
  #enemy(e){const c=this.ctx;c.fillStyle="#d75b65";c.beginPath();c.arc(e.x,e.y,12,0,Math.PI*2);c.fill();c.fillStyle="#421f29";c.fillRect(e.x-14,e.y-19,28,4);c.fillStyle="#72df91";c.fillRect(e.x-14,e.y-19,28*Math.max(0,e.hp/e.maxHp),4);}
}
