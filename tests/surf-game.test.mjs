import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gameTextureSource, gameTextureCrop, modelAtScore, SurfRun} from '../surf-game.mjs';

const catalog = JSON.parse(readFileSync(new URL('../catalog-data.json', import.meta.url)));
test('all game outfits use catalog artwork rather than portrait or pool photos', () => {
  for (const product of catalog.products) {
    const card = {dataset: {views: JSON.stringify(product.views)}, querySelector: () => ({getAttribute: () => product.image})};
    assert.equal(gameTextureSource(card), product.original, product.code);
  }
});
test('high resolution Monster artwork crops the same fabric region as standard artwork', () => {
  assert.deepEqual(gameTextureCrop({naturalWidth:568,naturalHeight:476}), [70,100,430,330]);
  const crop = gameTextureCrop({naturalWidth:1371,naturalHeight:1148});
  assert.ok(Math.abs(crop[0]/1371-70/568) < 1e-12);
  assert.ok(Math.abs(crop[1]/1148-100/476) < 1e-12);
  assert.ok(crop[0]+crop[2] < 1371);
  assert.ok(crop[1]+crop[3] < 1148);
});
test('outfits keep cycling and speed keeps rising beyond the first round', () => {
  assert.equal(modelAtScore(0,16),0);
  assert.equal(modelAtScore(100,16),1);
  assert.equal(modelAtScore(1600,16),0);
  assert.equal(modelAtScore(1700,16),1);
  const run = new SurfRun(); run.score = 1600; const speed = run.speed;
  run.score = 3200; assert.ok(run.speed > speed);
});
