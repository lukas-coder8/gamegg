const {look}=require('./obshee.js');
const map=[
'WWWWWWWWWWWWWWWWWWWWW',
'W///////////////////W',
'W/....//./.././//////'.slice(0,13)+'./ф.///W',
'W/....//./.c/.c..///W',
'W/@...//...P/....///W',
'W/....//.ф../..Q.///W',
'W/.../////////////WWW',
'W//U//////////////WWW',
'W//V////WW////////WWW',
'W/../.A/WW/......//WW',
'W/x..W//WW........//W',
'W/...Ц.пWW.d......./W',
'W/......WW......../WW',
'W/.T.../WW//....//WWW',
'WW/////WWWWW/////WWWW',
'WWWWWWWWWWWWWWWWWWWWW'];
module.exports=map;
if(require.main===module){look('Хор',map,{'ящиков':'c','попугаев':'ф','цветка':'Ц','пальмы':'п'},9000000);}
