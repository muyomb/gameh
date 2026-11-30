import { GAME_CONFIG } from "./config/game.config.js";
import { Logger } from "./core/Logger.js";
import { EventBus } from "./core/EventBus.js";
import { StorageService } from "./core/StorageService.js";
import { SessionManager } from "./core/SessionManager.js";
import { GameEngine } from "./game/GameEngine.js";
import { GameRenderer } from "./ui/GameRenderer.js";
import { UIController } from "./ui/UIController.js";

const logger=new Logger();
const events=new EventBus();
const storage=new StorageService(logger);
const session=new SessionManager(storage,logger);
const engine=new GameEngine(events,logger);
const renderer=new GameRenderer(document.getElementById("game"),engine);
const ui=new UIController(engine,renderer,events,session,logger);

let previous=0,saveElapsed=0,frameCount=0,fpsElapsed=0;
function frame(timestamp){
  const raw=previous?Math.min((timestamp-previous)/1000,GAME_CONFIG.maxFrameDelta):0;previous=timestamp;
  if(!engine.paused)engine.update(raw*ui.getSpeed(),timestamp);
  renderer.render();saveElapsed+=raw;fpsElapsed+=raw;frameCount++;
  if(saveElapsed>=GAME_CONFIG.autosaveMs/1000){saveElapsed=0;ui.save();}
  if(fpsElapsed>=1){ui.fps=frameCount/fpsElapsed;frameCount=0;fpsElapsed=0;ui.renderHUD();}
  requestAnimationFrame(frame);
}
async function boot(){
  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
    navigator.serviceWorker.register("./service-worker.js").catch(error => logger.warn("Offline cache registration failed", error));
  }
  try{const saved=await session.restore();if(saved)engine.restore(saved);}
  catch(error){logger.error("Could not restore local session",error);}
  document.getElementById("saveState").textContent="Local-only session";
  logger.info("GameH started in offline mode");
  requestAnimationFrame(frame);
}
window.addEventListener("beforeunload",()=>{session.save(engine.snapshot()).catch(error=>logger.warn("Final save failed",error));});
boot();
