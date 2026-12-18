import { renderVideo } from './render-video.mjs';

await renderVideo('cube-fold', 28, async () => {
  const T = await import('/three.module.js');
  const font = new FontFace('Outfit','url(/font)',{weight:'100 900'});
  document.fonts.add(await font.load());
  const ctx = document.querySelector('canvas').getContext('2d');
  const root = new T.Group();
  const faces = [];
  // Each hinge lives in its parent face's local coordinates.
  function tile(parent, x, y, symbol, color) {
    const hinge = new T.Group(), face = new T.Group();
    parent.add(hinge);
    hinge.position.set(x/2,y/2,0);
    hinge.add(face);
    face.position.set(x/2,y/2,0);
    faces.push({face,hinge,x,y,symbol,color});
    return face;
  }
  const front = tile(root,0,0,'★','#3455df');
  tile(front,0,1,'●','#098970');
  tile(front,0,-1,'◆','#884dcc');
  tile(front,-1,0,'♥','#de4260');
  const right = tile(front,1,0,'▲','#e57719');
  tile(right,1,0,'✚','#1673a9');
  const camera = new T.OrthographicCamera(-1,1,1,-1,.1,50);
  const light = new T.Vector3(-.4,.8,.6).normalize();
  const stages = [
    [0,'Six squares','Follow the star.','Which squares touch it?'],
    [5,'Fold the net','Four sides fold back.','Watch the triangle.'],
    [10,'Close the cube','The last square folds in.','Where did the plus go?'],
    [14,'Look around','Follow the faces as','the cube turns.'],
    [23,'Your turn','Imagine rolling the cube','one step to the right.'],
  ];
  window.draw = t => {
    const ease = (a,b) => {const v = Math.min(1,Math.max(0,(t-a)/(b-a)));return v*v*(3-2*v)};
    const fold = ease(5.4,9.8), close = ease(10.3,12.9), tilt = ease(3.7,6.7);
    for (const {hinge,x,y,symbol} of faces) {
      const angle = Math.PI/2*(symbol==='✚'?close:fold);
      hinge.rotation.set(-y*angle,x*angle,0);
    }
    const yaw = .65*tilt + Math.PI*2*ease(14.3,22.6);
    const pitch = .46*tilt;
    const target = new T.Vector3(.5*(1-fold),0,-.5*fold);
    camera.position.setFromSphericalCoords(10,Math.PI/2-pitch,yaw).add(target);
    camera.lookAt(target);
    camera.updateMatrixWorld();
    root.updateMatrixWorld();
    const scale = 166+136*ease(9,13.8);
    function project(face,x,y,z) {
      const p = new T.Vector3(x,y,z).applyMatrix4(face.matrixWorld).applyMatrix4(camera.matrixWorldInverse);
      return {x:876+p.x*scale,y:349-p.y*scale,z:p.z};
    }
    ctx.fillStyle='#eff4ff';
    ctx.fillRect(0,0,1280,720);
    const step = stages.findLastIndex(s=>t>=s[0]);
    const [,title,a,b] = stages[step];
    for(let i=0;i<5;i++) {
      ctx.fillStyle=i<=step?'#3455df':'#c9d5f6';
      ctx.beginPath();ctx.roundRect(65+i*54,211,44,8,4);ctx.fill();
    }
    ctx.fillStyle='#13264a';
    ctx.font='720 53px Outfit';
    ctx.fillText(title,64,306);
    ctx.font='440 32px Outfit';
    ctx.fillStyle='#405477';
    ctx.fillText(a,65,378);
    ctx.fillText(b,65,422);
    ctx.fillStyle='#3455df';
    ctx.fillRect(0,712,1280*t/28,8);
    ctx.save();
    ctx.translate(876,637);ctx.scale(1,.115);
    const shadow=ctx.createRadialGradient(0,0,0,0,0,280);
    shadow.addColorStop(0,'rgba(33,55,120,'+(.24*fold)+')');
    shadow.addColorStop(1,'rgba(33,55,120,0)');
    ctx.fillStyle=shadow;ctx.fillRect(-280,-280,560,560);ctx.restore();
    const layers=[];
    for(const {face,color,symbol} of faces) {
      const norm=new T.Vector3(0,0,1).transformDirection(face.matrixWorld);
      const facing=norm.clone().transformDirection(camera.matrixWorldInverse).z;
      for(let i=0;i<=6;i++) {
        const depth=(i/6-1)*.036;
        const p=project(face,0,0,depth);
        layers.push({p,depth,face,color,symbol,facing,shade:.13*(1-norm.dot(light)),i});
      }
    }
    // Orthographic projection preserves the affine transforms of the printed faces.
    for(const {p,depth,face,color,symbol,facing,shade,i} of layers.sort((a,b)=>a.p.z-b.p.z)) {
      const u=project(face,1,0,depth),v=project(face,0,-1,depth);
      ctx.save();
      ctx.setTransform((u.x-p.x)/300,(u.y-p.y)/300,(v.x-p.x)/300,(v.y-p.y)/300,p.x,p.y);
      ctx.beginPath();ctx.roundRect(-148,-148,296,296,19);
      ctx.fillStyle=i===6?color:'#223968';ctx.fill();
      if(i===6 && facing>0) {
        ctx.fillStyle='rgba(10,19,55,'+shade+')';ctx.fill();
        ctx.lineWidth=4;ctx.strokeStyle='#ffffff80';ctx.stroke();
        ctx.fillStyle='white';ctx.font='155px "Segoe UI Symbol"';
        const m=ctx.measureText(symbol);
        ctx.fillText(symbol,(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/2,(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2);
      }
      ctx.restore();
    }
    return ctx.canvas.toDataURL('image/jpeg',.96).split(',')[1];
  };
});
