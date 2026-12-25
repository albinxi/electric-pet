'use strict';

/** 素材存在性：每只非 SD 角色官方+SD 共 8 张 GIF；叫声走别名。 */

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const pet = require('../src/main/pet-state');

const spritesRoot = path.join(__dirname, '..', 'assets', 'sprites');
const criesRoot = path.join(__dirname, '..', 'assets', 'cries');
const SUFFIXES = ['anim', 'shiny', 'back', 'back-shiny'];

const missing = [];

for (const id of Object.keys(pet.CHARACTERS)) {
  if (id.endsWith('-sd')) continue;
  for (const base of [id, `${id}-sd`]) {
    for (const suffix of SUFFIXES) {
      const file = path.join(spritesRoot, base, `${base}-${suffix}.gif`);
      if (!fs.existsSync(file)) missing.push(path.relative(path.join(__dirname, '..'), file));
    }
  }
  const cry = pet.cryFileOf(id);
  if (cry) {
    const file = path.join(criesRoot, `${cry}.mp3`);
    if (!fs.existsSync(file)) missing.push(`assets/cries/${cry}.mp3 (${id})`);
  }
}

assert.strictEqual(missing.length, 0, `missing assets:\n${missing.join('\n')}`);

// 特殊时装只进「特殊时装」分组
{
  for (const [id, ch] of Object.entries(pet.CHARACTERS)) {
    if (ch.type !== '特殊时装') continue;
    const types = ch.types || [ch.type];
    assert.deepStrictEqual(types, ['特殊时装'], `${id} stays in 特殊时装`);
  }
}

console.log('asset tests passed');
