// Diagrams use the same orientation as the video. Indices run left to right, then down.
const tile = (corner, star = false) => ({
  corner, star,
  label: ['Top left', 'Top right', 'Bottom right', 'Bottom left'][corner] + (star ? ' with a star' : ' without a star')
});
const paper = (cols, rows, holes) => ({
  cols, rows, holes,
  label: 'Holes at ' + holes.map(n => 'row ' + (1 + Math.floor(n / cols)) + ', column ' + (1 + n % cols)).join(' and ')
});
const cups = order => ({
  order, label: [...order].map(c => ({s:'star', m:'moon', e:'empty'})[c]).join(', ')
});
const wing = marks => ({
  marks, label: marks === 'xxx' ? 'No marks' : 'From top to bottom, ' + [...marks].map(c => ({c:'circle', t:'triangle', s:'square', x:'blank'})[c]).join(', ')
});
const boat = (shape, label) => ({shape, label});

export const pictureData = [
  {
    video: '/mirror-wing.mp4', title: 'Mirror wings', kind: 'wing',
    prompt: 'Picture a reflection across the dashed line. The choices show just the right wing.',
    questions: [
      {id:'wing_near', weight:1, text:'Which mark belongs closest to the mirror line?', options:[wing('xcx'),wing('xsx'),wing('xtx'),wing('xxx')], answer:2},
      {id:'wing_match', weight:2, text:'Which right wing completes the picture?', options:[wing('tcs'),wing('cts'),wing('stc'),wing('cst')], answer:1},
      {id:'wing_swap', weight:3, text:'Swap the square and circle on the left wing. Which reflection would you see now?', options:[wing('stc'),wing('tsc'),wing('cts'),wing('sct')], answer:0}
    ]
  },
  {
    video:'/paper-holes.mp4', title:'Paper punch', kind:'paper',
    prompt:'Watch both folds. Imagine opening the folded paper without turning it around.',
    questions:[
      {id:'paper_punch',weight:1,text:'Which square gets punched in the folded paper?',options:[0,2,3,1].map(i=>paper(2,2,[i])),answer:3},
      {id:'paper_once',weight:2,text:'Undo only the last fold by opening the paper downwards. Where are the holes?',options:[[0,6],[1,7],[1,3],[3,5]].map(h=>paper(2,4,h)),answer:1},
      {id:'paper_open',weight:3,text:'Which sheet do you see when both folds are open?',options:[[5,6,9,10],[0,1,2,3],[0,3,12,15],[1,2,13,14]].map(h=>paper(4,4,h)),answer:2}
    ]
  },
  {
    video:'/sail-shapes.mp4',title:'Build a boat',kind:'boat',
    prompt:'Follow the pieces as they slide together. Compare the outside edges, ignoring colour.',
    questions:[
      {id:'boat_base',weight:1,text:'Which piece forms the base of the boat?',options:[boat('base','Wide top, narrow bottom'),boat('flipBase','Narrow top, wide bottom'),boat('rect','Rectangle'),boat('short','Right triangle')],answer:0},
      {id:'boat_outline',weight:2,text:'Which silhouette matches the finished boat?',options:[boat('mirror','Taller sail on right'),boat('equal','Two equal sails'),boat('inverted','Wider base at bottom'),boat('whole','Taller sail on left, narrow bottom')],answer:3},
      {id:'boat_remove',weight:3,text:'Lift away the tall sail. Which picture remains?',options:[boat('left','Left sail only'),boat('right','Right sail only'),boat('base','Base alone'),boat('short','Short sail alone')],answer:1}
    ]
  },
  {
    video:'/tile-rhythm.mp4',title:'Moving marks',kind:'tile',
    prompt:'Read the numbered tiles in order. Look for the simplest repeating movement and a second pattern in the centre.',
    questions:[
      {id:'tile_four',weight:1,text:'Which tile appeared in position 4?',options:[tile(3,true),tile(0),tile(3),tile(2)],answer:2},
      {id:'tile_five',weight:2,text:'Keep both patterns going. Which tile belongs in position 5?',options:[tile(0,true),tile(0),tile(2,true),tile(1)],answer:0},
      {id:'tile_six',weight:3,text:'Imagine the sequence continuing all the way to tile 10. Which tile would you draw there?',options:[tile(1,true),tile(3),tile(0,true),tile(1)],answer:3}
    ]
  },
  {
    video:'/hidden-star.mp4',title:'Hidden star',kind:'cups',
    prompt:'The star and moon travel with their cups. A dash in the pictures means an empty cup. Read each row from left to right.',
    questions:[
      {id:'cups_first',weight:1,text:'Before the cups come down, what is the order?',options:['esm','sme','sem','mes'].map(cups),answer:2},
      {id:'cups_end',weight:2,text:'Lift all three cups after the last swap. What would you see?',options:['ems','esm','mse','sem'].map(cups),answer:0},
      {id:'cups_extra',weight:3,text:'From the final view, swap the far left and far right cups once more. What would be underneath?',options:['mes','ems','sem','sme'].map(cups),answer:3}
    ]
  }
];
