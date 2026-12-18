export const spatialData = [
  {
    video: '/cube-fold.mp4',
    title: 'Fold a cube',
    prompt: 'Watch the six squares fold together. You can pause or replay the video. Use the symbols to track the faces.',
    questions: [
      { id: 'cube_edge', text: 'Before folding, which square shares the top edge of the star square?', weight: 1, options: ['♥ Heart', '● Circle', '▲ Triangle', '◆ Diamond'], answer: 1 },
      { id: 'cube_opposite', text: 'Once the cube is closed, which symbol is on the face opposite the star?', weight: 2, options: ['▲ Triangle', '◆ Diamond', '✚ Plus', '● Circle'], answer: 2 },
      { id: 'cube_roll', text: 'Start from the last view. Roll the cube a quarter turn so the triangle is on the bottom. Which symbol is now on top?', weight: 3, options: ['★ Star', '● Circle', '✚ Plus', '♥ Heart'], answer: 3 }
    ]
  },
  {
    video: '/turn-blocks.mp4',
    title: 'Rotate the blocks',
    prompt: 'Use the white dot as the centre. Track the long and short arms from above.',
    questions: [
      { id: 'turn_start', text: 'In the first view from above, before the turn, which way does the long arm point?', weight: 1, options: ['Up', 'Down', 'Left', 'Right'], answer: 3 },
      { id: 'turn_direction', text: 'How does the whole piece move between the two overhead views?', weight: 2, options: ['A quarter turn clockwise', 'A quarter turn anticlockwise', 'A half turn', 'A full turn'], answer: 0 },
      { id: 'turn_predict', text: 'From the final view, repeat the same turn once. Where will the short arm point?', weight: 3, options: ['Up', 'Down', 'Left', 'Right'], answer: 1 }
    ]
  },
  {
    video: '/hidden-cubes.mp4',
    title: 'Count the hidden cubes',
    prompt: 'The cubes are all the same size. Each stack is solid from the floor to the top.',
    questions: [
      { id: 'count_base', text: 'How many cubes touch the floor?', weight: 1, options: ['3', '4', '6', '8'], answer: 2 },
      { id: 'count_total', text: 'How many cubes are in the whole structure, including the ones you cannot see from the front?', weight: 2, options: ['8', '10', '11', '12'], answer: 1 },
      { id: 'count_remove', text: 'Lift off just the top cube of every stack at the same time. How many cubes remain?', weight: 3, options: ['3', '5', '6', '4'], answer: 3 }
    ]
  },
  {
    video: '/three-views.mp4',
    title: 'Match the views',
    prompt: 'The camera moves around one structure. Look at the outline in each view.',
    questions: [
      { id: 'views_front', text: 'In the front view, which column is tallest?', weight: 1, options: ['Left', 'Middle', 'Right', 'All are equal'], answer: 1 },
      { id: 'views_side', text: 'In the right view, how high are the two columns from left to right?', weight: 2, options: ['3 then 2', '2 then 1', '2 then 3', '1 then 3'], answer: 2 },
      { id: 'views_fill', text: 'Imagine filling the empty corner of the top view with one cube on the floor. Which outline changes?', weight: 3, options: ['Only the top', 'Only the front', 'Only the right', 'All three'], answer: 0 }
    ]
  },
  {
    video: '/maze-route.mp4',
    title: 'Navigate the maze',
    prompt: 'The orange arrow shows your position and direction. Move one square at a time, never diagonally. The green flag is the goal.',
    questions: [
      { id: 'maze_heading', text: 'North is up. Which direction does the arrow face when it stops at the fork?', weight: 1, options: ['North', 'South', 'East', 'West'], answer: 2 },
      { id: 'maze_turn', text: 'Imagine facing the same way as the stopped arrow. Which move starts the shortest route to the flag?', weight: 2, options: ['Go straight', 'Turn right', 'Turn around', 'Turn left'], answer: 3 },
      { id: 'maze_steps', text: 'Starting at the fork, how many steps does the shortest route to the flag take? Count each square you enter, including the flag.', weight: 3, options: ['4', '5', '6', '8'], answer: 0 }
    ]
  }
];
