import test from 'node:test';
import assert from 'node:assert/strict';
import {validSpaceUrl} from '../probador/url.mjs';
test('try-on embed accepts only public HTTPS Hugging Face Space origins',()=>{
assert.equal(validSpaceUrl('https://rompiente-probador.hf.space/'),'https://rompiente-probador.hf.space');
for(const url of ['javascript:alert(1)','http://rompiente.hf.space','https://hf.space.evil.com','https://secret@rompiente.hf.space','https://rompiente.hf.space:8443','not a URL'])assert.equal(validSpaceUrl(url),null);
});
