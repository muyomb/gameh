export const GAME_CONFIG = Object.freeze({
  width: 960, height: 540, tile: 60, initialGold: 300, initialLives: 20,
  totalWaves: 10, autosaveMs: 12000, tickRate: 60, maxFrameDelta: 0.05,
  towers: Object.freeze({
    arrow: Object.freeze({ cost: 75, range: 145, damage: 13, cooldown: 0.48, projectileSpeed: 420, color: "#8bd3ff", radius: 5 }),
    cannon: Object.freeze({ cost: 125, range: 165, damage: 34, cooldown: 1.25, projectileSpeed: 300, color: "#ffb86b", radius: 9, splash: 48 }),
    frost: Object.freeze({ cost: 100, range: 135, damage: 5, cooldown: 0.85, projectileSpeed: 360, color: "#9bf4e8", radius: 6, slow: 0.55 })
  }),
  path: Object.freeze([{x:-20,y:150},{x:240,y:150},{x:240,y:390},{x:480,y:390},{x:480,y:210},{x:720,y:210},{x:720,y:450},{x:980,y:450}]),
  buildTiles: Object.freeze([
    [1,1],[2,1],[3,1],[4,1],[5,1],[6,1],[7,1],[8,1],[9,1],[10,1],[11,1],[12,1],[13,1],[14,1],
    [1,2],[2,2],[3,2],[4,2],[5,2],[6,2],[7,2],[8,2],[9,2],[10,2],[11,2],[12,2],[13,2],[14,2],
    [1,3],[2,3],[3,3],[4,3],[5,3],[6,3],[7,3],[8,3],[9,3],[10,3],[11,3],[12,3],[13,3],[14,3],
    [1,4],[2,4],[3,4],[4,4],[5,4],[6,4],[7,4],[8,4],[9,4],[10,4],[11,4],[12,4],[13,4],[14,4],
    [1,5],[2,5],[3,5],[4,5],[5,5],[6,5],[7,5],[8,5],[9,5],[10,5],[11,5],[12,5],[13,5],[14,5],
    [1,6],[2,6],[3,6],[4,6],[5,6],[6,6],[7,6],[8,6],[9,6],[10,6],[11,6],[12,6],[13,6],[14,6],
    [1,7],[2,7],[3,7],[4,7],[5,7],[6,7],[7,7],[8,7],[9,7],[10,7],[11,7],[12,7],[13,7],[14,7]
  ])
});
