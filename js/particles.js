import { reducedMotion } from "./utils.js";

export class Particles {
  constructor(canvas) { this.canvas = canvas; this.ctx = canvas.getContext("2d"); this.items = []; this.frame = null; this.resize = () => this.fit(); window.addEventListener("resize", this.resize, { passive: true }); this.fit(); }
  fit() { const dpr = Math.min(devicePixelRatio || 1, 2); this.canvas.width = innerWidth * dpr; this.canvas.height = innerHeight * dpr; this.canvas.style.width = `${innerWidth}px`; this.canvas.style.height = `${innerHeight}px`; this.ctx.setTransform(dpr,0,0,dpr,0,0); }
  burst({ count = 55, originX = .5, originY = .42 } = {}) {
    if (reducedMotion()) count = 10;
    const colors = ["#f4a9c2","#ffc6a8","#fae5a0","#c9a46c","#fff8ed"];
    for (let i=0;i<count;i++) this.items.push({ x:innerWidth*originX,y:innerHeight*originY,vx:(Math.random()-.5)*9,vy:-Math.random()*7-2,g:.13+Math.random()*.08,r:2+Math.random()*4,c:colors[i%colors.length],life:1,spin:Math.random()*Math.PI });
    if (!this.frame) this.draw();
  }
  draw() {
    this.ctx.clearRect(0,0,innerWidth,innerHeight);
    this.items = this.items.filter((p) => p.life > 0 && p.y < innerHeight + 20);
    this.items.forEach((p) => { p.x+=p.vx;p.y+=p.vy;p.vy+=p.g;p.life-=.009;p.spin+=.08;this.ctx.save();this.ctx.globalAlpha=Math.max(0,p.life);this.ctx.translate(p.x,p.y);this.ctx.rotate(p.spin);this.ctx.fillStyle=p.c;this.ctx.fillRect(-p.r,-p.r*.45,p.r*2,p.r*.9);this.ctx.restore(); });
    if (this.items.length) this.frame=requestAnimationFrame(()=>this.draw()); else { this.frame=null; this.ctx.clearRect(0,0,innerWidth,innerHeight); }
  }
  clear(){this.items=[];if(this.frame)cancelAnimationFrame(this.frame);this.frame=null;this.ctx.clearRect(0,0,innerWidth,innerHeight)}
}
