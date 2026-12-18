// The covers and pencil share a single perspective. Each book has its own pivot.
function Book({ color, edge, top, offset, angle, children }) {
  return <g transform={`translate(0 ${offset}) rotate(${angle} 320 215)`}>
    <path fill={edge} stroke={edge} strokeWidth="9" strokeLinejoin="round" d="M81 195L397 279 562 170V230L397 339 81 255Z"/>
    <path fill="url(#paper)" d="M397 280L554 176V227L397 331Z"/>
    {[0, 4, 9, 17, 21, 32, 35, 40].map(y =>
      <path key={y} d={`M397 ${286+y}l157 -104`} stroke="#ac94a0" opacity=".3"/>)}
    <path fill={color} d="M79 191Q65 194 65 220T80 259L396 343Q384 335 384 310T397 275Z"/>
    <path fill="url(#binding)" transform="matrix(1 .266 0 1 0 -20)" d="M79 190Q65 190 65 222T80 258H396Q372 225 397 190Z"/>
    <g transform="matrix(.88 .234 -.66 .436 244 82)">
      <rect width="360" height="250" rx="8" fill={top} stroke={top} strokeWidth="9"/>
      <rect width="360" height="250" rx="8" fill="url(#light)"/>
      <path d="M0 237H360" stroke={edge} strokeWidth="4" opacity=".25"/>
      <path d="M0 241H360" stroke="white" strokeWidth="2" opacity=".25"/>
      {children}
    </g>
    <path d="M114 204q-17 25 0 60m10 -57q-17 25 0 60M344 265q-17 25 0 60m10 -57q-17 25 0 60" fill="none" stroke="#fff" strokeWidth="4" opacity=".55"/>
  </g>;
}

export default function BookStack() {
  function tilt(event) {
    const el = event.currentTarget;
    const box = el.getBoundingClientRect();
    el.style.setProperty('--turn', (event.clientX - box.left - box.width / 2) / box.width * 24 + 'deg');
    el.style.setProperty('--lift', (box.top + box.height / 2 - event.clientY) / box.height * 20 + 'deg');
  }
  return <div className="book-stack" aria-hidden="true" onPointerMove={tilt}
    onPointerLeave={e => e.currentTarget.removeAttribute('style')}>
    <svg viewBox="0 0 640 490" fill="none">
      <defs>
        <linearGradient id="paper"><stop stopColor="#c9bed0"/><stop offset=".24" stopColor="#fff6da"/><stop offset=".89" stopColor="#fffdf3"/><stop offset="1" stopColor="#ebdacf"/></linearGradient>
        <linearGradient id="binding" x2="0" y2="1">
          <stop stopColor="white" stopOpacity=".36"/><stop offset=".22" stopColor="white" stopOpacity=".06"/>
          <stop offset=".58" stopColor="#19105f" stopOpacity=".06"/><stop offset="1" stopColor="#18105a" stopOpacity=".54"/>
        </linearGradient>
        <linearGradient id="light" x2=".9" y2=".5"><stop stopColor="white" stopOpacity=".34"/><stop offset="1" stopColor="white" stopOpacity="0"/></linearGradient>
        <filter id="blur" x="-60%" y="-100%" width="220%" height="300%"><feGaussianBlur stdDeviation="17"/></filter>
        <filter id="shade" x="-60%" y="-100%" width="220%" height="300%"><feDropShadow dx="3" dy="10" stdDeviation="6" floodColor="#1c1655" floodOpacity=".4"/></filter>
      </defs>
      <path d="M70 345L272 250 590 349 410 463Z" fill="#263080" opacity=".27" filter="url(#blur)"/>
      <g filter="url(#shade)">
        <Book color="#269f96" edge="#096966" top="#4dc5b0" offset={128} angle={-2}/>
        <Book color="#ff9e21" edge="#b74c0e" top="#ffbd40" offset={64} angle={1}/>
        <Book color="#334bd9" edge="#152b9f" top="#405df3" offset={0} angle={-3}>
          <rect x="32" y="24" width="295" height="186" rx="6" stroke="white" strokeWidth="2" opacity=".45"/>
          <g transform="translate(138 72) scale(2)" fill="white">
            <path d="M2 13Q12 13 20 20V39Q11 33 2 33Z M42 13Q32 13 24 20V39Q33 33 42 33Z"/>
            <circle cx="22" cy="9" r="6" fill="#ffcc59"/>
          </g>
        </Book>
      </g>
      <path d="M433 288l30 -22q36 2 43 67l-21 -1 -14 22q-7 -63 -38 -66" fill="#fa5a41"/>
      <path d="M433 288l30 -22q36 2 43 67l-21 -1 -14 22q-7 -63 -38 -66" fill="url(#binding)"/>
      <g transform="translate(138 178) rotate(-27)" filter="url(#shade)">
        <rect x="44" width="233" height="27" rx="3" fill="#ffae18"/>
        <path d="M44 0H274V8H44Z" fill="#ffdc55"/><path d="M44 19H272V27H44Z" fill="#e97311"/>
        <path d="M0 14L45 0 50 7 46 18 45 27Z" fill="#ffdfb6"/><path d="M0 14L45 27 46 18Z" fill="#d89051"/>
        <path d="M0 14L14 9V18Z" fill="#1e2446"/>
        <rect x="266" width="41" height="27" rx="8" fill="#ff6a6a"/><path d="M259 0H281V27H259Z" fill="#d5e0fa"/>
        <path d="M263 0V27M277 0V27" stroke="#858bb1" strokeWidth="2"/>
        <rect x="259" width="48" height="27" rx="5" fill="url(#binding)"/>
      </g>
    </svg>
  </div>;
}
