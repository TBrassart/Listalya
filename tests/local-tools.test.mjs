import {test} from 'node:test';
import assert from 'node:assert/strict';
import {backup,importLists,suggestions} from '../src/local-tools.ts';
const lists=[{id:'a',name:'Courses',items:[{id:'b',name:'Pain',qty:'1',category:'Boulangerie',done:true}]}];
test('backup roundtrip preserves content and regenerates IDs',()=>{const r=importLists(backup(lists));assert.notEqual(r[0].id,'a');assert.notEqual(r[0].items[0].id,'b');assert.equal(r[0].items[0].done,true)});
test('reject invalid format',()=>assert.throws(()=>importLists('{"lists":[]}')));
test('reject invalid article',()=>assert.throws(()=>importLists(backup([{...lists[0],items:[{...lists[0].items[0],done:'true'}]}]))));
test('suggestions deduplicate and ignore case',()=>assert.equal(suggestions([...lists,...lists],'PA').length,1));
