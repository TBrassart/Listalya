import {test} from 'node:test';
import assert from 'node:assert/strict';
import {validateServer} from '../src/server-config.ts';
test('HTTPS endpoint normalized',()=>assert.deepEqual(validateServer('https://listalya.example.org/','sb_publishable_test'),{url:'https://listalya.example.org',key:'sb_publishable_test'}));
test('reject HTTP',()=>assert.throws(()=>validateServer('http://192.168.1.2:8000','sb_publishable_test')));
test('reject secret key',()=>assert.throws(()=>validateServer('https://example.org','sb_secret_test')));
test('reject service role JWT',()=>assert.throws(()=>validateServer('https://example.org','x.'+btoa(JSON.stringify({role:'service_role'}))+'.x')));
test('accept legacy anon JWT',()=>assert.equal(validateServer('https://example.org','x.'+btoa(JSON.stringify({role:'anon'}))+'.x').url,'https://example.org'));
test('reject credentials and paths',()=>{for(const u of ['https://user@example.org','https://example.org/rest/v1','https://example.org/?x=1'])assert.throws(()=>validateServer(u,'sb_publishable_test'))});
