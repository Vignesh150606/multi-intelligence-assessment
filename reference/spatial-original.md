# Original spatial assessment

Archived from commit 8d7e9f3 before replacing the five video activities. The original videos remain in public/video1.mp4 through public/video5.mp4. Each answer is the zero-based index in the original options array. These historical keys are preserved as provided and have not been fact-checked. The live science set uses src/components/scienceData.js.

```js
const spatialData = [
  {
    video: '/video1.mp4',
    questions: [
      { text: "What shape did the spinning cloud mostly become?", weight: 1, options: ["A flat disc with a dense middle", "A long straight line", "A cube", "A small dot"], answer: 0 },
      { text: "How did the new Sun look?", weight: 2, options: ["A bright, hot ball", "A cold, dark rock", "A thin sheet of ice", "A tiny cloud"], answer: 0 },
      { text: "Where did colder, outer planets form?", weight: 3, options: ["Far from the center", "Right in the center", "Scattered above", "Inside the Sun"], answer: 0 }
    ]
  },
  {
    video: '/video2.mp4',
    questions: [
      { text: "Why do we sometimes only see part of the Moon?", weight: 1, options: ["Sun only lights up half", "Turns off night light", "Earth blocks all sunlight", "Changes size"], answer: 0 },
      { text: "Which phase is 'first quarter'?", weight: 2, options: ["Completely dark", "Half lit, quarter through", "Completely lit", "Small sliver"], answer: 1 },
      { text: "If the Moon is full, when will it rise?", weight: 3, options: ["Sun rises", "Noon", "Sun sets", "Midnight"], answer: 2 }
    ]
  },
  {
    video: cloudflareDemo ? '/video3-cloudflare.mp4' : '/video3.mp4',
    questions: [
      { text: "What is the formula for the volume of a pyramid?", weight: 1, options: ["Area base × height", "1/2 × Area × height", "1/3 × Area × height", "Area ÷ height"], answer: 2 },
      { text: "Surface area of a square-based pyramid?", weight: 3, options: ["B² + 2BL", "B² + 4BL", "4B² + 2BL", "1/3 B² + L"], answer: 0 },
      { text: "Area of an equilateral triangle base?", weight: 3, options: ["1/2 × B × height", "(3/4) B²", "(√3/4) B²", "B²"], answer: 2 }
    ]
  },
  {
    video: '/video4.mp4',
    questions: [
      { text: "Describe a hinge joint?", weight: 1, options: ["Ball in socket", "Bones glide slightly", "Moves forward/backward", "Rotates inside ring"], answer: 2 },
      { text: "Tissue covering joint from outside?", weight: 2, options: ["Ligament", "Cartilage", "Muscle", "Tendon"], answer: 1 },
      { text: "Which pair matches joint type with example?", weight: 2, options: ["Pivot — wrist", "Ball and socket — shoulder", "Gliding — elbow", "Hinge — hip"], answer: 1 }
    ]
  },
  {
    video: '/video5.mp4',
    questions: [
      { text: "Longest bone extending hip to knee?", weight: 1, options: ["Tibia", "Femur", "Humerus", "Fibula"], answer: 1 },
      { text: "Curved bones protecting heart?", weight: 2, options: ["Vertebral column", "Sternum", "Ribs", "Pelvic girdle"], answer: 2 },
      { text: "Lateral bone of forearm?", weight: 3, options: ["Ulna", "Humerus", "Radius", "Clavicle"], answer: 2 }
    ]
  }
];
```
