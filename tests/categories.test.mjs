import {test} from 'node:test';import assert from 'node:assert/strict';import {profile,suggestCategory,groupItems} from '../src/categories.ts';
test('shopping categories',()=>{assert.equal(profile('Courses semaine'),'courses');assert.equal(suggestCategory('Œufs','courses'),'Produits laitiers et œufs');assert.equal(suggestCategory('Tomates','courses'),'Fruits et légumes');assert.equal(suggestCategory('Tomates','voyage'),'')});
test('group ordering',()=>{assert.deepEqual(groupItems([{category:''},{category:'B'},{category:'A'}],['B','A']).map(g=>g.category),['B','A',''])});
