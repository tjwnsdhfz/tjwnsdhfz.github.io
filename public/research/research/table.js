document.getElementById('gj').innerHTML=GJFigure.axon('B',{compact:true});
document.getElementById('results').innerHTML=window.RESULT.plans.map((q,i)=>'<tr'+(i===1?' class="highlight"':'')+'><td>'+q.key+' '+['원안','일조 개선','보행 단축'][i]+'</td><td>'+q.sun.toFixed(2)+'</td><td>'+q.shade.toFixed(2)+'</td><td>'+q.walk.toFixed(2)+'</td></tr>').join('');
