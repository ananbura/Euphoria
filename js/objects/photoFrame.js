function makePlaceholderTexture(hue){
  const c=document.createElement('canvas'); c.width=512; c.height=384; const x=c.getContext('2d');
  const gr=x.createLinearGradient(0,0,512,384);
  if(hue===0){ gr.addColorStop(0,'#3a1d5c'); gr.addColorStop(1,'#ff9ecd'); }
  else if(hue===1){ gr.addColorStop(0,'#2d1b4e'); gr.addColorStop(1,'#b8a4d4'); }
  else { gr.addColorStop(0,'#4a2a5c'); gr.addColorStop(1,'#ffd89c'); }
  x.fillStyle=gr; x.fillRect(0,0,512,384);
  x.fillStyle='rgba(255,255,255,.18)'; x.font='120px serif'; x.textAlign='center'; x.textBaseline='middle'; x.fillText('✦',256,192);
  return new THREE.CanvasTexture(c);
}

window.PhotoFrame = class PhotoFrame {
  constructor(photo, x, y, z, hue, index){
    this.group=new THREE.Group(); this.group.position.set(x,y,z);
	this.group.rotation.y = Math.PI / 2; 
    this.photo=photo; this.index=index; this.revealDelay=index*0.18; this.revealed=false;
    this.baseY=y; this.sway=Math.random()*Math.PI*2;
    const W=1.6, H=1.2, B=0.06;
    const borderMat=new THREE.MeshStandardMaterial({color:window.CONFIG.palette.roseGold,emissive:window.CONFIG.palette.dreamPink,emissiveIntensity:.35,roughness:.4,metalness:.4});
    const mk=(w,h,px,py)=>{ const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,0.04),borderMat); m.position.set(px,py,0); this.group.add(m); };
    mk(W+2*B,B,0,H/2+B); mk(W+2*B,B,0,-H/2-B); mk(B,H+2*B,-W/2-B,0); mk(B,H+2*B,W/2+B,0);
    this.tex=makePlaceholderTexture(hue);
    const planeMat=new THREE.MeshStandardMaterial({map:this.tex,emissive:0xffffff,emissiveMap:this.tex,emissiveIntensity:.18,roughness:.6,side:THREE.DoubleSide});
    this.plane=new THREE.Mesh(new THREE.PlaneGeometry(W,H),planeMat);
    this.plane.userData.frame=this; this.group.add(this.plane);
    const c=document.createElement('canvas'); c.width=c.height=128; const cx=c.getContext('2d');
    const gr=cx.createRadialGradient(64,64,0,64,64,64); gr.addColorStop(0,'rgba(255,200,230,.5)'); gr.addColorStop(.5,'rgba(255,158,205,.15)'); gr.addColorStop(1,'rgba(0,0,0,0)');
    cx.fillStyle=gr; cx.fillRect(0,0,128,128);
    const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),blending:THREE.AdditiveBlending,transparent:true,opacity:.5,depthWrite:false}));
    halo.scale.set(2.6,2.2,1); halo.position.z=-0.1; this.group.add(halo);
    if(photo.src){
      new THREE.TextureLoader().load(photo.src, (t)=>{
        t.colorSpace=THREE.SRGBColorSpace;
        this.plane.material.map=t; this.plane.material.emissiveMap=t; this.plane.material.needsUpdate=true;
      }, undefined, ()=>{}); // graceful fallback: keep placeholder on error
    }
    this.group.scale.setScalar(0.001);
  }
  update(t, sinceEnter){
    if(!this.revealed && sinceEnter>this.revealDelay){ this.revealed=true; }
    const target=this.revealed?1:0.001;
    const s=this.group.scale.x+(target-this.group.scale.x)*0.08;
    this.group.scale.setScalar(s);
    this.group.position.y=this.baseY+Math.sin(t*0.8+this.sway)*0.06;
    this.group.rotation.y = Math.PI / 2 + Math.sin(t*0.5+this.sway)*0.06;
    this.group.rotation.z=Math.cos(t*0.4+this.sway)*0.02;
  }
};