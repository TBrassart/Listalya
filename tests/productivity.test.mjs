import {test} from 'node:test';
import assert from 'node:assert/strict';
import {move,rank,inviteCode} from '../src/productivity.ts';
test('move preserves input and handles bounds',()=>{const a=[{id:'a'},{id:'b'}];assert.deepEqual(move(a,'b',-1),[a[1],a[0]]);assert.equal(a[0].id,'a');assert.deepEqual(move(a,'a',-1),a)});
test('rank prefers current list and ignores accents',()=>{assert.deepEqual(rank([{name:'Cafe',qty:'1'}],'CAFÉ',[{name:'Café',qty:'2'}]),[{name:'Café',qty:'2'}])});
test('invite parser accepts only valid codes and scheme',()=>{const c='12345678-1234-1234-1234-123456789abc';assert.equal(inviteCode(c),c);assert.equal(inviteCode('listalya://invite?code='+c),c);assert.equal(inviteCode('https://evil.example/?code='+c),'')});
