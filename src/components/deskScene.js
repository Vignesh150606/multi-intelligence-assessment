import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const blue = '#3256ea', navy = '#212e56', mango = '#ffac15', coral = '#ff5648', mint = '#17bc9e';

function group(parent,x=0,y=0,z=0) {
  const obj = new T.Group();
  parent.add(obj);
  obj.position.set(x,y,z);
  return obj;
}
function mesh(parent,geometry,color,x=0,y=0,z=0) {
  const obj = new T.Mesh(geometry, new T.MeshStandardMaterial({color,roughness:.46}));
  obj.position.set(x,y,z);
  obj.castShadow = obj.receiveShadow = true;
  parent.add(obj);
  return obj;
}
function box(parent,color,w,h,d,r,...position) {
  return mesh(parent,new RoundedBoxGeometry(w,h,d,4,r),color,...position);
}

function puzzle(parent) {
  const g = group(parent);
  const colors = [navy,coral,blue,mint,mint,mango,mango,blue];
  for(let i=0;i<8;i++) {
    const xyz = [1,2,4].map(bit => i&bit ? .354 : -.354);
    box(g,colors[i],.697,.697,.697,.104,...xyz);
  }
  g.rotation.set(.43,-.62,-.28);
  return g;
}

function letter(parent) {
  const g = group(parent);
  const shape = new T.Shape();
  shape.moveTo(-.68,-.68);
  for (const [x,y] of [[-.22,.65],[.22,.65],[.68,-.68],[.33,-.68],[.23,-.38],[-.23,-.38],[-.33,-.68]]) shape.lineTo(x,y);
  shape.closePath();
  const hole = new T.Path();
  hole.moveTo(-.22,-.14);
  hole.lineTo(.22,-.14);
  hole.lineTo(0,.42);
  hole.closePath();
  shape.holes.push(hole);
  mesh(g,new T.ExtrudeGeometry(shape,{depth:.3,bevelThickness:.058,bevelSize:.045,bevelSegments:8}),coral,0,0,-.15);
  g.rotation.set(-.11,.42,.22);
  return g;
}

function headphones(parent) {
  const g=group(parent);
  for(const [radius,h,d,color] of [[.87,.15,.41,mango],[.752,.11,.34,navy]]) {
    const band = new T.BoxGeometry(2.85,h,d,80,1,2);
    const p = band.attributes.position;
    for(let i=0;i<p.count;i++) {
      const a = p.getX(i)*1.27, r = radius+p.getY(i);
      p.setXYZ(i,Math.sin(a)*r,Math.cos(a)*r+.09,p.getZ(i));
    }
    band.computeVertexNormals();
    mesh(g,band,color);
  }
  for (const side of [-1,1]) {
    const ear=group(g,side*.79,-.42);
    ear.rotation.z=-side*.27;
    box(ear,'#ffce55',.15,.55,.26,.044,0,.33,0);
    box(ear,mango,.37,.89,.81,.18,0,0,0);
    box(ear,navy,.32,.94,.83,.155,-side*.285,0,0);
    box(ear,'#435077',.041,.86,.76,.02,-side*.143,0,0);
    const cap=mesh(ear,new T.CylinderGeometry(.29,.29,.06,48),'#ffd161',side*.187,0,0);
    cap.rotation.z=Math.PI/2;
    const rim=mesh(ear,new T.TorusGeometry(.255,.014,12,48),'#ea8818',side*.219,0,0);
    rim.rotation.y=Math.PI/2;
  }
  g.rotation.set(.15,-.55,-.34);
  return g;
}

// A smooth arch along each page, with extra lift near the binding.
function book(parent) {
  const g=group(parent,0,-1.76);
  g.rotation.set(.49,-.21,-.05);
  for(const side of [-1,1]) {
    const half=group(g);
    half.scale.x=side;
    function leaf(width,depth,y,h,color,bend,r) {
      const geometry=new T.BoxGeometry(width,h,depth,55,1,4);
      const p=geometry.attributes.position;
      for(let i=0;i<p.count;i++) {
        const t=p.getX(i)/width+.5;
        const z=p.getZ(i);
        const arc=bend*(Math.sin(Math.PI*t)*.61+Math.sin(Math.PI*t/2)*.39);
        const corner=Math.max(0,Math.abs(z)-depth*.39);
        const x=width*t-r*corner*corner*t**18;
        p.setXYZ(i,x,p.getY(i)+.42*t+arc,z);
      }
      geometry.computeVertexNormals();
      return mesh(half,geometry,color,0,y);
    }
    leaf(3.07,3.32,0,.16,blue,.09,1.35);
    leaf(2.97,3.12,.115,.065,'#acbbf8',.09,.98);
    for(let j=0;j<10;j++) {
      leaf(2.91-j*.014,3.04,.164+j*.034,.035,j%3===0?'#f8dcb4':'#fff2d6',.11+j*.026,.92);
    }
    for(let j=0;j<3;j++) {
      leaf(2.71-j*.135,3.04,.51+j*.021,.027,'#fffbef',.43+j*.144,.9);
    }
    for(let i=0;i<6;i++) {
      const line=leaf(i===5?1.36:1.76,.037,.582,.007,'#b7c4df',0,0);
      const pos=line.geometry.attributes.position;
      for(let j=0;j<pos.count;j++) {
        const x=pos.getX(j)+.34,t=x/2.44;
        pos.setXY(j,x,.42*t+.718*(.61*Math.sin(Math.PI*t)+.39*Math.sin(Math.PI*t/2)));
      }
      line.geometry.computeVertexNormals();
      line.position.z=-.8+i*.28;
      line.castShadow=false;
    }
  }
  const spine=mesh(g,new T.CylinderGeometry(.225,.225,3.34,40),blue,0,.09,0);
  spine.rotation.x=Math.PI/2;
  const ribbon=new T.PlaneGeometry(.32,1,10,40);
  const p=ribbon.attributes.position;
  for(let i=0;i<p.count;i++){
    const t=.5-p.getY(i),x=p.getX(i);
    const notch=(1-Math.abs(x)/.16)*.15*t**12;
    p.setXYZ(i,x+.48+.13*t,1.22-1.22*t*t+notch,1.12+.85*t+.26*Math.sin(3*t));
  }
  ribbon.computeVertexNormals();
  mesh(g,ribbon,coral).material.side=T.DoubleSide;
  return g;
}

function note(parent) {
  const g=group(parent,3.02,2.12);
  mesh(g,new T.SphereGeometry(.17,32,20),mint,0,-.2).scale.set(1.25,.91,.8);
  box(g,mint,.115,.68,.125,.055,.145,.1);
  box(g,mint,.39,.14,.15,.05,.28,.39).rotation.z=-.18;
  g.rotation.z=-.25;
}

export function createDesk(canvas,subject) {
  const renderer = new T.WebGLRenderer({ canvas, alpha:true, antialias:true, preserveDrawingBuffer:!!subject });
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFShadowMap;
  const scene=new T.Scene();
  const aspect=subject?1:1.315;
  const h=subject?1.37:3.09;
  const camera=new T.OrthographicCamera(-h*aspect,h*aspect,h,-h,.1,40);
  camera.position.z=12;
  scene.add(new T.HemisphereLight(0xfffaff,0xc9d5ff,1.66));
  const light=new T.DirectionalLight(0xfff2df,2.05);
  light.position.set(-4,7,5);
  light.castShadow=true;
  Object.assign(light.shadow.camera,{left:-4,right:4,top:4,bottom:-4,near:.1,far:20});
  light.shadow.mapSize.set(1024,1024);
  light.shadow.normalBias=.016;
  light.shadow.radius=5;
  scene.add(light);
  const rim=new T.DirectionalLight(0xe1efff,2.35);
  rim.position.set(3,4,-4);
  scene.add(rim);
  const root=group(scene);
  if(subject) {
    const obj=({Spatial:puzzle,Linguistic:letter,Musical:headphones})[subject](root);
    if(subject==='Linguistic') obj.scale.setScalar(1.32);
  } else {
    book(root);
    puzzle(root).position.set(-.3,1.55,-.35);
    letter(root).position.set(-2.23,1.18,.05);
    const phones=headphones(root);
    phones.position.set(1.92,1.16,.05);
    phones.scale.setScalar(.92);
    note(root);
    for(const [x,y,r,color] of [[-2.84,2.18,.114,mango],[-1.47,2.08,.085,blue],[.99,2.03,.12,coral],[-3.1,.08,.1,mint]]) {
      mesh(root,new T.SphereGeometry(r,24,16),color,x,y);
    }
  }
  let width=0;
  return {
    draw(size,x=0,y=0) {
      if(size!==width) {
        width=size;
        renderer.setSize(width,Math.round(width/aspect),false);
      }
      root.rotation.set(y*.15,x*.28,-x*.025);
      renderer.render(scene,camera);
    },
    dispose() {
      scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});
      light.shadow.dispose();
      renderer.dispose();
    }
  };
}
