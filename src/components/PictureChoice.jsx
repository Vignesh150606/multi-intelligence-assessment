const blue = '#3958db';
const teal = '#078878';

function Star({x,y}) {
  return <path transform={`translate(${x} ${y})`} fill="#efa023" d="M0 -16L4 -5L16 -5L7 3L10 15L0 8L-10 15L-7 3L-16 -5L-4 -5Z"/>;
}

function Boat({shape}) {
  const hull = <path d="M-240 90H240L145 190H-145Z"/>;
  const small = <path d="M0 -80L145 90H0Z"/>;
  if (['base','rect','flipBase','short'].includes(shape)) {
    return <g transform="translate(80 55) scale(.28)">
      {shape === 'rect' && <rect x="-240" y="-50" width="480" height="100"/>}
      {shape === 'short' && small}
      {shape === 'base' && <g transform="translate(0 -140)">{hull}</g>}
      {shape === 'flipBase' && <g transform="scale(1 -1) translate(0 -140)">{hull}</g>}
    </g>;
  }
  return <g transform={`translate(80 54) scale(${shape === 'mirror' ? -.25 : .25} .25)`}>
    {shape === 'inverted' ? <path d="M-165 90H165L240 190H-240Z"/> : hull}
    {shape !== 'right' && <path d="M0 -190L-175 90H0Z"/>}
    {shape !== 'left' && (shape === 'equal' ? <path d="M0 -190L175 90H0Z"/> : small)}
  </g>;
}

export default function PictureChoice({kind, option}) {
  const {cols, rows, holes, corner, star, order, marks} = option;
  const size = rows ? 96 / rows : 0;
  return <svg className="picture-choice" viewBox="0 0 160 108" role="img" aria-label={option.label} fill="#17284e">
    {kind === 'wing' && <g transform="translate(30 0)">
      <path d="M14 1V107" stroke="#152449" strokeWidth="2" strokeDasharray="5 4"/>
      <g transform="translate(17 54) scale(.2)">
        <path d="M8 -93L210 -260L336 -190L273 0L318 153L181 247L8 92Z" fill="#c8dbff"/>
        {[[231,-143],[87,-45],[205,117]].map(([x,y],i)=><g key={i} transform={`translate(${x} ${y})`}>
          {marks[i]==='c' && <circle r="34" fill={blue}/>}
          {marks[i]==='t' && <path d="M0 -34L34 34H-34Z" fill="#df495a"/>}
          {marks[i]==='s' && <rect x="-34" y="-34" width="68" height="68" fill={teal}/>}
        </g>)}
      </g>
    </g>}
    {kind === 'paper' && Array.from({length:cols*rows},(_,i)=>
      <g key={i} transform={`translate(${80 + (i%cols-cols/2)*size} ${6+Math.floor(i/cols)*size})`}>
        <rect width={size} height={size} fill="#ffedc6" stroke="#bc822b"/>
        {holes.includes(i) && <circle cx={size/2} cy={size/2} r={size*.26}/>}
      </g>)}
    {kind === 'boat' && <Boat shape={option.shape}/>}
    {kind === 'tile' && <>
      <rect x="33" y="7" width="94" height="94" rx="9" fill="white" stroke="#9badd9" strokeWidth="2"/>
      <circle cx={[53,107,107,53][corner]} cy={[27,27,81,81][corner]} r="10" fill={blue}/>
      {star && <Star x={80} y={54}/>}
    </>}
    {kind === 'cups' && [...order].map((mark,i)=><g key={i} transform={`translate(${i*52+28} 54)`}>
      {mark==='s' && <Star x={0} y={0}/>}
      {mark==='m' && <path d="M6 -16A17 17 0 1 0 16 7A15 15 0 0 1 6 -16" fill={teal}/>}
      {mark==='e' && <rect x="-10" y="-2" width="20" height="4"/>}
    </g>)}
  </svg>;
}
