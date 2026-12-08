import sharp from 'sharp';
import {mkdir} from 'node:fs/promises';
// The tracked logo.png is derived from the user-supplied logo. Generate high resolution Android assets.
await mkdir('resources',{recursive:true});
await sharp('public/logo.png').resize(1024,1024).png().toFile('resources/icon.png');
await sharp('public/logo.png').resize(760,760).extend({
 top:132,bottom:132,left:132,right:132,background:{r:0,g:0,b:0,alpha:0}
}).png().toFile('resources/icon-only.png');
await sharp({create:{width:1024,height:1024,channels:4,background:'#201125'}}).png().toFile('resources/icon-background.png');
