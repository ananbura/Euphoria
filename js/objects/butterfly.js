window.Butterfly = class Butterfly {
  constructor() {
    this.group = new THREE.Group();
    this.rightWingPivot = new THREE.Group();
    this.leftWingPivot = new THREE.Group();
    this._buildBody(); this._buildWings(); this._buildHalo();
    this.group.scale.setScalar(window.CONFIG.butterfly.scale);
    this.isFlying = false; this.flightStart = new THREE.Vector3(); this.flightEnd = new THREE.Vector3();
  }
  _buildBody() {
    const g = new THREE.CapsuleGeometry(0.06, 0.35, 4, 8);
    const m = new THREE.MeshStandardMaterial({ color: window.CONFIG.palette.roseGold, emissive: window.CONFIG.palette.dreamPink, emissiveIntensity: 0.6, roughness: 0.4, metalness: 0.3 });
    const body = new THREE.Mesh(g, m); body.rotation.x = Math.PI / 2; this.group.add(body);
  }
  _buildWings() {
    const s = new THREE.Shape();
    s.moveTo(0,0);
    s.bezierCurveTo(0.10,0.40,0.55,0.70,0.80,0.45);
    s.bezierCurveTo(1.00,0.25,0.90,0.05,0.70,0.00);
    s.bezierCurveTo(0.58,-0.02,0.52,-0.06,0.48,-0.12);
    s.bezierCurveTo(0.68,-0.28,0.55,-0.48,0.30,-0.42);
    s.bezierCurveTo(0.10,-0.35,0.02,-0.15,0,0);
    const geo = new THREE.ShapeGeometry(s, 24);
    const mat = new THREE.MeshStandardMaterial({ color: window.CONFIG.palette.dreamPink, emissive: window.CONFIG.palette.dreamPink, emissiveIntensity: 0.8, roughness: 0.5, side: THREE.DoubleSide, transparent: true, opacity: 0.92 });
    this.rightWingPivot.add(new THREE.Mesh(geo, mat));
    this.leftWingPivot.add(new THREE.Mesh(geo, mat.clone())); this.leftWingPivot.scale.x = -1;
    this.group.add(this.rightWingPivot); this.group.add(this.leftWingPivot);
    this.wingMat = mat;
  }
  _buildHalo() {
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
    const gr = x.createRadialGradient(64,64,0,64,64,64);
    gr.addColorStop(0,'rgba(255,200,230,.9)'); gr.addColorStop(.3,'rgba(255,158,205,.4)'); gr.addColorStop(1,'rgba(184,164,212,0)');
    x.fillStyle = gr; x.fillRect(0,0,128,128);
    const tex = new THREE.CanvasTexture(c);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, blending: THREE.AdditiveBlending, transparent: true, opacity: 0.7, depthWrite: false }));
    halo.scale.set(2.2,2.2,1); halo.position.z = -0.1; this.group.add(halo); this.halo = halo;
  }
  beginFlight(start, end, duration) {
    this.flightStart.copy(start); this.flightEnd.copy(end); this.flightDuration = duration;
    this.flightStartTime = -1; this.isFlying = true; this.group.position.copy(start);
  }
  update(time, delta) {
    const flap = Math.sin(time * window.CONFIG.butterfly.flapSpeed) * window.CONFIG.butterfly.flapAmplitude;
    this.rightWingPivot.rotation.y = flap; this.leftWingPivot.rotation.y = -flap;
    const breath = 0.7 + Math.sin(time*1.5)*0.15; if (this.wingMat) this.wingMat.emissiveIntensity = breath;
    if (this.isFlying) {
      if (this.flightStartTime < 0) this.flightStartTime = time;
      const t = Math.min((time - this.flightStartTime) / this.flightDuration, 1);
      const eased = t < 0.5 ? 4*t*t*t : 1 - Math.pow(-2*t+2,3)/2;
      this.group.position.lerpVectors(this.flightStart, this.flightEnd, eased);
      this.group.position.y += Math.sin(t*Math.PI)*0.8;
      this.group.position.x += Math.sin(time*2)*0.05*(1-t);
      this.group.rotation.z = Math.sin(t*Math.PI)*0.15;
      if (t >= 1) { this.isFlying = false; this.group.position.copy(this.flightEnd); }
    } else {
      this.group.position.y = this.flightEnd.y + Math.sin(time*window.CONFIG.butterfly.bobSpeed)*window.CONFIG.butterfly.bobAmplitude;
      this.group.position.x = this.flightEnd.x + Math.sin(time*window.CONFIG.butterfly.swaySpeed)*window.CONFIG.butterfly.swayAmplitude;
    }
    if (this.halo) { const p = 1 + Math.sin(time*2)*0.08; this.halo.scale.set(2.2*p,2.2*p,1); }
  }
};