import test from "node:test";
import assert from "node:assert/strict";
import { GameEngine } from "../src/game/GameEngine.js";

const makeEngine=()=>new GameEngine({emit(){}},{info(){},warn(){},error(){}});

test("rejects tower placement on the enemy route",()=>{
  const game=makeEngine();
  assert.equal(game.placeTower("arrow",240,150),false);
  assert.equal(game.gold,300);
});

test("builds towers on clear ground and persists upgrades",()=>{
  const game=makeEngine();
  assert.equal(game.placeTower("arrow",90,90),true);
  const id=game.towers[0].id;
  assert.equal(game.upgradeTower(id),true);
  const saved=game.snapshot();
  const restored=makeEngine();
  assert.equal(restored.restore(saved),true);
  assert.equal(restored.towers.length,1);
  assert.equal(restored.towers[0].level,2);
  assert.equal(restored.gold,125);
});

test("restores an active wave and its spawn queue",()=>{
  const game=makeEngine();
  assert.equal(game.startWave(),true);
  game.update(0.05,50);
  const saved=game.snapshot();
  const restored=makeEngine();
  restored.restore(saved);
  assert.equal(restored.waveActive,true);
  assert.equal(restored.wave,1);
  assert.equal(restored.spawnQueue,saved.spawnQueue);
  assert.equal(restored.enemies.length,saved.enemies.length);
});
