
(function(){
var DATA=JSON.parse(document.getElementById('pkData').textContent),T=DATA.T;
var $=function(id){return document.getElementById(id)};
function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function sn(n){var m=DATA.models.filter(function(x){return x.name===n})[0];return m&&m.name?m.name:n}
function mcolor(n){var m=DATA.models.filter(function(x){return x.name===n})[0];return m?m.color:'#888'}
function mby(n){return DATA.models.filter(function(x){return x.name===n})[0]}
function metricBy(key){return DATA.metrics.filter(function(x){return x.key===key})[0]}
function hasScore(m,metric){if(!m||!metric)return false;if(metric.elo)return !!(m.elo&&m.elo.brief!=null);if(metric.composite)return m.scores&&m.scores[metric.key]!=null;return !!(m.scores&&m.scores[metric.key]!=null)}
function baseScore(m,metric){if(!m||!metric)return null;if(metric.elo)return (m.elo&&m.elo.brief!=null)?m.elo.brief:null;if(metric.composite)return (m.scores&&m.scores[metric.key]!=null)?m.scores[metric.key]:null;return (m.scores&&m.scores[metric.key]!=null)?m.scores[metric.key]:null}
function covOf(m,metric){
  if(!m||!metric)return {cov:0,total:0,full:false};
  if(metric.composite){
    if(metric.key==='comp'){var c=m.compCov||0,total=metric.itemCount||DATA.metrics.filter(function(x){return !x.composite&&x.key!=='comp'}).length;return {cov:c,total:total,full:c===total}}
    var tc=m.topicCov&&m.topicCov[metric.key];
    return tc?{cov:tc.cov,total:tc.total,full:tc.full}:{cov:0,total:metric.itemCount||0,full:false};
  }
  return hasScore(m,metric)?{cov:1,total:1,full:true}:{cov:0,total:1,full:false};
}
function isPartial(n){var metric=metricBy(state.metric);if(!metric||!metric.composite)return false;var c=covOf(mby(n),metric);return c.cov>0&&c.cov<c.total}
function miniPlot(metric){
  var pts=[];
  DATA.models.forEach(function(m){
    if(!hasScore(m,metric))return;
    var base=baseScore(m,metric);
    DATA.tiers.forEach(function(t){if(t.model===m.name)pts.push({t:t,val:base*t.fidelity/100,c:m.color})});
  });
  var W=440,H=252,ml=46,mr=16,mt=24,mb=40,iw=W-ml-mr,ih=H-mt-mb;
  if(!pts.length)return '';
  var xs=pts.map(function(p){return p.t.gb}),ys=pts.map(function(p){return p.val});
  var xlo=Math.min.apply(null,xs),xhi=Math.max.apply(null,xs),ylo=Math.min.apply(null,ys),yhi=Math.max.apply(null,ys);
  var xr=(xhi-xlo)||Math.max(xhi*.25,1),yr=(yhi-ylo)||Math.max(yhi*.12,1);
  var xmin=Math.max(0,xlo-xr*.08),xmax=xhi+xr*.08,ymin=Math.max(0,ylo-yr*.16),ymax=yhi+yr*.16;
  var X=function(v){return ml+((v-xmin)/(xmax-xmin||1))*iw},Y=function(v){return H-mb-((v-ymin)/(ymax-ymin||1))*ih};
  var fx=function(v){return v.toFixed((xmax-xmin)<12?1:0)},fy=function(v){return v.toFixed((ymax-ymin)<12?1:0)};
  var s='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc(metric.name)+'"><g aria-hidden="true">';
  for(var g=0;g<=3;g++){var gy=mt+g*ih/3;s+='<line class="mini-gl" x1="'+ml+'" x2="'+(W-mr)+'" y1="'+gy+'" y2="'+gy+'"/><text class="mini-tk" x="'+(ml-6)+'" y="'+(gy+3.5)+'" text-anchor="end">'+fy(ymax-g*(ymax-ymin)/3)+'</text>'}
  for(var k=0;k<=2;k++){var gx=ml+k*iw/2;s+='<line class="mini-gv" x1="'+gx+'" x2="'+gx+'" y1="'+mt+'" y2="'+(H-mb)+'"/><text class="mini-tk" x="'+gx+'" y="'+(H-mb+15)+'" text-anchor="middle">'+fx(xmin+k*(xmax-xmin)/2)+'</text>'}
  s+='<text class="mini-ax" x="'+ml+'" y="14">'+esc(DATA.en?'Est. score ↑':'估算分 ↑')+'</text>';
  s+='<text class="mini-ax" x="'+(W-mr)+'" y="'+(H-5)+'" text-anchor="end">'+esc(DATA.en?'Size GB →':'体积 GB →')+'</text>';
  var sorted=pts.slice().sort(function(a,b){return a.t.gb-b.t.gb}),hi=-1e9,front=[];
  sorted.forEach(function(p){if(p.val>hi){front.push(p);hi=p.val}});
  if(front.length>1){var fp=front.map(function(p){return X(p.t.gb).toFixed(1)+','+Y(p.val).toFixed(1)}).join(' ');s+='<polyline class="mini-fr" points="'+fp+'"/>'}
  pts.forEach(function(p){s+='<circle class="mini-pt" cx="'+X(p.t.gb).toFixed(1)+'" cy="'+Y(p.val).toFixed(1)+'" r="'+(p.t.primary?3.2:2.5)+'" fill="'+p.c+'" opacity="'+(p.t.primary?1:.82)+'"><title>'+esc(p.t.model+' · '+p.t.q+' · '+p.t.gb+'GB · '+T.colEst+' '+p.val.toFixed(1))+'</title></circle>'});
  s+='</g></svg>';
  return s;
}
function drawMiniGrid(){
  var host=$('pkMiniGrid');if(!host)return;
  DATA.metrics.forEach(function(metric){
    if(metric.composite||metric.key==='comp')return;
    var card=host.querySelector('.pk-minicard[data-key="'+metric.key+'"]');if(!card)return;
    var plot=card.querySelector('[data-mini]');if(plot)plot.innerHTML=miniPlot(metric);
    var foot=card.querySelector('[data-minifoot]');if(!foot)return;
    var best=null;
    DATA.models.forEach(function(m){
      if(!hasScore(m,metric))return;
      var base=baseScore(m,metric);
      DATA.tiers.forEach(function(t){if(t.model!==m.name)return;var v=base*t.fidelity/100;if(!best||v>best.val)best={val:v,model:m.name,q:t.q}});
    });
    if(best)foot.innerHTML=(DATA.en?'Best est. <b>':'最高估算 <b>')+best.val.toFixed(1)+'</b> · '+esc(best.model);
  });
}
var state={model:DATA.fixedModel||'ALL',vramTier:[],quantFamily:[],bits:[],provider:[],protocol:[],primaryOnly:false,metric:DATA.metrics[0].key,lockedId:null,showLabels:false,killOn:true};
var byLayer={vramTier:DATA.vramTier,quantFamily:DATA.quantFamily,bits:DATA.bits,provider:DATA.provider,protocol:DATA.protocol};
var LAYERS=[['vramTier','pkVram'],['quantFamily','pkQuant'],['bits','pkBits'],['provider','pkProvider'],['protocol','pkProtocol']];
function scoped(){return DATA.tiers.filter(function(t){return state.model==='ALL'||t.model===state.model})}
function est(t){
  var m=DATA.models.filter(function(x){return x.name===t.model})[0];if(!m)return null;
  var metric=DATA.metrics.filter(function(x){return x.key===state.metric})[0];
  var base=metric&&metric.elo?((m.elo&&m.elo.brief!=null)?m.elo.brief:null):(m.scores&&m.scores[metric.key]!=null?m.scores[metric.key]:null);
  if(base==null)return null;return {base:base,val:base*t.fidelity/100};
}
function match(t){
  if(state.model!=='ALL'&&t.model!==state.model)return false;
  for(var i=0;i<LAYERS.length;i++){var f=LAYERS[i][0];if(state[f].length&&state[f].indexOf(t[f])<0)return false}
  if(state.primaryOnly&&!t.primary)return false;
  if(!est(t))return false;
  return true;
}
function buildModelBtns(){
  var host=$('pkModels');if(!host)return;host.textContent='';
  var opts=[{name:'ALL',color:'var(--brand)'}].concat(DATA.models);
  opts.forEach(function(m){
    var b=document.createElement('button');b.className='pk-mbtn';
    b.setAttribute('aria-pressed',state.model===m.name?'true':'false');
    b.innerHTML='<span class="pk-dot" style="background:'+esc(m.color)+'"></span>'+esc(m.name==='ALL'?T.all:sn(m.name));
    b.title=m.name==='ALL'?T.all:sn(m.name);
    b.onclick=function(){
      if(m.name==='ALL')state.model='ALL';else state.model=(state.model===m.name?'ALL':m.name);
      state.lockedId=null;clearLayerSel();buildModelBtns();buildLayers();render();
    };
    host.appendChild(b);
  });
}
function clearLayerSel(){LAYERS.forEach(function(p){state[p[0]]=[]})}
function buildLayers(){
  var sc=scoped();
  LAYERS.forEach(function(p){
    var key=p[0],host=$(p[1]),vals=byLayer[key].filter(function(v){return sc.some(function(t){return t[key]===v})});
    host.textContent='';
    if(!vals.length){host.innerHTML='<span class="pk-empty">'+esc(T.noValue)+'</span>';return}
    vals.forEach(function(v){
      var n=sc.filter(function(t){return t[key]===v}).length;
      var b=document.createElement('button');b.className='pk-btn';
      b.setAttribute('aria-pressed',state[key].indexOf(v)>=0?'true':'false');
      b.innerHTML=esc(v)+'<small>'+n+'</small>';
      b.onclick=function(){var i=state[key].indexOf(v);if(i>=0)state[key].splice(i,1);else state[key].push(v);b.setAttribute('aria-pressed',i>=0?'false':'true');render()};
      host.appendChild(b);
    });
  });
}
var PW=980,PH=520,PL=64,PR=24,PT=30,PB=60,chartRows=[];
function drawChart(rows){
  chartRows=rows;
  var curMetric=metricBy(state.metric);
  var host=$('pkPlot');
  if(!rows.length){host.innerHTML='<svg class="pk-plot" viewBox="0 0 '+PW+' '+PH+'" role="img"><text x="'+(PW/2)+'" y="'+(PH/2)+'" text-anchor="middle" class="ax">'+esc(T.noFit)+'</text></svg>';$('pkChartStat').textContent='';updatePick();return}
  var pts=rows.map(function(t){var e=est(t);return {t:t,e:e,c:mcolor(t.model)}});
  var xs=pts.map(function(p){return p.t.gb}),ys=pts.map(function(p){return p.e.val});
  var xlo=Math.min.apply(null,xs),xhi=Math.max.apply(null,xs),ylo=Math.min.apply(null,ys),yhi=Math.max.apply(null,ys);
  var xr=(xhi-xlo)||Math.max(xhi*.2,1),yr=(yhi-ylo)||Math.max(yhi*.15,1);
  var xmin=Math.max(0,xlo-xr*.08),xmax=xhi+xr*.08,ymin=Math.max(0,ylo-yr*.15),ymax=yhi+yr*.15;
  var iw=PW-PL-PR,ih=PH-PT-PB;
  var X=function(v){return PL+((v-xmin)/(xmax-xmin||1))*iw},Y=function(v){return PH-PB-((v-ymin)/(ymax-ymin||1))*ih};
  var fx=function(v){return v.toFixed((xmax-xmin)<20?1:0)},fy=function(v){return v.toFixed((ymax-ymin)<20?1:0)};
  var s='<svg class="pk-plot" viewBox="0 0 '+PW+' '+PH+'" role="img" aria-label="size vs estimated score">';
  for(var g=0;g<=4;g++){var gy=PT+g*ih/4;s+='<line class="gl" x1="'+PL+'" x2="'+(PW-PR)+'" y1="'+gy+'" y2="'+gy+'"/><text class="tk" x="'+(PL-8)+'" y="'+(gy+4)+'" text-anchor="end">'+fy(ymax-g*(ymax-ymin)/4)+'</text>'}
  [0,.25,.5,.75,1].forEach(function(f){var gx=PL+f*iw;s+='<line class="gv" x1="'+gx+'" x2="'+gx+'" y1="'+PT+'" y2="'+(PH-PB)+'"/><text class="tk" x="'+gx+'" y="'+(PH-PB+18)+'" text-anchor="middle">'+fx(xmin+f*(xmax-xmin))+'</text>'});
  s+='<text class="ax" x="'+PL+'" y="'+(PT-12)+'">'+esc(curMetric&&curMetric.topic?T.topicAxis:(state.metric==='comp'&&T.compAxis?T.compAxis:(DATA.en?'Estimated score ↑':'估算分 ↑')))+'</text>';
  s+='<text class="ax" x="'+(PW-PR)+'" y="'+(PH-6)+'" text-anchor="end">'+esc(DATA.en?'Size GB →':'体积 GB →')+'</text>';
  var sorted=pts.slice().sort(function(a,b){return a.t.gb-b.t.gb||b.e.val-a.e.val}),hi=-1e9,front=[];
  sorted.forEach(function(p){if(p.e.val>hi){front.push(p);hi=p.e.val}});
  if(state.killOn&&front.length>1){
    var fp=front.map(function(p){return X(p.t.gb).toFixed(1)+','+Y(p.e.val).toFixed(1)}).join(' ');
    s+='<polyline class="kill-curve" points="'+fp+'"/>';
  }
  var used=[],lock=state.lockedId;
  pts.forEach(function(p){
    var t=p.t,cx=X(t.gb),cy=Y(p.e.val),isF=front.indexOf(p)>=0,sweet=(t.fidelity>=98);
    var rad=t.primary?8:(isF?7:6);
    if(lock===t.id||lock===(t.model+'|'+t.q)){s+='<circle cx="'+cx+'" cy="'+cy+'" r="'+(rad+6)+'" fill="none" stroke="'+p.c+'" stroke-width="2"/>'}
    if(sweet)s+='<circle cx="'+cx+'" cy="'+cy+'" r="'+(rad+3)+'" fill="none" stroke="var(--cat-teal-ink)" stroke-width="1.6" opacity=".75"/>';
    s+='<circle class="pt" data-id="'+esc(t.id||t.model+'|'+t.q)+'" cx="'+cx+'" cy="'+cy+'" r="'+rad+'" fill="'+p.c+'" stroke="var(--plot-bg)" stroke-width="2" opacity="'+(t.primary?1:.88)+'"'+(isPartial(t.model)?' stroke-dasharray="2.5 2"':'')+'><title>'+esc(t.model+' · '+t.q+' · '+t.gb+'GB · '+T.colEst+' '+p.e.val.toFixed(1)+' · fidelity '+t.fidelity+'%')+'</title></circle>';
    if(t.primary)s+='<circle cx="'+cx+'" cy="'+cy+'" r="2.4" fill="var(--plot-bg)"/>';
    if(state.showLabels){
      var txt=sn(t.model)+' '+t.q,tw=txt.length*5.4+6,th=11;
      var cands=[[cx-tw/2,cy-rad-6],[cx-tw/2,cy+rad+th+3],[cx+rad+4,cy-th/2+3],[cx-rad-4-tw,cy-th/2+3]];
      for(var ci=0;ci<cands.length;ci++){var px=cands[ci][0],py=cands[ci][1];
        if(px<PL+2||px+tw>PW-PR-2||py<PT+2||py>PH-PB-2)continue;
        var hit=used.some(function(u){return !(px+tw<u.x||px>u.x+u.w||py<u.y||py+th>u.y+u.h)});
        if(!hit){used.push({x:px,y:py,w:tw,h:th});s+='<text class="lbl" x="'+px+'" y="'+(py+th-2)+'">'+esc(txt)+'</text>';break}
      }
    }
  });
  s+='</svg>';host.innerHTML=s;
  $('pkChartStat').textContent=T.ptsIn+' '+rows.length+' '+T.points+(state.lockedId?' · '+T.locked+' '+state.lockedId:'');
  var partials=[];pts.forEach(function(p){if(isPartial(p.t.model)){var c=covOf(mby(p.t.model),curMetric),lab=sn(p.t.model)+' '+c.cov+'/'+c.total;if(partials.indexOf(lab)<0)partials.push(lab)}});
  var missing=[];if(curMetric&&curMetric.topic)DATA.models.forEach(function(m){if(covOf(m,curMetric).cov===0)missing.push(sn(m.name))});
  var killLeg='';
  if(state.killOn&&front.length>1){
    killLeg='<span class="pk-killleg" style="flex-basis:100%"><i></i>'+esc(DATA.en?('Cut line · frontier connecting the highest estimated score at each size · '+front.length+' frontier tiers'):('斩杀线 · 同等体积下最高估算分前沿 · 连接 '+front.length+' 个前沿档位'))+'</span>';
  }
  $('pkLegend').innerHTML='<span>● '+esc(T.solidMain)+'</span><span>◎ '+esc(T.sweetPt)+'</span>'+killLeg+
    (partials.length?'<span style="flex-basis:100%;color:var(--ink-dim)">'+esc(curMetric&&curMetric.topic?T.partialTipTopic:T.partialTip)+(DATA.en?' (':'（')+esc(partials.join(' · '))+(DATA.en?')':'）')+'</span>':'')+
    (missing.length?'<span style="flex-basis:100%;color:var(--ink-dim)">'+esc(T.topicMissing)+(DATA.en?': ':'：')+esc(missing.join(' · '))+'</span>':'');
  updatePick();
}
function updatePick(){
  var box=$('pkPick');if(!box)return;
  var id=state.lockedId,t=id?chartRows.filter(function(x){return (x.id||x.model+'|'+x.q)===id})[0]:null;
  if(!t){box.hidden=true;box.innerHTML='';return}
  var metric=metricBy(state.metric),e=est(t),rel=e?(e.val/e.base*100):0;
  box.hidden=false;
  var srcLink=/^https?:\/\//.test(t.source||'')?' · <a href="'+esc(t.source)+'" target="_blank" rel="noopener">'+(DATA.en?'Source ↗':'来源 ↗')+'</a>':'';
  var covTxt='';
  if(metric&&metric.composite){var c=covOf(mby(t.model),metric);covTxt=' · '+esc(metric.topic?T.topicCov:T.compCov)+' <b>'+c.cov+'/'+c.total+'</b>';}
  box.innerHTML='<span class="pk-dot" style="background:'+mcolor(t.model)+'"></span><div class="pk-pick-main"><b>'+esc(sn(t.model))+' · '+esc(t.q)+'</b><span>'+esc(T.colGB)+' <b>'+t.gb+'GB</b> · '+esc(T.colFid)+' <b>'+t.fidelity.toFixed(2)+'%</b> · '+esc(T.colEst)+' <b>'+(e?e.val.toFixed(1):'—')+'</b> · '+esc(T.colRel)+' <b>'+rel.toFixed(1)+'%</b>'+covTxt+'</span><span class="pk-pick-meta">'+esc(t.provider)+' · '+esc(t.protocol)+srcLink+'</span></div><button class="pk-pick-x" id="pkPickClose" type="button" aria-label="关闭">×</button>';
  var close=$('pkPickClose');if(close)close.onclick=function(){state.lockedId=null;render()};
}
function showTip(t,ev){
  var e=est(t),metric=metricBy(state.metric),tip=$('pkTip'),covHtml='';
  if(metric&&metric.composite){var c=covOf(mby(t.model),metric);covHtml='<div class="tr">'+esc(metric.topic?T.topicCov:T.compCov)+' <b>'+c.cov+'/'+c.total+'</b></div>';}
  tip.innerHTML='<div class="tt" style="color:'+mcolor(t.model)+'">'+esc(sn(t.model)+' · '+t.q)+'</div>'+
    '<div class="tr">'+esc(T.colGB)+' <b>'+t.gb+'GB</b> · '+esc(T.colFid)+' <b>'+t.fidelity.toFixed(2)+'%</b></div>'+
    '<div class="tr">'+esc(T.colEst)+' <b>'+(e?e.val.toFixed(1):'—')+'</b> · '+esc(T.colRel)+' <b>'+(e?(e.val/e.base*100).toFixed(1):'—')+'%</b></div>'+
    covHtml+
    '<div class="tr">'+esc(T.colBy)+'：'+esc(t.provider)+'</div>'+
    '<div class="tr">'+esc(t.protocol)+'</div>'+
    (t.primary?'<div class="tr"><b>'+esc(T.primary)+'</b></div>':'');
  tip.style.display='block';
  var w=tip.offsetWidth||260,x=ev.clientX+16,y=ev.clientY+14;
  if(x+w>window.innerWidth-8)x=ev.clientX-w-16;
  if(y+tip.offsetHeight>window.innerHeight-8)y=ev.clientY-tip.offsetHeight-14;
  tip.style.left=x+'px';tip.style.top=y+'px';
}
$('pkPlot').addEventListener('mousemove',function(ev){var c=ev.target.closest('.pt');if(!c){$('pkTip').style.display='none';return}var t=chartRows.filter(function(x){return (x.id||x.model+'|'+x.q)===c.dataset.id})[0];if(t)showTip(t,ev)});
$('pkPlot').addEventListener('mouseleave',function(){$('pkTip').style.display='none'});
$('pkPlot').addEventListener('click',function(ev){
  var c=ev.target.closest('.pt');
  if(!c){if(state.lockedId){state.lockedId=null;render()}return}
  var next=state.lockedId===c.dataset.id?null:c.dataset.id;
  state.lockedId=next;render();
  if(next){var row=document.querySelector('#pkRows tr[data-id="'+CSS.escape(next)+'"]');if(row)row.scrollIntoView({block:'center',behavior:'smooth'})}
});
function render(){
  var metric=metricBy(state.metric)||DATA.metrics[0],titleEl=$('pkChartTitle'),descEl=$('pkChartDesc');
  if(titleEl){
    if(metric.key==='comp')titleEl.textContent=metric.name.replace(/^★\s*/,'');
    else if(metric.topic)titleEl.textContent=metric.name+(DATA.en?' · '+metric.itemCount+'-benchmark mini-composite':' · '+metric.itemCount+' 项专题小综合');
    else titleEl.textContent=metric.name+(DATA.en?' · size × estimated score':' · 体积 × 估算分');
  }
  if(descEl){
    if(metric.topic){
      var names=metric.items.map(function(k){var b=metricBy(k);return b?b.name:k}).join(' · ');
      descEl.textContent=DATA.en?'Includes '+names+' · equal-weight mean, each normalised to 100':'含 '+names+' · 各项最高官方分=100 归一化等权平均';
    }else{
      descEl.textContent=DATA.en?'X = size GB · Y = estimated score · click a dot to lock details':'横轴 体积 GB · 纵轴 估算分 · 点圆点锁定明细';
    }
  }
  var rows=DATA.tiers.filter(match).sort(function(a,b){return (est(b).val-est(a).val)});
  $('pkStat').textContent=T.showing+' '+rows.length+' '+T.of+' '+scoped().length+' '+T.tiersTotal;
  drawChart(rows);
  if(!rows.length){$('pkRows').innerHTML='<tr><td colspan="8" style="text-align:center;padding:2em;color:var(--ink-dim)">'+esc(T.noFit)+'</td></tr>';return}
  var TL=DATA.en?['Tier','Model','Org / panel','Size GB','Fidelity','Est. score','vs official','Source']:['量化档','模型','机构 / 面板','体积 GB','保真度','估算分','占官方','来源'];
  $('pkRows').innerHTML=rows.map(function(t,i){
    var e=est(t),id=t.id||t.model+'|'+t.q,rel=(e.val/e.base*100);
    var pm=t.primary?'<span class="pk-tag">'+esc(T.primary)+'</span>':'';
    var src=/^https?:\/\//.test(t.source||'')?'<a href="'+esc(t.source)+'" target="_blank" rel="noopener">'+(DATA.en?'Source ↗':'来源 ↗')+'</a>':esc(t.source||t.panel);
    return '<tr data-id="'+esc(id)+'"'+(state.lockedId===id?' style="background:color-mix(in srgb,var(--brand) 14%,transparent)"':'')+'>'+
      '<td data-label="'+TL[0]+'">'+pm+esc(t.q)+'</td><td data-label="'+TL[1]+'">'+esc(sn(t.model))+(isPartial(t.model)?'†':'')+'</td><td data-label="'+TL[2]+'">'+esc(t.provider)+'<div style="font-size:.85em;color:var(--ink-dim)">'+esc(t.protocol)+'</div></td>'+
      '<td data-label="'+TL[3]+'" class="num">'+t.gb+'</td><td data-label="'+TL[4]+'" class="num">'+t.fidelity.toFixed(2)+'%</td><td data-label="'+TL[5]+'" class="num"><b>'+e.val.toFixed(1)+'</b></td><td data-label="'+TL[6]+'" class="num">'+rel.toFixed(1)+'%</td><td data-label="'+TL[7]+'">'+src+'</td></tr>';
  }).join('');
}
/* init controls */
var mbtns=document.querySelectorAll('#pkMetric .pk-metric');
function syncMetric(){for(var i=0;i<mbtns.length;i++){mbtns[i].setAttribute('aria-pressed',mbtns[i].getAttribute('data-key')===state.metric?'true':'false')}}
for(var mi=0;mi<mbtns.length;mi++){(function(b){b.onclick=function(){state.metric=b.getAttribute('data-key');state.lockedId=null;syncMetric();render()}})(mbtns[mi])}
syncMetric();
$('pkClear').onclick=function(){clearLayerSel();state.model=DATA.fixedModel||'ALL';state.primaryOnly=false;state.lockedId=null;
  $('pkPrimary').setAttribute('aria-pressed','false');buildModelBtns();buildLayers();render()};
$('pkPrimary').onclick=function(){state.primaryOnly=!state.primaryOnly;this.setAttribute('aria-pressed',state.primaryOnly?'true':'false');render()};
$('pkReset').onclick=function(){state.lockedId=null;render()};
$('pkLabels').onchange=function(ev){state.showLabels=ev.target.checked;drawChart(chartRows)};
var kOn=$('pkKillOn');
if(kOn)kOn.onchange=function(){state.killOn=kOn.checked;drawChart(chartRows)};
buildModelBtns();buildLayers();drawMiniGrid();render();
})();
