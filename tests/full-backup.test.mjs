import {test} from 'node:test';import assert from 'node:assert/strict';import {exportWorkspace,importWorkspace} from '../src/full-backup.ts';
test('round trip workspace',()=>{const d={dark:false,lists:[],models:[],history:{},products:{},stores:[{name:'Magasin',order:['Fruits']}],completed:[]};assert.deepEqual(importWorkspace(exportWorkspace(d)),d)});
test('reject invalid nested list',()=>assert.throws(()=>exportWorkspace({dark:false,lists:[{id:'a',name:'A',items:[{done:'yes'}]}]})));
test('reject orphan schedule',()=>assert.throws(()=>exportWorkspace({dark:false,lists:[],schedules:[{id:'a',modelId:'missing',next:0,days:7}]})));
