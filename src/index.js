
const PAGE = `<!DOCTYPE html>
<html lang="en">
<head>
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>MAX OTC PRO V2</title>
<style>
body{margin:0;background:#07111f;color:#e8f1ff;font-family:Arial;padding:16px}
h2{color:#39d6a2;margin-bottom:4px}
small{color:#9aabc2}
.panel{background:#101e30;padding:14px;border-radius:12px;margin-top:14px}
select,button{padding:12px;border:0;border-radius:8px;background:#20344d;color:white;margin:5px 3px}
button{background:#087e65}
canvas{width:100%;height:280px}
#signal{font-size:25px;font-weight:bold;margin:12px 0}
.green{color:#36e6a5}.red{color:#ff657b}.yellow{color:#ffd166}
</style>
</head>
<body>
<h2>MAX OTC PRO V2</h2>
<small>POWERED BY TRADINGWITHMKT</small>
<div class="panel">
  <div>OTC Pair</div>
  <select id="pair"><option>Loading pairs...</option></select>
  <div>Timeframe</div>
  <select id="tf">
    <option value="5">5 Seconds</option>
    <option value="15">15 Seconds</option>
    <option value="30">30 Seconds</option>
    <option value="60" selected>1 Minute</option>
    <option value="300">5 Minutes</option>
  </select>
  <button id="load">Load Chart</button>
  <div id="status">Connecting...</div>
</div>
<div class="panel">
  <canvas id="chart"></canvas>
</div>
<div class="panel">
  <small>TECHNICAL SIGNAL</small>
  <div id="signal" class="yellow">WAIT</div>
  <div id="details">Waiting for candle data...</div>
  <small>Signal is an indicator, not a guaranteed prediction.</small>
</div>
<script>
const pair=document.getElementById('pair');
const tf=document.getElementById('tf');
const statusBox=document.getElementById('status');
const signal=document.getElementById('signal');
const details=document.getElementById('details');
let candles=[];

async function loadPairs(){
  try{
    const r=await fetch('/api/symbols');
    const d=await r.json();
    if(!r.ok) throw new Error(d.error||'Pair list unavailable');
    pair.innerHTML='';
    (d.symbols||[]).forEach(x=>{
      const o=document.createElement('option');
      o.value=x.symbol;
      o.textContent=x.name||x.symbol;
      pair.appendChild(o);
    });
    if(!pair.options.length) throw new Error('No pairs available');
    statusBox.textContent='Pairs loaded. Select a pair and load chart.';
  }catch(e){statusBox.textContent='Error: '+e.message}
}

function ema(values,period){
  let k=2/(period+1),v=values[0];
  for(let i=1;i<values.length;i++) v=values[i]*k+v*(1-k);
  return v;
}
function rsi(values){
  let up=0,down=0;
  for(let i=values.length-14;i<values.length;i++){
    let diff=values[i]-values[i-1];
    if(diff>0)up+=diff;else down-=diff;
  }
  if(down===0)return 100;
  return 100-100/(1+up/down);
}
function analyze(){
  if(candles.length<22)return;
  const closes=candles.map(c=>c.close);
  const fast=ema(closes.slice(-30),9);
  const slow=ema(closes.slice(-50),21);
  const strength=rsi(closes);
  let result='WAIT',cls='yellow';
  if(fast>slow && strength>52 && strength<70){
    result='BUY';cls='green';
  }else if(fast<slow && strength<48 && strength>30){
    result='SELL';cls='red';
  }
  signal.textContent=result;
  signal.className=cls;
  details.textContent='EMA 9: '+fast.toFixed(5)+' | EMA 21: '+slow.toFixed(5)+' | RSI 14: '+strength.toFixed(1);
}
function draw(){
  const c=document.getElementById('chart');
  const rect=c.getBoundingClientRect();
  const scale=window.devicePixelRatio||1;
  c.width=rect.width*scale;c.height=280*scale;
  const x=c.getContext('2d');x.scale(scale,scale);
  const w=rect.width,h=280;
  x.clearRect(0,0,w,h);
  if(!candles.length)return;
  const lo=Math.min(...candles.map(v=>v.low));
  const hi=Math.max(...candles.map(v=>v.high));
  const range=hi-lo||1;
  const step=w/candles.length;
  candles.forEach((v,i)=>{
    const cx=i*step+step/2;
    const y=p=>h-(p-lo)/range*(h-20)-10;
    const up=v.close>=v.open;
    x.strokeStyle=up?'#35d6a0':'#ff647a';
    x.fillStyle=x.strokeStyle;
    x.beginPath();x.moveTo(cx,y(v.high));x.lineTo(cx,y(v.low));x.stroke();
    const top=y(Math.max(v.open,v.close));
    const bottom=y(Math.min(v.open,v.close));
    x.fillRect(cx-step*.3,top,Math.max(2,step*.6),Math.max(1,bottom-top));
  });
}
async function loadChart(){
  if(!pair.value)return;
  statusBox.textContent='Loading candles...';
  try{
    const url='/api/candles?symbol='+encodeURIComponent(pair.value)+'&tf='+tf.value;
    const r=await fetch(url);
    const d=await r.json();
    if(!r.ok)throw new Error(d.error||'Candle request failed');
    candles=d.candles||[];
    if(!candles.length)throw new Error('No candle data returned');
    draw();analyze();
    statusBox.textContent='Loaded '+candles.length+' candles | '+pair.value;
  }catch(e){
    statusBox.textContent='Error: '+e.message;
    signal.textContent='WAIT';signal.className='yellow';
  }
}
document.getElementById('load').addEventListener('click',loadChart);
window.addEventListener('resize',draw);
loadPairs();
</script>
</body>
</html>`;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/status") {
      return Response.json({
        app: "MAX OTC PRO V2",
        status: "online",
        apiKeyConfigured: Boolean(env.OTCHARTS_API_KEY)
      });
    }

    if (!env.OTCHARTS_API_KEY) {
      return Response.json({error:"API key missing"}, {status:500});
    }

    if (url.pathname === "/api/symbols" ||
        url.pathname === "/api/candles") {
      const endpoint = url.pathname === "/api/symbols"
        ? "symbols" : "candles";
      const params = new URLSearchParams();
      params.set("venue","quotex");

      if (endpoint === "candles") {
        const symbol = url.searchParams.get("symbol");
        const tf = url.searchParams.get("tf") || "60";
        const allowed = ["5","15","30","60","300"];
        if (!symbol || !/^[A-Za-z0-9_#]+$/.test(symbol)) {
          return Response.json({error:"Invalid pair"}, {status:400});
        }
        if (!allowed.includes(tf)) {
          return Response.json({error:"Unsupported timeframe"}, {status:400});
        }
        params.set("symbol",symbol);
        params.set("tf",tf);
        params.set("limit","100");
      }

      const upstream = await fetch(
        "https://otcharts.com/v1/" + endpoint + "?" + params.toString(),
        {headers:{Authorization:"Bearer "+env.OTCHARTS_API_KEY}}
      );
      const data = await upstream.json();
      return Response.json(data,{status:upstream.status});
    }

    return new Response(PAGE,{
      headers:{"Content-Type":"text/html; charset=utf-8"}
    });
  }
};
