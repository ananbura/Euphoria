window.ParticleField = class ParticleField {
  constructor(count = 400) {
    this.count = count; this.spread = 22; this.height = 12;
    const pos = new Float32Array(count*3); this.base = new Float32Array(count*3); this.seeds = new Float32Array(count);
    for (let i=0;i<count;i++){ const i3=i*3; const x=(Math.random()-.5)*this.spread, y=Math.random()*this.height-this.height*.3, z=(Math.random()-.5)*this.spread;
      pos[i3]=x;pos[i3+1]=y;pos[i3+2]=z; this.base[i3]=x;this.base[i3+1]=y;this.base[i3+2]=z; this.seeds[i]=Math.random()*Math.PI*2; }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos,3));
    const c = document.createElement('canvas'); c.width=c.height=64; const x=c.getContext('2d');
    const gr=x.createRadialGradient(32,32,0,32,32,32); gr.addColorStop(0,'rgba(255,255,255,1)'); gr.addColorStop(.2,'rgba(255,210,235,.8)'); gr.addColorStop(1,'rgba(184,164,212,0)');
    x.fillStyle=gr; x.fillRect(0,0,64,64);
    const tex=new THREE.CanvasTexture(c);
    this.points = new THREE.Points(geo, new THREE.PointsMaterial({ map:tex, size:.18, sizeAttenuation:true, transparent:true, opacity:.85, blending:THREE.AdditiveBlending, depthWrite:false }));
    this.points.frustumCulled = false;
  }
  update(time){ const p=this.points.geometry.attributes.position.array;
    for(let i=0;i<this.count;i++){ const i3=i*3, s=this.seeds[i];
      let y=this.base[i3+1]+time*0.08*(0.5+(s/(Math.PI*2))*0.5); y=((y+this.height*.3)%this.height)-this.height*.3;
      p[i3]=this.base[i3]+Math.sin(time*.3+s)*.15; p[i3+1]=y; p[i3+2]=this.base[i3+2]+Math.cos(time*.21+s)*.15; }
    this.points.geometry.attributes.position.needsUpdate=true; }
};