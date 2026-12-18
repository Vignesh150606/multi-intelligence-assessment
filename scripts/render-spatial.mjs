import { renderVideo } from './render-video.mjs';

const films = [
  ['turn-blocks', [
    ['One solid piece', 'Two arms meet at', 'the blue block.'],
    ['From above', 'Find the longer arm.', 'Which way does it point?'],
    ['Watch the turn', 'The centre stays still.', 'Follow both arms.'],
    ['Check the ends', 'Where is the short', 'arm pointing now?'],
    ['One more turn', 'Imagine the same turn', 'again. What changes?'],
  ]],
  ['hidden-cubes', [
    ['A solid stack', 'Each block is a cube.', 'There are no gaps.'],
    ['Look around', 'Check the heights', 'of the different stacks.'],
    ['The back', 'Some cubes hide', 'behind other cubes.'],
    ['From above', 'Each visible square', 'is the top of a stack.'],
    ['Your count', 'How many cubes are', 'under those top cubes?'],
  ]],
  ['three-views', [
    ['One structure', 'The camera will move.', 'The blocks stay still.'],
    ['Front view', 'Compare the heights', 'from left to right.'],
    ['Right view', 'Watch which stacks', 'line up now.'],
    ['Top view', 'Look for a missing', 'square in the floor plan.'],
    ['Back together', 'Picture each view', 'in your mind.'],
  ]],
  ['maze-route', [
    ['Find the exit', 'Guide the orange arrow', 'to the green flag.'],
    ['Face north', 'Up on the map is north.', 'Watch the first move.'],
    ['First turn', 'Follow the arrow as', 'it changes direction.'],
    ['At the fork', 'Which way would you', 'turn from here?'],
    ['Plan the route', 'Count one step for', 'each square you enter.'],
  ]],
];

for (const [name, cues] of films) {
  await renderVideo(name, 25, async ({name, cues}) => {
    const T = await import('/three.module.js');
    const font = new FontFace('Outfit','url(/font)',{weight:'100 900'});
    document.fonts.add(await font.load());
    const ctx = document.querySelector('canvas').getContext('2d');
    const camera = new T.OrthographicCamera(-1,1,1,-1,.1,100);
    const half = Math.PI/2;
    const blue='#385de0', gold='#f39b26', teal='#129c87';
    const vector = (x,y,z) => new T.Vector3(x,y,z);
    let scale, turn, target;
    function project(x,y,z) {
      const v = vector(x,y,z).applyAxisAngle(vector(0,1,0),turn)
        .sub(target).applyMatrix4(camera.matrixWorldInverse);
      return [884+scale*v.x,348-scale*v.y,v.z];
    }
    function polygon(points, fill, border) {
      ctx.beginPath();
      for (const p of points) ctx.lineTo(p[0],p[1]);
      ctx.closePath();
      ctx.fillStyle=fill;
      ctx.fill();
      if (border) {
        ctx.strokeStyle=border;
        ctx.lineWidth=2;
        ctx.lineJoin='round';
        ctx.stroke();
      }
    }
    const surfaces=[];
    // Orthographic camera, with each exposed face shaded in world space.
    function box(x,y,z,w,h,d,color) {
      const centre=project(x,y,z);
      const point=(i,j,k)=>project(x+i*w/2,y+j*h/2,z+k*d/2);
      for (const sign of [-1,1]) {
        const sides = [
          [point(sign,0,0), [[sign,-1,-1],[sign,-1,1],[sign,1,1],[sign,1,-1]], .74],
          [point(0,0,sign), [[-1,-1,sign],[1,-1,sign],[1,1,sign],[-1,1,sign]], .88],
          [point(0,sign,0), [[-1,sign,-1],[1,sign,-1],[1,sign,1],[-1,sign,1]], 1],
        ];
        for(const [p, corners, shade] of sides) {
          if(p[2]<=centre[2]+1e-7) continue;
          surfaces.push({depth:p[2],points:corners.map(c=>point(...c)),
            fill:new T.Color(color).multiplyScalar(shade**2).getStyle()});
        }
      }
    }
    function paint() {
      surfaces.sort((a,b)=>a.depth-b.depth);
      for(const s of surfaces) polygon(s.points,s.fill,'#ffffffba');
      surfaces.length=0;
    }
    function label(text,x,y,size,weight=500,color='#152449') {
      ctx.font=weight+' '+size+'px Outfit';
      ctx.fillStyle=color;
      ctx.fillText(text,x,y);
    }
    window.draw = t => {
      const ease=(a,b)=>{
        const u=Math.min(1,Math.max(0,(t-a)/(b-a)));
        return u*u*(3-2*u);
      };
      const step=Math.floor(t/5);
      const [title,a,b]=cues[step];
      ctx.fillStyle='#eff4ff';
      ctx.fillRect(0,0,1280,720);
      for(let i=0;i<5;i++) {
        ctx.fillStyle=i<=step?'#3455df':'#c9d5f6';
        ctx.beginPath();ctx.roundRect(65+i*54,211,44,8,4);ctx.fill();
      }
      label(title,64,306,52,720);
      label(a,65,378,32,440,'#405477');
      label(b,65,422,32,440,'#405477');
      ctx.fillStyle=blue;
      ctx.fillRect(0,712,1280*t/25,8);
      let yaw=.58, pitch=.54;
      turn=0;
      target=vector(0,1.5,0);
      scale=137;
      if(name==='turn-blocks') {
        const top=ease(3,6);
        yaw*=1-top;
        pitch+=(half-pitch)*top;
        turn=-half*ease(10,14.6);
        scale=105;
        target=vector(0,.5,0);
      } else if(name==='hidden-cubes') {
        yaw+=(Math.PI-yaw)*ease(4,10)+Math.PI*ease(12,16);
        pitch+=(half-pitch)*ease(13,16);
        yaw+=.58*ease(19,22);
        pitch-=1.03*ease(19,22);
      } else if(name==='three-views') {
        yaw*=1-ease(3,5);
        yaw+=half*(ease(8,10)-ease(13,15))+.58*ease(18,21);
        pitch*=1-ease(3,5);
        pitch+=half*ease(12,14)-(half-.54)*ease(18,21);
      } else {
        yaw=0;
        pitch=.91+(half-.91)*ease(1.5,5);
        scale=79;
        target=vector(0,0,0);
      }
      camera.position.setFromSphericalCoords(20,half-pitch,yaw);
      camera.up.set(-Math.sin(yaw)*Math.sin(pitch),Math.cos(pitch),-Math.cos(yaw)*Math.sin(pitch));
      camera.lookAt(0,0,0);
      camera.updateMatrixWorld();
      if(name==='maze-route') {
        const map=['#######','#.#...#','#.#.#.#','#...#.#','#.#.###','#.#...#','#######'];
        for(let row=0;row<7;row++) for(let col=0;col<7;col++) {
          const wall=map[row][col]==='#';
          const height=wall ? .51 : .045;
          box(col-3,height/2,row-3,1,height,1,wall?'#4562bf':'#d6e3ff');
        }
        paint();
        const flag=project(2,.1,-2);
        ctx.fillStyle='#123a50';
        ctx.fillRect(flag[0]-13,flag[1]-24,5,50);
        polygon([[flag[0]-8,flag[1]-24],[flag[0]+25,flag[1]-10],[flag[0]-8,flag[1]+3]],'#00765e');
        const north=2*ease(5,9),east=2*ease(11,14.5);
        const path=[[-2,2],[-2,2-north],[-2+east,2-north]];
        ctx.beginPath();
        for(const [x,z] of path) {
          const [u,v]=project(x,.08,z);
          ctx.lineTo(u,v);
        }
        ctx.strokeStyle='#df7722';ctx.lineWidth=8;ctx.stroke();
        const angle=half*ease(10,11);
        polygon([[0,-.36],[.3,.28],[0,.14],[-.3,.28]].map(([x,z])=>
          project(-2+east+x*Math.cos(angle)-z*Math.sin(angle),.09,2-north+z*Math.cos(angle)+x*Math.sin(angle))
        ),'#ff921d','#883710');
        label('N',873,49,30,700);
      } else if(name==='turn-blocks') {
        box(0,.5,0,1,1,1,blue);
        box(0,.5,-1,1,1,1,teal);
        for(const x of [1,2]) box(x,.5,0,1,1,1,gold);
        paint();
        const pivot=project(0,1,0);
        ctx.beginPath();ctx.arc(pivot[0],pivot[1],10,0,Math.PI*2);ctx.fillStyle='white';ctx.fill();
      } else {
        const rows=name==='hidden-cubes'?[[3,2,1],[1,2,1]]:[[1,3,0],[2,1,1]];
        rows.forEach((row,z)=>row.forEach((height,x)=>{
          for(let y=0;y<height;y++) box(x-1,y+.5,z-.5,1,1,1,[blue,teal,gold][y]);
        }));
        paint();
      }
      return ctx.canvas.toDataURL('image/jpeg',.96).split(',')[1];
    };
  }, {name,cues});
}
