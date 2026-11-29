(function(){try{
var ok=false;
for(var i=0;i<localStorage.length;i++){
var k=localStorage.key(i);
if(/^sb-.+-auth-token$/.test(k)&&localStorage.getItem(k)){ok=true;break}
}
if(!ok)location.replace("cuenta.html");
}catch(e){}})();
