const F=require('./fin3.js');const fs=require('fs');
const C=[
{f:'o_n9_3',id:'tur-37',name:'Ночной обход',seed:3,nc:4,ng:3,lan:1,hint:'Прожектор всегда крутится в одну сторону. Можно ли подождать, пока он отвернётся?',set:[[2,5,'Б'],[13,3,'Б'],[16,10,'Б']]},
{f:'o_n10_1',id:'tur-38',name:'Тихий час',seed:3,nc:4,ng:3,lan:2,hint:'Куда светит зеркало, пока едет по лучу? И кто там спит?',set:[]},
{f:'o_n11_1',id:'tur-39',name:'Смена щита',seed:6,nc:4,ng:3,lan:1,hint:'Ящик нужен в двух местах сразу. Кто ещё не пропускает свет?',set:[[8,8,'Б'],[17,8,'Б']]},
{f:'o_n12_1',id:'tur-40',name:'Лишний глоток',seed:4,safe:1,nc:4,ng:4,lan:2,hint:'Зелье светит, пока не кончится. Всегда ли это хорошо?',set:[[17,8,'Б'],[5,3,'Б']]}];
module.exports=C;
if(require.main===module)for(const c of C){const b=F.best(c.f);console.log(c.name);console.log(b.map.map((r,y)=>String(y).padStart(2)+' '+r).join('\n'))}
