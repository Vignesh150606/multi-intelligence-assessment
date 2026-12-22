import { useEffect, useRef } from 'react';

export default function BookStack() {
  const stage = useRef(null);

  useEffect(() => {
    const host = stage.current;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const canvas = document.createElement('canvas');
    let scene, frame, disposed = false;
    let x=0, y=0, targetX=0, targetY=0;
    function draw() {
      frame = 0;
      if (!scene || disposed) return;
      x += (targetX-x)*.17;
      y += (targetY-y)*.17;
      scene.draw(Math.min(1400,Math.ceil(host.clientWidth * window.devicePixelRatio)),x,y);
      if (Math.abs(targetX-x)+Math.abs(targetY-y)>.003) frame=requestAnimationFrame(draw);
    }
    function requestDraw() {
      if (!frame) frame=requestAnimationFrame(draw);
    }
    function reset() {
      targetX=targetY=0;
      requestDraw();
    }
    function move(event) {
      if (motion.matches) return;
      const rect = host.getBoundingClientRect();
      targetX=(event.clientX-rect.left)/rect.width*2-1;
      targetY=(event.clientY-rect.top)/rect.height*2-1;
      requestDraw();
    }
    const observer=new ResizeObserver(requestDraw);
    async function load() {
      if (motion.matches || !window.WebGL2RenderingContext || navigator.connection?.saveData) return;
      const { createDesk } = await import('./deskScene');
      if (disposed || !canvas.getContext('webgl2',{alpha:true,antialias:true})) return;
      scene=createDesk(canvas);
      draw();
      host.appendChild(canvas);
      observer.observe(host);
      host.addEventListener('pointermove',move);
      host.addEventListener('pointerleave',reset);
      motion.addEventListener('change',reset);
      canvas.addEventListener('webglcontextlost',()=>canvas.remove(),{once:true});
    }
    load().catch(()=>canvas.remove());
    return () => {
      disposed=true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      host.removeEventListener('pointermove',move);
      host.removeEventListener('pointerleave',reset);
      motion.removeEventListener('change',reset);
      scene?.dispose();
      canvas.remove();
    };
  },[]);

  return <div className="book-stack" ref={stage} aria-hidden="true">
    <img src="/desk.webp" alt="" fetchPriority="high" width="1472" height="1119" />
  </div>;
}
