(function(){
var lb=document.getElementById('lb'),lbi=document.getElementById('lbi'),lbt=document.getElementById('lbt'),lbs=document.getElementById('lbs');
if(!lb)return;
function close(){lb.classList.remove('on')}
document.addEventListener('click',function(e){var t=e.target;
 if(t.matches&&t.matches('.case .strip')){e.preventDefault();lbi.src=t.src;lbi.alt=t.alt;lbt.textContent=t.getAttribute('data-t')||'';lb.classList.add('on');lbs.scrollLeft=0}
 else if(t.id==='lbc'||t===lb)close()});
document.addEventListener('keydown',function(e){if(e.key==='Escape')close()});
})();
