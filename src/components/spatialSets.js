import { scienceData } from './scienceData.js';
import { spatialData } from './spatialData.js';
import { pictureData } from './pictureData.js';

export const spatialSets = [
  {id:'science', minutes:65, title:'Science videos', description:'Explore space, geometry and the human body.', blocks:scienceData},
  {id:'models', minutes:45, title:'3D models', description:'Fold a cube, rotate blocks and navigate a maze.', blocks:spatialData},
  {id:'pictures', minutes:45, title:'Picture puzzles', description:'Reflect a wing, unfold paper and track hidden shapes. Answer with pictures.', blocks:pictureData}
];
