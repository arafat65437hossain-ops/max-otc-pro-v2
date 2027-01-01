const PAGE = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1">
<meta name="theme-color" content="#050a10">
<title>MAX OTC PRO V2</title>
<style>
:root{--bg:#050a10;--panel:#0b1420;--panel2:#101d2b;--line:#203348;--gold:#f4c542;--green:#00e676;--red:#ff5268;--muted:#8ca2b8;--text:#edf5ff}
*{box-sizing:border-box}body{margin:0;background:radial-gradient(ellipse at 50% -20%,#17304a 0,#050a10 55%);color:var(--text);font:14px Arial,sans-serif}
header{padding:14px 16px;border-bottom:1px solid #28533f;background:#050a0ef2;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
.brand{font-size:clamp(21px,4vw,32px);font-weight:900;letter-spacing:1px;color:var(--gold);text-shadow:0 0 18px #d99b2870}.sub{font-size:11px;color:#f8db75;letter-spacing:2px;font-weight:bold}
.mode{border:1px solid var(--green);color:var(--green);border-radius:30px;padding:9px 14px;font-weight:bold;background:#062217}
main{max-width:1500px;margin:auto;padding:12px}
.toolbar{display:grid;grid-template-columns:1.3fr .8fr auto 1fr;gap:10px;align-items:stretch}
.card{background:linear-gradient(145deg,#101d2b,#09121d);border:1px solid var(--line);border-radius:13px;padding:12px;box-shadow:0 8px 22px #0005}
label,.muted{color:var(--muted);font-size:12px}select,button{font:inherit;color:var(--text);background:#142538;border:1px solid #35516b;border-radius:9px;padding:11px;width:100%;margin-top:6px}
button{background:linear-gradient(110deg,#e6ae22,#ffd95a);color:#15100a;border:0;font-weight:900;cursor:pointer}
.pricebox strong{display:block;font-size:24px;margin-top:8px}.strength{font-size:25px;color:var(--green);font-weight:900}
.pairs{display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:6px;margin:10px 0}
.pair{background:#0d1926;border:1px solid #30465b;color:#dbe8f5;border-radius:8px;padding:9px 3px;font-size:12px;cursor:pointer;text-align:center}
.pair.active{border-color:var(--green);box-shadow:0 0 12px #00e67655;color:#fff;background:#06301f}
.layout{display:grid;grid-template-columns:minmax(0,1fr) 250px;gap:10px}
.charthead{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px}
.chartwrap{position:relative}.chart{display:block;width:100%;height:350px;background:#050c13;border:1px solid #23384a;border-radius:9px}
.signalbadge{position:absolute;top:12px;left:12px;padding:10px 15px;border:1px solid var(--green);border-radius:12px;background:#031c12e8;color:var(--green);font-size:23px;font-weight:900}
.indicators{max-height:580px;overflow:auto}.indicators h3{margin:2px 0 12px;color:var(--gold)}
.ind{display:flex;align-items:center;justify-content:space-between;padding:7px 0;border-bottom:1px solid #1b2b3b;font-size:12px;gap:8px}
.ind input{accent-color:var(--green);width:18px;height:18px}
.lower{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px}.mini{height:110px;width:100%;display:block;background:#050c13;border:1px solid #23384a;border-radius:8px;margin-top:8px}
.signal{border:1px solid var(--gold);box-shadow:0 0 16px #f4c54222}.signal .call{font-size:34px;font-weight:900;margin:10px 0}.buy{color:var(--green)}.sell{color:var(--red)}.wait{color:var(--gold)}
.stats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:12px}.stat{background:#0b1723;border-radius:8px;padding:10px}.stat b{display:block;margin-top:5px}
footer{text-align:center;color:#71879b;font-size:11px;padding:18px 8px}
@media(max-width:850px){.toolbar{grid-template-columns:1fr 1fr}.pairs{grid-template-columns:repeat(4,1fr)}.layout{grid-template-columns:1fr}.indicators{max-height:300px}.chart{height:300px}}
@media(max-width:480px){main{padding:8px}.toolbar{grid-template-columns:1fr 1fr}.toolbar .wide{grid-column:span 2}.pairs{grid-template-columns:repeat(3,1fr)}.lower{grid-template-columns:1fr}.chart{height:260px}.brand{font-size:21px}}
</style>
</head>
<body>
<header><div><div class="brand">♛ MAX OTC PRO V2</div><div class="sub">POWERED BY TRADINGWITHMKT</div></div><div class="mode">● DEMO MODE</div></header>
<main>
<section class="toolbar">
<div class="card"><label>OTC PAIR</label><select id="pairSelect"></select></div>
<div class="card"><label>TIMEFRAME</label><select id="tf"><option>5 Seconds</option><option>15 Seconds</option><option>30 Seconds</option><option selected>1 Minute</option><option>5 Minutes</option></select></div>
<div class="card wide"><label>CHART CONTROL</label><button id="generate">⚡ GENERATE DEMO CHART</button></div>
<div class="card pricebox"><label>DEMO PRICE</label><strong id="price">—</strong><span class="muted">Signal score is indicator agreement, not win probability.</span></div>
</section>
<div class="pairs" id="pairs"></div>
<section class="layout">
<div>
<div class="card">
<div class="charthead"><b>DEMO CANDLESTICK CHART</b><span class="muted" id="chartMeta">EUR/USD OTC · 1 Minute</span></div>
<div class="chartwrap"><canvas id="chart" class="chart"></canvas><div class="signalbadge" id="badge">WAIT</div></div>
<div class="lower">
<div class="card"><b>RSI (14)</b><canvas id="rsiChart" class="mini"></canvas><div id="rsiValue" class="muted">RSI: —</div></div>
<div class="card"><b>MACD (12, 26, 9)</b><canvas id="macdChart" class="mini"></canvas><div id="macdValue" class="muted">MACD: —</div></div>
</div>
</div>
</div>
<aside class="card indicators"><h3>⚙ INDICATORS (20)</h3><div id="indicatorList"></div></aside>
</section>
<section class="card signal" style="margin-top:10px">
<div class="muted">DEMO TECHNICAL SIGNAL</div><div class="call wait" id="signal">WAIT</div>
<div id="reason" class="muted">Generate demo chart to calculate indicators.</div>
<div class="stats"><div class="stat"><span class="muted">EMA 9</span><b id="ema9">—</b></div><div class="stat"><span class="muted">EMA 21</span><b id="ema21">—</b></div><div class="stat"><span class="muted">RSI 14</span><b id="rsiStat">—</b></div></div>
</section>
<footer>DEMO ONLY — NOT LIVE QUOTEX DATA. No guaranteed signals. This tool does not connect to or place trades on Quotex.</footer>
</main>
<script>
const pairNames=['EUR/USD OTC','GBP/USD OTC','USD/JPY OTC','AUD/USD OTC','USD/CAD OTC','EUR/JPY OTC','AUD/JPY OTC','EUR/GBP OTC','NZD/USD OTC','CAD/JPY OTC','CHF/JPY OTC','AUD/NZD OTC','EUR/AUD OTC','GBP/AUD OTC','USD/CHF OTC','EUR/CHF OTC','GBP/CHF OTC','AUD/CAD OTC','NZD/CAD OTC','GBP/JPY OTC'];
const indicators=['EMA 9','EMA 21','EMA 50','EMA 100','EMA 200','SMA 20','SMA 50','SMA 200','Supertrend','Ichimoku Cloud','Parabolic SAR','VWAP','RSI 14','MACD','Stochastic','CCI','Williams %R','Momentum','Bollinger Bands','ATR'];
const enabled=new Set(['EMA 9','EMA 21','Bollinger Bands']);
let candles=[],lastAnalysis=null,selectedPair=pairNames[0];
const $=id=>document.getElementById(id);
function init(){
 $('pairSelect').innerHTML=pairNames.map(p=>'<option>'+p+'</option>').join('');
 $('pairs').innerHTML=pairNames.map((p,i)=>'<button class="pair '+(i===0?'active':'')+'" data-pair="'+p+'">'+p.replace(' OTC','<br>OTC')+'</button>').join('');
 $('pairs').querySelectorAll('button').forEach(b=>b.onclick=()=>selectPair(b.dataset.pair));
 $('pairSelect').onchange=e=>selectPair(e.target.value);
 $('tf').onchange=updateMeta;
 $('indicatorList').innerHTML=indicators.map((n,i)=>'<label class="ind"><span>'+n+'</span><input type="checkbox" data-ind="'+n+'" '+(enabled.has(n)?'checked':'')+'></label>').join('');
 $('indicatorList').querySelectorAll('input').forEach(c=>c.onchange=()=>{c.checked?enabled.add(c.dataset.ind):enabled.delete(c.dataset.ind);drawAll()});
 $('generate').onclick=makeChart;
 window.addEventListener('resize',drawAll);
 makeChart();
}
function selectPair(p){selectedPair=p;$('pairSelect').value=p;$('pairs').querySelectorAll('button').forEach(b=>b.classList.toggle('active',b.dataset.pair===p));makeChart()}
function updateMeta(){$('chartMeta').textContent=selectedPair+' · '+$('tf').value}
function basePrice(){if(selectedPair.includes('JPY'))return 150+(Math.random()-.5);if(selectedPair.includes('GBP'))return 1.27;if(selectedPair.includes('AUD'))return .65;if(selectedPair.includes('CAD'))return 1.35;if(selectedPair.includes('NZD'))return .61;return 1.08}
function makeChart(){
 let base=basePrice(),p=base; candles=[];
 for(let i=0;i<90;i++){let o=p,delta=(Math.random()-.49)*base*.00065,c=o+delta,h=Math.max(o,c)+Math.random()*base*.00018,l=Math.min(o,c)-Math.random()*base*.00018;candles.push({open:o,close:c,high:h,low:l});p=c}
 analyze();drawAll();updateMeta();
}
function ema(a,n){let k=2/(n+1),v=a[0];for(let i=1;i<a.length;i++)v=a[i]*k+v*(1-k);return v}
function sma(a,n){return a.slice(-n).reduce((x,y)=>x+y,0)/Math.min(n,a.length)}
function rsi(a,n=14){let g=0,l=0;for(let i=Math.max(1,a.length-n);i<a.length;i++){let d=a[i]-a[i-1];if(d>0)g+=d;else l-=d}return l===0?100:100-100/(1+g/l)}
function macd(a){return ema(a.slice(-40),12)-ema(a.slice(-40),26)}
function analyze(){
 const a=candles.map(c=>c.close),e9=ema(a.slice(-Math.min(40,a.length)),9),e21=ema(a,21),rv=rsi(a),m=macd(a);
 let score=0;if(e9>e21)score++;else score--;if(rv>52&&rv<70)score++;else if(rv<48&&rv>30)score--;if(m>0)score++;else score--;
 let sig=score>=2?'BUY':score<=-2?'SELL':'WAIT';
 lastAnalysis={e9,e21,rv,m,score,sig};
 $('price').textContent=a[a.length-1].toFixed(5);$('ema9').textContent=e9.toFixed(5);$('ema21').textContent=e21.toFixed(5);$('rsiStat').textContent=rv.toFixed(1);$('rsiValue').textContent='RSI: '+rv.toFixed(1);$('macdValue').textContent='MACD: '+m.toFixed(6);
 $('signal').textContent=sig;$('signal').className='call '+sig.toLowerCase();$('badge').textContent=sig;$('badge').style.color=sig==='BUY'?'#00e676':sig==='SELL'?'#ff5268':'#f4c542';$('reason').textContent='EMA, RSI and MACD agreement: '+score+'/3 · Demo calculation only.';
}
function canvasSetup(id){let c=$(id),w=c.clientWidth||300,h=c.clientHeight||250,r=window.devicePixelRatio||1;c.width=w*r;c.height=h*r;let x=c.getContext('2d');x.scale(r,r);return {c,x,w,h}}
function drawAll(){if(!candles.length)return;drawPrice();drawOsc('rsiChart','rsi');drawOsc('macdChart','macd')}
function drawPrice(){
 let {x,w,h}=canvasSetup('chart'),a=candles.map(c=>c.close),min=Math.min(...candles.map(c=>c.low)),max=Math.max(...candles.map(c=>c.high)),range=max-min||1,step=w/candles.length,y=v=>h-12-(v-min)/range*(h-24);
 x.strokeStyle='#172a3a';x.lineWidth=1;for(let i=1;i<6;i++){let yy=i*h/6;x.beginPath();x.moveTo(0,yy);x.lineTo(w,yy);x.stroke()}
 candles.forEach((c,i)=>{let xx=i*step+step/2,col=c.close>=c.open?'#00e676':'#ff5268';x.strokeStyle=col;x.fillStyle=col;x.beginPath();x.moveTo(xx,y(c.high));x.lineTo(xx,y(c.low));x.stroke();let top=y(Math.max(c.open,c.close)),bot=y(Math.min(c.open,c.close));x.fillRect(xx-step*.29,top,Math.max(2,step*.58),Math.max(2,bot-top))});
 function line(vals,color){x.beginPath();x.strokeStyle=color;x.lineWidth=1.7;vals.forEach((v,i)=>{let xx=i*step+step/2;i?x.lineTo(xx,y(v)):x.moveTo(xx,y(v))});x.stroke()}
 if(enabled.has('EMA 9')){let vals=[];for(let i=0;i<a.length;i++)vals.push(ema(a.slice(0,i+1),9));line(vals,'#23a9ff')}
 if(enabled.has('EMA 21')){let vals=[];for(let i=0;i<a.length;i++)vals.push(ema(a.slice(0,i+1),21));line(vals,'#ffad32')}
 if(enabled.has('Bollinger Bands')){let up=[],dn=[];for(let i=0;i<a.length;i++){let z=a.slice(Math.max(0,i-19),i+1),av=sma(z,20),sd=Math.sqrt(z.reduce((s,v)=>s+(v-av)**2,0)/z.length);up.push(av+2*sd);dn.push(av-2*sd)}line(up,'#b65cff');line(dn,'#b65cff')}
 if(enabled.has('Support & Resistance')){x.setLineDash([5,5]);x.strokeStyle='#f4c542';[min,max].forEach(v=>{x.beginPath();x.moveTo(0,y(v));x.lineTo(w,y(v));x.stroke()});x.setLineDash([])}
}
function drawOsc(id,type){
 let {x,w,h}=canvasSetup(id),a=candles.map(c=>c.close);x.strokeStyle='#203348';x.beginPath();x.moveTo(0,h/2);x.lineTo(w,h/2);x.stroke();
 if(type==='rsi'){let vals=[];for(let i=0;i<a.length;i++)vals.push(rsi(a.slice(0,i+1)));x.strokeStyle='#bb55ff';x.beginPath();vals.forEach((v,i)=>{let xx=i*w/(vals.length-1),yy=h-5-v/100*(h-10);i?x.lineTo(xx,yy):x.moveTo(xx,yy)});x.stroke()}
 else {let vals=[];for(let i=0;i<a.length;i++)vals.push(macd(a.slice(0,i+1)));let mx=Math.max(...vals.map(Math.abs))||1;x.strokeStyle='#24b8ff';x.beginPath();vals.forEach((v,i)=>{let xx=i*w/(vals.length-1),yy=h/2-v/mx*(h*.42);i?x.lineTo(xx,yy):x.moveTo(xx,yy)});x.stroke()}
}
init();
</script>
</body></html>`;
export default { async fetch(request) { return new Response(PAGE,{headers:{"Content-Type":"text/html;charset=UTF-8","Cache-Control":"no-store"}}); } };