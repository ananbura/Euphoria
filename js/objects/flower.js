window.Flower = class Flower {
  constructor(x,z){
    this.group=new THREE.Group(); this.group.position.set(x,0,z);
    const stem=new THREE.Mesh(new THREE.CylinderGeometry(.03,.04,.8,8), new THREE.MeshStandardMaterial({color:0x4a6b4a,emissive:0x2a4b2a,roughness:.8}));
    stem.position.y=.4; this.group.add(stem);
    const pink=Math.random()>.5; const col=pink?window.CONFIG.palette.dreamPink:window.CONFIG.palette.softLavender;
    const pm=new THREE.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:.9,roughness:.3});
    const center=new THREE.Mesh(new THREE.SphereGeometry(.15,16,16),pm); center.position.y=.85; this.group.add(center);
    for(let i=0;i<5;i++){ const p=new THREE.Mesh(new THREE.SphereGeometry(.1,12,12),pm); const a=(i/5)*Math.PI*2; p.position.set(Math.cos(a)*.15,.85,Math.sin(a)*.15); this.group.add(p); }
    const c=document.createElement('canvas'); c.width=c.height=64; const x2=c.getContext('2d');
    const gr=x2.createRadialGradient(32,32,0,32,32,32); gr.addColorStop(0,'rgba(255,255,255,.8)'); gr.addColorStop(.5,`rgba(${pink?'255,158,205':'184,164,212'},.3)`); gr.addColorStop(1,'rgba(0,0,0,0)');
    x2.fillStyle=gr; x2.fillRect(0,0,64,64);
    const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),blending:THREE.AdditiveBlending,transparent:true,opacity:.6,depthWrite:false}));
    halo.scale.set(1.2,1.2,1); halo.position.y=.85; this.group.add(halo);
    this.message=window.FLOWER_MESSAGES[Math.floor(Math.random()*window.FLOWER_MESSAGES.length)];
    this.sway=Math.random()*Math.PI*2;
  }
  update(t){ this.group.rotation.z=Math.sin(t*1.5+this.sway)*.05; this.group.rotation.x=Math.cos(t*1.2+this.sway)*.03; }
};