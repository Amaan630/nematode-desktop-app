// Scene units stay at the original drawing size. Only this boundary knows desktop pixels and user scale.
class SceneViewport {
  constructor(size = 1) { this.scale = this.validSize(size); this.offset = {x:0,y:0}; }
  validSize(value) { return Number.isFinite(value) ? Math.max(.5, Math.min(1.5, value)) : 1; }
  world(x, y) { return {x:(x-this.offset.x)/this.scale, y:(y-this.offset.y)/this.scale}; }
  screen(x, y) { return {x:x*this.scale+this.offset.x, y:y*this.scale+this.offset.y}; }
  resize(size, anchor) {
    const point=this.screen(anchor.x,anchor.y);
    this.scale=this.validSize(size);
    this.offset={x:point.x-anchor.x*this.scale,y:point.y-anchor.y*this.scale};
  }
  bounds(width, height) {
    const a=this.world(0,0), b=this.world(width,height);
    return {left:a.x,top:a.y,right:b.x,bottom:b.y};
  }
  apply(ctx, dpr) { ctx.setTransform(dpr*this.scale,0,0,dpr*this.scale,dpr*this.offset.x,dpr*this.offset.y); }
}
