'use strict';

/** pet-state 目录/快照冒烟测试（node test/pet-state.test.js） */

const assert = require('assert');
const pet = require('../src/main/pet-state');

// 初始状态
{
  const s = pet.createInitialState();
  assert.strictEqual(s.character, pet.DEFAULT_CHARACTER, 'default character');
  assert.strictEqual(s.shiny, false, 'default not shiny');
  assert.strictEqual(s.ballStyle, 'official', 'default ball style');
}

// 每只小精灵都有成名招式；SD 版沿用原色招式
{
  for (const id of Object.keys(pet.CHARACTERS)) {
    const ch = pet.characterOf({ character: id });
    assert(ch.name, `${id} has a name`);
    assert(Array.isArray(ch.bases) && ch.bases.length > 0, `${id} has bases`);
    assert.strictEqual(ch.skills.length, 1, `${id} has exactly one signature move`);
    assert(ch.skills[0].id && ch.skills[0].name, `${id} move has id/name`);
  }
  const sd = pet.characterOf({ character: 'gengar-sd' });
  assert.strictEqual(sd.name, '耿鬼SD', 'SD naming');
  assert.deepStrictEqual(sd.bases, ['gengar-sd'], 'SD bases');
  assert.strictEqual(sd.skills[0].name, '暗影球', 'SD inherits base move');
}

// 快照字段（养成字段已移除）
{
  const snap = pet.snapshot({ character: 'pikachu', shiny: true, ballStyle: 'gen4' });
  assert.strictEqual(snap.character, 'pikachu');
  assert.strictEqual(snap.characterName, '皮卡丘');
  assert.strictEqual(snap.shiny, true);
  assert.strictEqual(snap.ballStyle, 'gen4');
  assert.deepStrictEqual(snap.bases, ['pikachu']);
  assert(!('stats' in snap) && !('mood' in snap) && !('stage' in snap), 'no nurture fields');
}

// 未知角色回退默认
{
  const snap = pet.snapshot({ character: 'missing' });
  assert.strictEqual(snap.characterName, '耿鬼', 'fallback to default character');
}

// 身高：快照带图鉴身高，SD 版沿用原色
{
  assert.strictEqual(pet.snapshot({ character: 'snorlax' }).height, 2.1);
  assert.strictEqual(pet.snapshot({ character: 'gyarados-sd' }).height, 6.5);
  assert.strictEqual(pet.snapshot({ character: 'whimsicott' }).height, 0.7);
}

// 窗口尺寸：风妖精基准 150，小型 120 兜底，巨型 280 封顶
{
  assert.strictEqual(pet.snapshot({ character: 'whimsicott' }).winSize, 150);
  assert.strictEqual(pet.snapshot({ character: 'pikachu' }).winSize, 120);
  assert.strictEqual(pet.snapshot({ character: 'snorlax' }).winSize, 260);
  assert.strictEqual(pet.snapshot({ character: 'gyarados' }).winSize, 280);
  assert.strictEqual(pet.snapshot({ character: 'charizard' }).winSize, 230);
  assert.strictEqual(pet.snapshot({ character: 'gyarados-sd' }).winSize, 280, 'SD same size');
  assert.strictEqual(pet.snapshot({ character: 'gengar' }).winSize, 150, 'gengar override 150');
  assert.strictEqual(pet.snapshot({ character: 'gengar-sd' }).winSize, 150, 'gengar-sd override 150');
}

// 第二批新宠
{
  for (const id of ['meowth', 'gyarados', 'lapras', 'dratini', 'dragonair', 'dragonite',
    'bagon', 'shelgon', 'salamence', 'hitmonlee', 'hitmonchan']) {
    const ch = pet.characterOf({ character: id });
    assert(ch.skills.length === 1, `${id} has signature move`);
    assert(pet.CHARACTERS[`${id}-sd`], `${id} has SD variant`);
  }
  assert.strictEqual(pet.characterOf({ character: 'dragonite' }).skills[0].name, '神速');
}

// 特殊时装：只进「特殊时装」分组，且有 SD 变体
{
  const ids = [
    'pikachu-rockstar', 'pikachu-popstar', 'pikachu-belle', 'pikachu-phd',
    'pikachu-cosplay', 'pikachu-partner', 'pikachu-gmax',
    'meowth-alola', 'meowth-galar', 'meowth-gmax',
    'greninja-ash', 'mimikyu-busted', 'magearna-original', 'toxtricity',
  ];
  for (const id of ids) {
    const ch = pet.CHARACTERS[id];
    assert(ch, `${id} registered`);
    assert.strictEqual(ch.type, '特殊时装', `${id} type`);
    assert.deepStrictEqual(ch.types, ['特殊时装'], `${id} types`);
    assert(pet.CHARACTERS[`${id}-sd`], `${id} has SD variant`);
    assert.strictEqual(pet.CHARACTERS[`${id}-sd`].type, '特殊时装', `${id}-sd type`);
  }
}

console.log('pet-state tests passed');
