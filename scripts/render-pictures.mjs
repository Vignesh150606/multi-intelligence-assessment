import { renderVideo } from './render-video.mjs';

const films = [
  ['mirror-wing', 'Mirror wings', [
    ['Watch the left wing', 'take shape.'], ['Find the dashed', 'mirror line.'],
    ['Imagine folding left', 'over right.'], ['Which marks land', 'next to the line?'],
  ]],
  ['paper-holes', 'Paper punch', [
    ['The paper has', 'sixteen squares.'], ['Fold the left half', 'over the right.'],
    ['Fold the bottom', 'half up.'], ['Punch through all', 'four layers.'],
  ]],
  ['sail-shapes', 'Build a boat', [
    ['Three pieces will', 'make one picture.'], ['Place the hull', 'below the sails.'],
    ['Slide the tall sail', 'into place.'], ['Imagine the outline', 'without the seams.'],
  ]],
  ['tile-rhythm', 'Moving marks', [
    ['Follow the dot', 'around the corners.'], ['Watch the middle', 'of each tile too.'],
    ['Two patterns run', 'at the same time.'], ['Picture the next', 'two tiles.'],
  ]],
  ['hidden-star', 'Hidden star', [
    ['Remember the star', 'and the moon.'], ['Three cups cover', 'the shapes.'],
    ['Watch the cups', 'swap places.'], ['Track one last swap.', 'Where is each shape?'],
  ]],
];

for (const [name, title, cues] of films) {
  await renderVideo(name, 20, async ({name,title,cues}) => {
    const font = new FontFace('Outfit','url(/font)',{weight:'100 900'});
    document.fonts.add(await font.load());
    const c=document.querySelector('canvas').getContext('2d');
    const ink='#152449', blue='#3958db', red='#df495a', gold='#efa023', teal='#078878';
    function panel(x,y,w,h,color,r=12,stroke) {
      c.beginPath(); c.roundRect(x,y,w,h,r); c.fillStyle=color; c.fill();
      if(stroke){c.strokeStyle=stroke;c.lineWidth=3;c.stroke();}
    }
    function poly(points,color) {
      c.beginPath();
      for(const [x,y] of points)c.lineTo(x,y);
      c.closePath();c.fillStyle=color;c.fill();
    }
    function dot(x,y,r,color) {
      c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
    }
    function label(text,x,y,size,weight=500,color=ink) {
      c.fillStyle=color;c.font=weight+' '+size+'px Outfit';c.fillText(text,x,y);
    }
    function mark(type,x,y,r) {
      if(type===0) dot(x,y,r,blue);
      if(type===1) poly([[x,y-r],[x+r,y+r],[x-r,y+r]],red);
      if(type===2) panel(x-r,y-r,2*r,2*r,teal,6);
      if(type===3) poly(Array.from({length:10},(_,i)=>{
        const a=i*Math.PI/5, k=i%2?r*.47:r;
        return [x+k*Math.sin(a),y-k*Math.cos(a)];
      }),gold);
    }
    window.draw=t=>{
      function ease(start,end) {
        const u=Math.max(0,Math.min(1,(t-start)/(end-start)));
        return u*u*(3-2*u);
      }
      c.fillStyle='#eff4ff';c.fillRect(0,0,1280,720);
      const step=Math.floor(t/5);
      for(let i=0;i<4;i++)panel(62+i*58,213,48,9,i<=step?blue:'#c7d4fa',5);
      label(title,60,304,52,720);
      cues[step].forEach((line,i)=>label(line,62,380+44*i,34,450,'#384c72'));
      panel(0,712,1280*t/20,8,blue,0);
      c.save();c.translate(865,355);
      if(name==='mirror-wing') {
        for(const side of [-1,1]){
          c.save();c.scale(side,1);
          poly([[8,-93],[210,-260],[336,-190],[273,0],[318,153],[181,247],[8,92]],side===1?'#dce6fb':'#c8dbff');
          poly([[8,-93],[210,-260],[157,-19],[8,0]],side===1?'#ceddf6':'#adc6fa');
          poly([[8,0],[157,-19],[181,247],[8,92]],side===1?'#e4edff':'#bdd1fa');
          c.restore();
        }
        c.setLineDash([13,10]);c.strokeStyle=ink;c.lineWidth=5;c.beginPath();c.moveTo(0,-285);c.lineTo(0,285);c.stroke();c.setLineDash([]);
        [[-231,-143],[-87,-45],[-205,117]].forEach(([x,y],i)=>mark(i,x,y,34*ease(i,i+.9)));
        for(const y of [-143,-45,117]){
          c.fillStyle='#5872aa';c.globalAlpha=.45*ease(5,6)*(1-ease(9,10));
          c.fillRect(-320,y-1,640,3);c.globalAlpha=1;
        }
        label('?',158,31,95,650,'#5872aa');
      } else if(name==='paper-holes') {
        const foldX=Math.cos(Math.PI*ease(5,8.8));
        const foldY=Math.cos(Math.PI*ease(10,13.8));
        for(const left of [false,true])for(const lower of [false,true]){
          c.save(); c.scale(left?foldX:1,lower?foldY:1);
          for(let i=0;i<2;i++)for(let j=0;j<2;j++){
            panel((left?i-2:i)*130,(lower?j:j-2)*130,130,130,
              lower&&t>10?'#ffe4aa':left&&t>5?'#ffecc7':'#fffaf0',2,'#b97b21');
          }
          c.restore();
        }
        const punch=ease(15,16.3);
        dot(195,-195,36*punch,ink);
        if(t>14) {
          c.strokeStyle=red;c.lineWidth=5;c.beginPath();c.arc(195,-195,48+12*(1-punch),0,Math.PI*2);c.stroke();
        }
      } else if(name==='sail-shapes') {
        const hull=100*(1-ease(5,8)), sail=117*(1-ease(10,13)), small=113*(1-ease(7,10));
        c.translate(0,-15);
        poly([[-240,90+hull],[240,90+hull],[145,190+hull],[-145,190+hull]],blue);
        poly([[-sail,-190],[-sail,90],[-175-sail,90]],teal);
        poly([[small,-80],[small+145,90],[small,90]],gold);
        if(t>=15){
          c.globalAlpha=.6*ease(15,17);
          panel(-332,-252,664,510,'#eff4ff',24);c.globalAlpha=1;
        }
      } else if(name==='tile-rhythm') {
        const corners=[[-1,-1],[1,-1],[1,1],[-1,1]];
        for(let i=0;i<6;i++){
          const x=(i%3-1)*227,y=i<3?-117:117;
          panel(x-100,y-100,200,200,'white',20,'#cad7f6');
          label(String(i+1),x-8,y+124,22,600);
          if(i<4){
            const u=ease(i*3+1,i*3+2);
            dot(x+corners[i][0]*58,y+corners[i][1]*58,22*u,blue);
            if(i%2===0) mark(3,x,y,32*u);
          }else if(t>13)label('?',x-14,y+18,55,600,teal);
        }
      } else {
        const first=ease(10,13.7), last=ease(15,18.7);
        const travel=[first+last,1-first,2-last];
        const positions=travel.map(i=>(i-1)*235);
        const arcs=[-105*(Math.sin(first*Math.PI)+Math.sin(last*Math.PI)),105*Math.sin(first*Math.PI),105*Math.sin(last*Math.PI)];
        for(let i=0;i<3;i++){
          const x=positions[i],y=arcs[i];
          if(i===0)mark(3,x,y,60);
          if(i===2){dot(x,y,48,teal);dot(x+21,y-12,40,'#eff4ff');}
          label(['Left','Middle','Right'][i],(i-1)*235-40,244,30,550);
        }
        for(let i=0;i<3;i++){
          c.save();c.translate(positions[i],arcs[i]-185*(1-ease(5,8.4)));
          const shade=c.createLinearGradient(-87,0,87,0);
          shade.addColorStop(0,'#3046ac');shade.addColorStop(.45,'#617ffb');shade.addColorStop(1,'#263b95');
          poly([[-58,-75],[58,-75],[87,79],[-87,79]],shade);
          panel(-94,69,188,23,'#243b95',10);
          c.fillStyle='#869cf8';c.beginPath();c.ellipse(0,-75,58,13,0,0,Math.PI*2);c.fill();
          c.restore();
        }
      }
      c.restore();
      return c.canvas.toDataURL('image/jpeg',.96).split(',')[1];
    };
  }, {name,title,cues});
}
