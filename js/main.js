// Orchestrator: renderer, single shared scene, camera paths,
// scene transitions, controls, raycasting, render loop.
console.log('[EUPHORIA] Main application starting...');

class Euphoria {
  constructor(){
    console.log('[EUPHORIA] Initializing...');
    this.clock=new THREE.Clock(); this.currentScene='entrance';
    this.flowers=[]; this.frames=[]; this.envelope=null; this.petals=null;
    this.sceneEnterTime=0;
    this.audio = new window.AudioManager(window.CONFIG.audioUrl);

    this.renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));
    this.renderer.setSize(window.innerWidth,window.innerHeight);
    this.renderer.setClearColor(window.CONFIG.palette.deepViolet,1);
    this.renderer.outputColorSpace=THREE.SRGBColorSpace;
    document.getElementById('webgl-canvas').appendChild(this.renderer.domElement);

    this.scene=new THREE.Scene();
    this.scene.background=new THREE.Color(window.CONFIG.palette.deepViolet);
    this.scene.fog=new THREE.FogExp2(window.CONFIG.palette.deepViolet,0.04);
    this.camera=new THREE.PerspectiveCamera(45,window.innerWidth/window.innerHeight,0.1,100);
    const cs=window.CONFIG.entrance.cameraStart; this.camera.position.set(cs.x,cs.y,cs.z);

    this.ambientLight = new THREE.AmbientLight(0x6a4a8a,0.6); this.scene.add(this.ambientLight);
    this.pinkLight=new THREE.PointLight(window.CONFIG.palette.dreamPink,2.5,20,1.5); this.pinkLight.position.set(2,3,3); this.scene.add(this.pinkLight);
    const lav=new THREE.PointLight(window.CONFIG.palette.softLavender,1.5,20,1.5); lav.position.set(-3,2,-2); this.scene.add(lav);
    this.goldLight=new THREE.PointLight(window.CONFIG.palette.warmGold,0,18,1.5); this.goldLight.position.set(0,3,-4); this.scene.add(this.goldLight);

    this.butterfly=new window.Butterfly(); this.particles=new window.ParticleField(400);
    this.butterfly.group.visible=false;
    this.scene.add(this.butterfly.group); this.scene.add(this.particles.points);

    this.ground=new THREE.Mesh(new THREE.CircleGeometry(15,64), new THREE.MeshStandardMaterial({color:0x150824,roughness:.9,metalness:.1}));
    this.ground.rotation.x=-Math.PI/2; this.ground.visible=false; this.scene.add(this.ground);

    this.cameraTarget=new THREE.Vector3(0,1.3,0); this.cameraRadius=10; this.cameraTheta=0; this.cameraPhi=Math.PI/3;
    this.isDragging=false; this.moved=false; this.downPos={x:0,y:0}; this.prevPos={x:0,y:0};
    this.raycaster=new THREE.Raycaster(); this.pointer=new THREE.Vector2();

    this.enterBtn=document.getElementById('enter-garden-btn');
    this.toMemoriesBtn=document.getElementById('to-memories-btn');
    this.toLetterBtn=document.getElementById('to-letter-btn');
    this.toFinaleBtn=document.getElementById('to-finale-btn');
    this.replayBtn=document.getElementById('replay-btn');
    this.msgOverlay=document.getElementById('message-overlay');
    this.msgText=document.getElementById('flower-message');
    this.viewer=document.getElementById('photo-viewer');
    this.viewerImg=document.getElementById('viewer-img');
    this.viewerPlaceholder=document.getElementById('viewer-placeholder');
    this.viewerCaption=document.getElementById('viewer-caption');

    this.enterBtn.addEventListener('click',()=>this.transitionTo('garden'));
    this.toMemoriesBtn.addEventListener('click',()=>this.transitionTo('memories'));
    this.toLetterBtn.addEventListener('click',()=>this.transitionTo('letter'));
    this.toFinaleBtn.addEventListener('click',()=>{document.getElementById('letter-overlay').classList.remove('active');this.transitionTo('finale')});
    this.replayBtn.addEventListener('click',()=>location.reload());
    document.getElementById('close-message').addEventListener('click',()=>this.msgOverlay.classList.remove('active'));
    document.getElementById('close-viewer').addEventListener('click',()=>this.viewer.classList.remove('active'));

    this._setupControls();
    window.addEventListener('resize',()=>{ this.camera.aspect=window.innerWidth/window.innerHeight; this.camera.updateProjectionMatrix(); this.renderer.setSize(window.innerWidth,window.innerHeight); });

    this._hideLoading(); this._startExperience(); this._animate();
  }

  _setupControls(){
    const el=this.renderer.domElement;
    const down=(e)=>{ const p=e.touches?e.touches[0]:e; this.isDragging=true; this.moved=false; this.downPos={x:p.clientX,y:p.clientY}; this.prevPos={x:p.clientX,y:p.clientY}; };
    const move=(e)=>{ if(!this.isDragging) return; const p=e.touches?e.touches[0]:e;
      const dx=p.clientX-this.prevPos.x, dy=p.clientY-this.prevPos.y;
      if(Math.hypot(p.clientX-this.downPos.x,p.clientY-this.downPos.y)>8) this.moved=true;
      if(this.currentScene==='garden'||this.currentScene==='memories'){
        this.cameraTheta-=dx*0.005;
        if(this.currentScene==='garden'){ this.cameraPhi=Math.max(0.2,Math.min(Math.PI/2-0.1,this.cameraPhi-dy*0.005)); }
        else { this.cameraTheta=Math.max(-0.6,Math.min(0.6,this.cameraTheta)); }
      }
      this.prevPos={x:p.clientX,y:p.clientY};
    };
    const up=(e)=>{ if(!this.isDragging) return; this.isDragging=false; if(!this.moved) this._handleTap(e); };
    el.addEventListener('mousedown',down); window.addEventListener('mousemove',move); window.addEventListener('mouseup',up);
    el.addEventListener('touchstart',down,{passive:true}); el.addEventListener('touchmove',move,{passive:true}); window.addEventListener('touchend',up);
  }

  _handleTap(e){
    if (this.currentScene === 'letter' && this.envelope && this.envelope.state === 'idle') {
      const rect=this.renderer.domElement.getBoundingClientRect();
      const cx=e.changedTouches?e.changedTouches[0].clientX:e.clientX;
      const cy=e.changedTouches?e.changedTouches[0].clientY:e.clientY;
      this.pointer.x=((cx-rect.left)/rect.width)*2-1; this.pointer.y=-((cy-rect.top)/rect.height)*2+1;
      this.raycaster.setFromCamera(this.pointer,this.camera);
      const hit=this.raycaster.intersectObjects(this.envelope.group.children, true);
      if(hit.length) { this.envelope.open(); return; }
    }
    const rect=this.renderer.domElement.getBoundingClientRect();
    const cx=e.changedTouches?e.changedTouches[0].clientX:e.clientX;
    const cy=e.changedTouches?e.changedTouches[0].clientY:e.clientY;
    this.pointer.x=((cx-rect.left)/rect.width)*2-1; this.pointer.y=-((cy-rect.top)/rect.height)*2+1;
    this.raycaster.setFromCamera(this.pointer,this.camera);
    if(this.currentScene==='garden'){
      const meshes=[]; this.flowers.forEach(f=>f.group.traverse(c=>{ if(c.isMesh) meshes.push(c); }));
      const hit=this.raycaster.intersectObjects(meshes);
      if(hit.length){ let o=hit[0].object; while(o.parent && !this.flowers.find(f=>f.group===o)) o=o.parent;
        const fl=this.flowers.find(f=>f.group===o); if(fl){ this.msgText.textContent=fl.message; this.msgOverlay.classList.add('active'); } }
    } else if(this.currentScene==='memories'){
      const planes=this.frames.map(f=>f.plane);
      const hit=this.raycaster.intersectObjects(planes);
      if(hit.length){ const fr=hit[0].object.userData.frame; if(fr) this._openViewer(fr.photo); }
    }
  }

  _openViewer(photo){
    this.viewerCaption.textContent=photo.caption||'';
    if(photo.src){
      this.viewerImg.src=photo.src; this.viewerImg.style.display='block'; this.viewerPlaceholder.classList.remove('show');
      this.viewerImg.onerror=()=>{ this.viewerImg.style.display='none'; this.viewerPlaceholder.classList.add('show'); };
    } else { this.viewerImg.style.display='none'; this.viewerPlaceholder.classList.add('show'); }
    this.viewer.classList.add('active');
  }

  _hideLoading(){
    const fill=document.getElementById('loading-bar-fill'), ls=document.getElementById('loading-screen');
    let pr=0; const tick=()=>{ pr+=Math.random()*25+10; if(pr>100)pr=100; fill.style.width=pr+'%'; if(pr<100) setTimeout(tick,180); else setTimeout(()=>ls.classList.remove('active'),400); };
    setTimeout(tick,200); setTimeout(()=>{ if(ls.classList.contains('active')) ls.classList.remove('active'); },5000);
  }

  _startExperience(){
    setTimeout(()=>{
      const cfg=window.CONFIG.entrance;
      this.butterfly.group.visible=true;
      this.butterfly.beginFlight(new THREE.Vector3(cfg.butterflyStart.x,cfg.butterflyStart.y,cfg.butterflyStart.z), new THREE.Vector3(cfg.butterflyEnd.x,cfg.butterflyEnd.y,cfg.butterflyEnd.z), cfg.butterflyFlightDuration);
      this._cameraDollyActive=true; this._cameraDollyStart={...cfg.cameraStart}; this._cameraDollyEnd={...cfg.cameraEnd}; this._cameraDollyDuration=cfg.butterflyFlightDuration; this._cameraDollyElapsed=0;
      const el=document.getElementById('scene-entrance'); el.classList.add('active'); requestAnimationFrame(()=>requestAnimationFrame(()=>el.classList.add('reveal')));
    },1200);
  }

  transitionTo(name){
    const prev=document.getElementById('scene-'+this.currentScene);
    if(prev) prev.classList.remove('active','reveal');
    this.currentScene=name;
    const next=document.getElementById('scene-'+name);
    next.classList.add('active'); requestAnimationFrame(()=>requestAnimationFrame(()=>next.classList.add('reveal')));

    if(name==='garden'){
      this.ground.visible=true;
	  this.butterfly.group.rotation.x = Math.PI / 3;
      if(this.flowers.length===0){ for(let i=0;i<40;i++){ const a=Math.random()*Math.PI*2, r=2+Math.random()*8; const f=new window.Flower(Math.cos(a)*r,Math.sin(a)*r); this.flowers.push(f); this.scene.add(f.group); } }
      this.cameraTarget.set(0,1.0,0); this.cameraRadius=8; this.cameraTheta=0; this.cameraPhi=Math.PI/3.5;
      this.goldLight.intensity=0;
      this.scene.fog.color.set(window.CONFIG.palette.deepViolet); this.scene.fog.density=0.04; this.ambientLight.intensity=0.6;
    }
    if(name==='memories'){
      this.ground.visible=false;
      if(this.frames.length===0){
        const n=window.PHOTOS.length;
        for(let i=0;i<n;i++){ const t=(i/(n-1))-0.5; const z=t*5.2; const y=1.1+Math.sin(i*1.3)*0.5; const x=-1.5-Math.abs(t)*1.2;
          const fr=new window.PhotoFrame(window.PHOTOS[i],x,y,z,i%3,i); this.frames.push(fr); this.scene.add(fr.group); }
      }
      this.sceneEnterTime=this.clock.getElapsedTime();
      this.cameraTarget.set(0,1.2,-1); this.cameraRadius=6.5; this.cameraTheta=0; this.cameraPhi=Math.PI/2.4;
      this.goldLight.intensity=1.2;
    }
    if(name==='letter'){
      this.ground.visible=false;
      if(!this.envelope){ this.envelope=new window.Envelope(); this.envelope.group.position.set(0,1.5,0); this.scene.add(this.envelope.group); }
      this.sceneEnterTime=this.clock.getElapsedTime();
      this.cameraTarget.set(0,1.5,0); this.cameraRadius=4.5; this.cameraTheta=0; this.cameraPhi=Math.PI/2.2;
      this.goldLight.intensity=1.5; this.goldLight.position.set(0,2.5,2);
    }
    if(name==='finale'){
      this.ground.visible=true;
      this.scene.fog.color.set(0x3a1d5c); this.scene.fog.density=0.02;
      this.ambientLight.intensity=1.2;
      this.goldLight.intensity=3.0; this.goldLight.position.set(0,5,0);
      this.pinkLight.intensity=4.0;

      // Guarded: finale works even if petalField.js is missing/failed
      if(!this.petals && typeof window.PetalField === 'function'){
        try {
          this.petals = new window.PetalField(150);
          this.scene.add(this.petals.points);
        } catch(e){ console.warn('[Finale] Petals skipped:', e); }
      }

      this.cameraTarget.set(0,1.5,0); this.cameraRadius=7; this.cameraTheta=0; this.cameraPhi=Math.PI/2.5;
      this.audio.play();
    }
  }

  _updateCamera(delta){
    if(this.currentScene==='entrance' && this._cameraDollyActive){
      this._cameraDollyElapsed+=delta; // single getDelta per frame (the fix)
      const t=Math.min(this._cameraDollyElapsed/this._cameraDollyDuration,1); const e=1-Math.pow(1-t,3);
      const s=this._cameraDollyStart, en=this._cameraDollyEnd;
      this.camera.position.set(s.x+(en.x-s.x)*e, s.y+(en.y-s.y)*e, s.z+(en.z-s.z)*e); this.camera.lookAt(0,1.3,0);
      if(t>=1){ this._cameraDollyActive=false; this.enterBtn.disabled=false; }
    } else if(this.currentScene!=='entrance'){
      const x=this.cameraTarget.x+this.cameraRadius*Math.sin(this.cameraPhi)*Math.cos(this.cameraTheta);
      const y=this.cameraTarget.y+this.cameraRadius*Math.cos(this.cameraPhi);
      const z=this.cameraTarget.z+this.cameraRadius*Math.sin(this.cameraPhi)*Math.sin(this.cameraTheta);
      this.camera.position.set(x,y,z); this.camera.lookAt(this.cameraTarget);
    }
  }

  _animate(){
    requestAnimationFrame(()=>this._animate());
    const delta=Math.min(this.clock.getDelta(),0.1); const elapsed=this.clock.getElapsedTime();
    this.butterfly.update(elapsed,delta); this.particles.update(elapsed);
    if(this.petals) this.petals.update();
    if(this.currentScene==='garden') this.flowers.forEach(f=>f.update(elapsed));
    if(this.currentScene==='memories') this.frames.forEach(f=>f.update(elapsed, elapsed-this.sceneEnterTime));
    if(this.currentScene==='letter' && this.envelope) this.envelope.update(elapsed, elapsed-this.sceneEnterTime);
    if(this.pinkLight) this.pinkLight.intensity=(this.currentScene==='finale'?4.0:2.5)+Math.sin(elapsed*1.2)*0.3;
    this._updateCamera(delta);
    this.renderer.render(this.scene,this.camera);
  }
}

window.addEventListener('DOMContentLoaded',()=>{ window.__euphoria=new Euphoria(); });
if(document.readyState==='complete'||document.readyState==='interactive'){ window.__euphoria=new Euphoria(); }