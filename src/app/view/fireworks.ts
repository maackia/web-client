export function run(canvas: HTMLCanvasElement, chat: boolean, finish: () => void) {
  const ctx = canvas.getContext('2d');
  if (!ctx) { finish(); return () => {}; }
  const c = ctx;
  let w = 0, h = 0, frame = 0, nextFrame = 0;
  const resize = () => {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    const ratio = Math.min(1.5, Math.sqrt(1600000 / Math.max(1, w*h)), devicePixelRatio);
    canvas.width = Math.round(w*ratio);
    canvas.height = Math.round(h*ratio);
    c.setTransform(ratio,0,0,ratio,0,0);
    c.textAlign = 'center';
  };
  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  const lamb = new Image();
  lamb.src = '/newyear-lamb.png';
  const start = performance.now();
  const unit = (v:number) => Math.max(0,Math.min(1,v));
  const rays = Array.from({length:43}, (_,i) => {
    const radius = 65+10*(i%7);
    return [Math.cos(i*2.39996)*radius,Math.sin(i*2.39996)*radius];
  });
  function draw(now:number) {
    const t = (now-start)/1000;
    if (t >= 6.9 || document.hidden) return finish();
    frame = requestAnimationFrame(draw);
    if (now < nextFrame - 0.75 || !w || !h) return;
    // Keep the 60 Hz clock independent of display refresh and frame jitter.
    nextFrame = nextFrame === 0 || now - nextFrame > 1000/60
      ? now + 1000/60 : nextFrame + 1000/60;
    const s = Math.min(w/620,h/630,1.65), cy = h*.405;
    const fade = unit(t/.52)*unit((6.85-t)/.8);
    c.clearRect(0,0,w,h);
    if (!chat) {
      c.globalAlpha = .92*fade;
      c.fillStyle = '#230d2b';
      c.fillRect(0,0,w,h);
    }
    for(let j=0;j<6;j++) {
      const age = t-(1.55+j*.57);
      if(age<0 || age>1.65) continue;
      c.globalAlpha = fade*unit(1.65-age);
      c.fillStyle = j%2 ? '#ff6897' : '#ffcd6c';
      const scale = (1-(1-unit(age/.87))**3)*s;
      for(const [x,y] of rays) {
        c.fillRect(w*(j%2?.82:.18)+x*scale,h*(.16+.18*(j%3))+y*scale+age*age*22*s,4*s,4*s);
      }
    }
    function line(text:string,y:number,size:number,color:string,delay:number) {
      const a = unit((t-delay)/.52)*unit((5.97-t)/.55);
      if (!a) return;
      c.globalAlpha = a;
      c.fillStyle = color;
      c.font = 'bold '+size*s+'px '+(size===112?'Georgia':'sans-serif');
      c.fillText(text,w/2,cy+(y+20*(1-a))*s);
    }
    line('H A P P Y    N E W    Y E A R',-104,16,'#ff94a3',1.04);
    line('2027',8,112,'#ffcd6c',1.17);
    line('새해 복 많이 받으세요!',91,38,'#fff4d8',1.57);
    const run = Math.min(4.25,Math.max(0,t-1.25));
    const phase = (run<1.5?run:Math.max(0,run-2.75))*2%1;
    const arc = unit((t-.44)/.81)*unit((6.54-t)/1.04);
    if (!arc || !lamb.complete || !lamb.naturalWidth) return;
    const x = w*(.16+.34*unit(run/1.5)+.34*unit((run-2.75)/1.5));
    const y = Math.max(cy+267*s,h*.72)-(46+43*Math.sin(phase*Math.PI))*s;
    const i = Math.floor(phase*16);
    c.save();
    c.globalAlpha = 1;
    c.translate(30+(x-30)*arc,24+(y-24)*arc-h*.22*Math.sin(arc*Math.PI));
    c.scale(arc*s,arc*s);
    if(run>=1.5 && run<=2.75) c.rotate(.16*Math.sin((run-1.5)*10));
    c.drawImage(lamb,i%4*256,Math.floor(i/4)*200,256,200,-64,-50,128,100);
    c.restore();
  }
  frame = requestAnimationFrame(draw);
  document.addEventListener('visibilitychange',finish);
  return () => {
    document.removeEventListener('visibilitychange',finish);
    observer.disconnect();
    cancelAnimationFrame(frame);
    canvas.width = canvas.height = 0;
  };
}
