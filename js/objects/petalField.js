// Falling glowing petals for the Finale
window.PetalField = class PetalField {
  constructor(count = 150) {
    this.count = count;
    const pos = new Float32Array(count*3);
    this.velocities = [];
    for(let i=0; i<count; i++) {
      pos[i*3] = (Math.random()-0.5)*30;
      pos[i*3+1] = Math.random()*20 - 5;
      pos[i*3+2] = (Math.random()-0.5)*30;
      this.velocities.push({ x: (Math.random()-0.5)*0.02, y: -0.02 - Math.random()*0.03, z: (Math.random()-0.5)*0.02 });
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const c = document.createElement('canvas'); c.width=c.height=64; const x=c.getContext('2d');
    x.fillStyle = '#ff9ecd'; x.beginPath(); x.ellipse(32,32,20,12,Math.PI/4,0,Math.PI*2); x.fill();
    const tex = new THREE.CanvasTexture(c);
    this.points = new THREE.Points(geo, new THREE.PointsMaterial({ map:tex, size:0.3, sizeAttenuation:true, transparent:true, opacity:0.8, blending:THREE.NormalBlending, depthWrite:false, color: 0xffb6d5 }));
    this.points.frustumCulled = false;
  }
  update() {
    const p = this.points.geometry.attributes.position.array;
    for(let i=0; i<this.count; i++) {
      p[i*3] += this.velocities[i].x + Math.sin(Date.now()*0.001 + i)*0.01;
      p[i*3+1] += this.velocities[i].y;
      p[i*3+2] += this.velocities[i].z + Math.cos(Date.now()*0.001 + i)*0.01;
      if(p[i*3+1] < -5) {
        p[i*3+1] = 15;
        p[i*3] = (Math.random()-0.5)*30;
        p[i*3+2] = (Math.random()-0.5)*30;
      }
    }
    this.points.geometry.attributes.position.needsUpdate = true;
  }
};