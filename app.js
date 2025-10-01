/* app.js - Simulasi dan tampilan suhu random */
(() => {
  const startBtn = document.getElementById('startBtn');
  const stopBtn = document.getElementById('stopBtn');
  const tempValue = document.getElementById('tempValue');
  const statusBadge = document.getElementById('statusBadge');
  const lastUpdated = document.getElementById('lastUpdated');
  const intervalInput = document.getElementById('interval');
  const canvas = document.getElementById('chart');
  const ctx = canvas.getContext('2d');

  let timer = null;
  let history = []; // store last N values
  const MAX_POINTS = 60;

  // thresholds for status
  function getStatus(t){
    if (t < 25) return {text: 'Normal', level:'ok'};
    if (t < 32) return {text: 'Hangat', level:'warn'};
    return {text: 'Panas', level:'crit'};
  }

  function updateBadge(t){
    const st = getStatus(t);
    statusBadge.textContent = st.text;
    statusBadge.className = 'badge';
    if (st.level === 'ok') statusBadge.style.background = 'var(--ok)';
    else if (st.level === 'warn') statusBadge.style.background = 'var(--warn)';
    else statusBadge.style.background = 'var(--crit)';
  }

  function randomTemp(){
    // random float between 18 and 40 with one decimal
    const v = (Math.random() * (40 - 18) + 18);
    return Math.round(v*10)/10;
  }

  function pushValue(v){
    history.push({t: new Date(), v});
    if (history.length > MAX_POINTS) history.shift();
  }

  function drawChart(){
    // clear
    ctx.clearRect(0,0,canvas.width,canvas.height);
    // background grid
    const w = canvas.width, h = canvas.height;
    ctx.font = '12px sans-serif';
    ctx.fillStyle = '#111827';
    // draw axes labels
    ctx.fillStyle = '#6b7280';
    ctx.textAlign = 'left';
    ctx.fillText('°C', 6, 12);

    if (history.length === 0) return;
    // determine min/max for scale
    const vals = history.map(s => s.v);
    const min = Math.min(...vals, 0);
    const max = Math.max(...vals, 50);
    const range = max - min || 1;

    // draw horizontal grid lines
    ctx.strokeStyle = 'rgba(15,23,42,0.06)';
    ctx.lineWidth = 1;
    for (let i=0;i<=4;i++){
      const y = 10 + (h-20) * (i/4);
      ctx.beginPath();
      ctx.moveTo(40, y);
      ctx.lineTo(w-6, y);
      ctx.stroke();
      // label
      const label = (max - (range*(i/4))).toFixed(1);
      ctx.fillStyle = '#94a3b8';
      ctx.fillText(label, 6, y+4);
    }

    // draw line
    ctx.beginPath();
    const left = 40, right = w-6;
    const usableW = right - left;
    history.forEach((pt, idx) => {
      const x = left + (usableW) * (idx / (MAX_POINTS-1 || 1));
      const y = 10 + (h-20) * (1 - (pt.v - min)/range);
      if (idx === 0) ctx.moveTo(x,y);
      else ctx.lineTo(x,y);
    });
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#3b82f6';
    ctx.stroke();

    // draw last point
    const last = history[history.length-1];
    const lastX = left + (usableW) * ((history.length-1) / (MAX_POINTS-1 || 1));
    const lastY = 10 + (h-20) * (1 - (last.v - min)/range);
    ctx.beginPath();
    ctx.arc(lastX, lastY, 4, 0, Math.PI*2);
    ctx.fillStyle = '#1e3a8a';
    ctx.fill();
  }

  function renderReading(v){
    tempValue.textContent = v.toFixed(1) + ' °C';
    updateBadge(v);
    lastUpdated.textContent = 'Terakhir diperbarui: ' + new Date().toLocaleTimeString();
  }

  function tick(){
    const v = randomTemp();
    pushValue(v);
    renderReading(v);
    drawChart();
    // also update document title briefly
    document.title = `${v.toFixed(1)}°C — Dashboard Suhu`;
  }

  function start(){
    if (timer) return;
    const ms = Math.max(200, Number(intervalInput.value) || 1000);
    tick(); // immediate first tick
    timer = setInterval(tick, ms);
    startBtn.disabled = true;
    stopBtn.disabled = false;
    intervalInput.disabled = true;
  }

  function stop(){
    if (!timer) return;
    clearInterval(timer);
    timer = null;
    startBtn.disabled = false;
    stopBtn.disabled = true;
    intervalInput.disabled = false;
  }

  // wire events
  startBtn.addEventListener('click', start);
  stopBtn.addEventListener('click', stop);

  // initialize canvas for high DPI
  function fixHiDPI(){
    const ratio = window.devicePixelRatio || 1;
    const w = canvas.clientWidth || canvas.width;
    const h = canvas.clientHeight || canvas.height;
    canvas.width = Math.floor(w * ratio);
    canvas.height = Math.floor(h * ratio);
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  }
  window.addEventListener('resize', () => { fixHiDPI(); drawChart(); });
  fixHiDPI();

  // small demo: start automatically
  start();
})();