CREATE TABLE IF NOT EXISTS spatial_attempts (
  student TEXT NOT NULL,
  set_id TEXT NOT NULL,
  score INTEGER NOT NULL CHECK (score BETWEEN 0 AND 100),
  answers TEXT NOT NULL,
  PRIMARY KEY (student, set_id)
);
