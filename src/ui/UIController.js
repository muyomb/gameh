import { GAME_CONFIG as C } from "../config/game.config.js";
export class UIController {
  constructor(engine,renderer,events,session,logger) {
    this.engine=engine;this.renderer=renderer;this.events=events;this.session=session;this.logger=logger;
    this.canvas=renderer.canvas;this.selectedId=null;this.speed=1;
    this.el=id=>document.getElementById(id);
    this.#bind();this.#subscribe();this.renderHUD();
  }
  #bind(){
    document.querySelectorAll("[data-tower]").forEach(btn=>btn.addEventListener("click",()=>{this.engine.selectedTowerType=btn.dataset.tower;document.querySelectorAll("[data-tower]").forEach(x=>x.classList.toggle("selected",x===btn));}));
    this.canvas.addEventListener("pointermove",e=>{const r=this.canvas.getBoundingClientRect();this.renderer.hover={x:(e.clientX-r.left)*C.width/r.width,y:(e.clientY-r.top)*C.height/r.height};});
    this.canvas.addEventListener("pointerleave",()=>this.renderer.hover=null);
    this.canvas.addEventListener("pointerdown",e=>{const r=this.canvas.getBoundingClientRect(),x=(e.clientX-r.left)*C.width/r.width,y=(e.clientY-r.top)*C.height/r.height;const tower=this.engine.towers.find(t=>Math.hypot(t.x-x,t.y-y)<22);if(tower){this.selectedId=tower.id;this.renderSelection();return;}const gx=Math.floor(x/C.tile),gy=Math.floor(y/C.tile);if(!C.buildTiles.some(([a,b])=>a===gx&&b===gy))return;const ok=this.engine.placeTower(this.engine.selectedTowerType,gx*C.tile+C.tile/2,gy*C.tile+C.tile/2);if(!ok)this.log("Cannot build there (occupied or insufficient gold).");});
    this.el("waveBtn").onclick=()=>this.engine.startWave();
    this.el("pauseBtn").onclick=()=>{this.engine.paused=!this.engine.paused;this.el("pauseBtn").textContent=this.engine.paused?"Resume":"Pause";this.el("overlay").classList.toggle("hidden",!this.engine.paused);};
    this.el("speedBtn").onclick=()=>{this.speed=this.speed===1?2:this.speed===2?3:1;this.el("speedBtn").textContent=`Speed: ${this.speed}×`;};
    this.el("saveBtn").onclick=()=>this.save();
    this.el("newBtn").onclick=async()=>{if(confirm("Start a new game? This replaces the local save.")){this.engine.reset();await this.session.clear();this.selectedId=null;this.renderSelection();this.log("New game started.");}};
    this.el("upgradeBtn").onclick=()=>{if(this.engine.upgradeTower(this.selectedId))this.renderSelection();};
    this.el("debugToggle").onchange=e=>this.renderer.debug=e.target.checked;
  }
  #subscribe(){
    this.events.on("state",()=>{this.renderHUD();this.renderSelection();});
    this.events.on("log",message=>this.log(message));
    this.events.on("gameover",data=>{this.el("overlayTitle").textContent="Game over";this.el("overlayText").textContent=`Score: ${data.score} · Wave: ${data.wave}`;this.el("overlay").classList.remove("hidden");this.engine.paused=true;});
    this.events.on("victory",data=>{this.el("overlayTitle").textContent="Victory";this.el("overlayText").textContent=`All waves cleared · Score: ${data.score}`;this.el("overlay").classList.remove("hidden");this.engine.paused=true;});
  }
  renderHUD(){for(const [id,value] of Object.entries({gold:this.engine.gold,lives:this.engine.lives,wave:`${this.engine.wave} / ${C.totalWaves}`,enemyCount:this.engine.enemies.length,score:this.engine.score}))this.el(id).textContent=value;this.el("waveBtn").disabled=this.engine.waveActive||this.engine.wave>=C.totalWaves||this.engine.lives<=0;this.el("debugInfo").textContent=this.renderer.debug?JSON.stringify({fps:Math.round(this.fps||0),entities:this.engine.enemies.length+this.engine.towers.length+this.engine.projectiles.length},null,2):"";}
  renderSelection(){const t=this.engine.towers.find(x=>x.id===this.selectedId);this.el("selection").textContent=t?`${t.type} · Level ${t.level} · Damage ${Math.round(t.damage)} · Range ${Math.round(t.range)}`:"No tower selected";this.el("upgradeBtn").disabled=!t||this.engine.gold<100;}
  log(message){const li=document.createElement("li");li.textContent=message;this.el("log").prepend(li);while(this.el("log").children.length>8)this.el("log").lastChild.remove();}
  async save(){try{await this.session.save(this.engine.snapshot());this.el("saveState").textContent=`Saved ${new Date().toLocaleTimeString()}`;}catch(e){this.logger.error("Save failed",e);this.log("Save failed — storage may be full.");}}
  getSpeed(){return this.speed;}
}
