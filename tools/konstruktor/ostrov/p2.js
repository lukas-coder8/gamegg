const {look}=require('./obshee.js');const w=+process.argv[2];
if(w==1)look('Билет в один конец',[
'WWWWWWWWWWWWWWWWWWWWW',
'W///////WW////WW////W',
'W/..Y/WWWWW..WWWW.x/W',
'W/.P...WW.....WW.../W',
'W/...//WW..c..WW..d/W',
'W/.....KK.....WW.../W',
'W/....пWW..../WW/../W',
'W/...//WW.@..пWW.../W',
'W//////WW.....WWffU/W',
'WWWWWWWWW/....WW/../W',
'WWWWWWWWW.x../WW/.A/W',
'WWWWWWWWW..T.//WW///W',
'WWWWWWWWW/////WWWWWWW',
'WWWWWWWWWWWWWWWWWWWWW'],{'ящик':'c','сук':'K'},2500000);
if(w==2)look('Подставь плечо',[
'WWWWWWWWWWWWWWWWWWWWW',
'W///////////////////W',
'W//////../A..x../////'.slice(0,20)+'W'],{});
