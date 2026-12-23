window.Envelope = class Envelope {
  constructor() {
    this.group = new THREE.Group();
	this.group.rotation.y = - Math.PI / 2;
    this.state = 'idle';
    this.openProgress = 0;
    this.letterSlideProgress = 0;
    const W = 2.4, H = 1.6;
    const col = window.CONFIG.palette.roseGold;
    const mat = new THREE.MeshStandardMaterial({ color: col, emissive: window.CONFIG.palette.dreamPink, emissiveIntensity: 0.4, roughness: 0.5, metalness: 0.3, side: THREE.DoubleSide });
    const matInner = new THREE.MeshStandardMaterial({ color: 0xf5efff, emissive: 0xffffff, emissiveIntensity: 0.1, roughness: 0.8, side: THREE.DoubleSide });
    const back = new THREE.Mesh(new THREE.PlaneGeometry(W, H), mat); this.group.add(back);
    this.letter = new THREE.Mesh(new THREE.PlaneGeometry(W * 0.9, H * 0.85), matInner);
    this.letter.position.z = 0.01; this.group.add(this.letter);
    const bottomShape = new THREE.Shape(); bottomShape.moveTo(-W/2, -H/2); bottomShape.lineTo(W/2, -H/2); bottomShape.lineTo(0, 0); bottomShape.closePath();
    const bottom = new THREE.Mesh(new THREE.ShapeGeometry(bottomShape), mat); bottom.position.z = 0.02; this.group.add(bottom);
    const leftShape = new THREE.Shape(); leftShape.moveTo(-W/2, -H/2); leftShape.lineTo(-W/2, H/2); leftShape.lineTo(0, 0); leftShape.closePath();
    const left = new THREE.Mesh(new THREE.ShapeGeometry(leftShape), mat); left.position.z = 0.03; this.group.add(left);
    const rightShape = new THREE.Shape(); rightShape.moveTo(W/2, -H/2); rightShape.lineTo(W/2, H/2); rightShape.lineTo(0, 0); rightShape.closePath();
    const right = new THREE.Mesh(new THREE.ShapeGeometry(rightShape), mat); right.position.z = 0.03; this.group.add(right);
    this.topFlapPivot = new THREE.Group(); this.topFlapPivot.position.set(0, H/2, 0);
    const topShape = new THREE.Shape(); topShape.moveTo(-W/2, 0); topShape.lineTo(W/2, 0); topShape.lineTo(0, -H/2); topShape.closePath();
    const top = new THREE.Mesh(new THREE.ShapeGeometry(topShape), mat); top.position.z = 0.04; this.topFlapPivot.add(top); this.group.add(this.topFlapPivot);
    const c = document.createElement('canvas'); c.width = c.height = 128; const cx = c.getContext('2d');
    const gr = cx.createRadialGradient(64,64,0,64,64,64); gr.addColorStop(0,'rgba(255,200,230,.6)'); gr.addColorStop(.5,'rgba(255,158,205,.2)'); gr.addColorStop(1,'rgba(0,0,0,0)');
    cx.fillStyle = gr; cx.fillRect(0,0,128,128);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),blending:THREE.AdditiveBlending,transparent:true,opacity:.6,depthWrite:false}));
    halo.scale.set(4, 3, 1); halo.position.z = -0.1; this.group.add(halo);
    this.group.scale.setScalar(0.001); this.revealed = false;
  }
  update(t, sinceEnter) {
    if (!this.revealed && sinceEnter > 0.5) this.revealed = true;
    const targetScale = this.revealed ? 1 : 0.001;
    const s = this.group.scale.x + (targetScale - this.group.scale.x) * 0.06;
    this.group.scale.setScalar(s);
    if (this.state === 'idle') { this.group.position.y = Math.sin(t * 0.8) * 0.05; this.group.rotation.z = Math.sin(t * 0.5) * 0.02; }
    if (this.state === 'opening') {
      this.openProgress = Math.min(this.openProgress + 0.02, 1);
      const eased = 1 - Math.pow(1 - this.openProgress, 3);
      this.topFlapPivot.rotation.x = eased * Math.PI;
      if (this.openProgress >= 1) { this.state = 'opened'; setTimeout(() => { document.getElementById('letter-overlay').classList.add('active'); }, 400); }
    }
    if (this.state === 'opened') {
      this.letterSlideProgress = Math.min(this.letterSlideProgress + 0.03, 1);
      const eased = 1 - Math.pow(1 - this.letterSlideProgress, 3);
      this.letter.position.y = eased * 1.2;
    }
  }
  open() { if (this.state === 'idle') this.state = 'opening'; }
};