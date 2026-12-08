import {test} from 'node:test';import assert from 'node:assert/strict';import {dueSchedules,advance,localDate} from '../src/planning.ts';
test('paused schedules are excluded',()=>{const s={id:'a',modelId:'m',next:0,days:7};assert.deepEqual(dueSchedules([s,{...s,paused:true}],1),[s])});
test('advance skips missed occurrences',()=>{const s={id:'a',modelId:'m',next:new Date(2026,0,1,9).getTime(),days:7};const next=advance(s,new Date(2026,0,20,12).getTime());assert.equal(localDate(next.next),'2026-01-22');assert.equal(new Date(next.next).getHours(),9)});
