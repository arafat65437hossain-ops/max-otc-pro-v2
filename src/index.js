
const PAGE = `<!DOCTYPE html>
<html>
<head>
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>MAX OTC PRO V2</title>
<style>
body{background:#07111f;color:#fff;font-family:Arial;padding:14px}
h2{color:#35d6a0}
.panel{background:#122238;padding:14px;border-radius:12px;margin:12px 0}
select,button{padding:12px;background:#243c59;color:white;border:0;border-radius:8px;margin:5px}
button{background:#087e65}
canvas{width:100%;height:260px}
#signal{font-size:30px;font-weight:bold}
.green{color:#35d6a0}.red{color:#ff657a}.yellow{color:#ffd166}
small{color:#9aabc2}
</style>
</head>
<body>
<h2>MAX OTC PRO V2</h2>
<small>POWERED BY TRADINGWITHMKT</small>

<div class="panel">
OTC Pair
<select id="pair">
<option>EUR/USD OTC</option>
<option>GBP/USD OTC</option>
<option>USD/JPY OTC</option>
<option>AUD/USD OTC</option>
<option>USD/CAD OTC</option>
<option>EUR/JPY OTC</option>
</select>
<br>
Timeframe
<select id="tf">
<option>5 Seconds</option>
<option>15 Seconds</option>
<option>30 Seconds</option>
<option>1 Minute</option>
<option>5 Minutes</option>
</select>
<br>
<button onclick="makeChart()">Generate Demo Chart</button>
</div>

<div class="panel">
<small>DEMO CANDLESTICK CHART</small>
<canvas id="chart"></canvas>
<div id="price"></div>
</div>

<div class="panel">
<small>DEMO TECHNICAL SIGNAL</small>
<div id="signal" class="yellow">WAIT</div>
<div id="details">Generating demo data...</div>
</div>
<small>DEMO ONLY — NOT LIVE QUOTEX DATA. No guaranteed signals.</small>

<script>
let candles=[];

function makeChart(){
 let base=1.08000;
 const pair=document.getElementById('pair').value;
 if(pair.includes('JPY'))base=150.000;
 if(pair.includes('GBP'))base=1.27000;
 if(pair.includes('AUD'))base=0.65000;
 if(pair.includes('CAD'))base=1.35000;

 candles=[];
 let last=base;
 for(let i=0;i<55;i++){
   let open=last;
   let move=(Math.random()-.48)*(base*.001);
   let close=open+move;
   let high=Math.max(open,close)+Math.random()*base*.00025;
   let low=Math.min(open,close)-Math.random()*base*.00025;
   candles.push({open,close,high,low});
   last=close;
 }
 drawChart();
 analyze();
}

function drawChart(){
 const canvas=document.getElementById('chart');
 const w=canvas.clientWidth;
 const h=260;
 const ratio=window.devicePixelRatio||1;
 canvas.width=w*ratio;
 canvas.height=h*ratio;
 const ctx=canvas.getContext('2d');
 ctx.scale(ratio,ratio);
 ctx.clearRect(0,0,w,h);

 const min=Math.min(...candles.map(c=>c.low));
 const max=Math.max(...candles.map(c=>c.high));
 const range=max-min||1;
 const step=w/candles.length;
 const y=p=>h-12-(p-min)/range*(h-24);

 candles.forEach((c,i)=>{
   const x=i*step+step/2;
   const color=c.close>=c.open?'#35d6a0':'#ff657a';
   ctx.strokeStyle=color;
   ctx.fillStyle=color;
   ctx.beginPath();
   ctx.moveTo(x,y(c.high));
   ctx.lineTo(x,y(c.low));
   ctx.stroke();
   const top=y(Math.max(c.open,c.close));
   const bottom=y(Math.min(c.open,c.close));
   ctx.fillRect(x-step*.3,top,Math.max(2,step*.6),Math.max(2,bottom-top));
 });
 const last=candles[candles.length-1].close;
 document.getElementById('price').textContent='Demo Price: '+last.toFixed(5);
}

function ema(values,period){
 let k=2/(period+1),v=values[0];
 for(let i=1;i<values.length;i++)v=values[i]*k+v*(1-k);
 return v;
}

function analyze(){
 const values=candles.map(c=>c.close);
 const fast=ema(values.slice(-20),9);
 const slow=ema(values,21);
 let gains=0,losses=0;
 for(let i=values.length-14;i<values.length;i++){
   let d=values[i]-values[i-1];
   if(d>0)gains+=d;else losses-=d;
 }
 let rsi=losses===0?100:100-100/(1+gains/losses);
 let result='WAIT',cls='yellow';
 if(fast>slow && rsi>52 && rsi<70){
   result='BUY';cls='green';
 }else if(fast<slow && rsi<48 && rsi>30){
   result='SELL';cls='red';
 }
 document.getElementById('signal').textContent=result;
 document.getElementById('signal').className=cls;
 document.getElementById('details').textContent=
 'EMA 9: '+fast.toFixed(5)+' | EMA 21: '+slow.toFixed(5)+' | RSI: '+rsi.toFixed(1)+' | DEMO';
}
window.addEventListener('resize',drawChart);
makeChart();
</script>
</body>
</html>`;

export default {
 async fetch(request) {
  return new Response(PAGE,{
   headers:{"Content-Type":"text/html;charset=UTF-8"}
  });
 }
};
