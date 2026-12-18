CREATE TABLE assessments (
    id INTEGER PRIMARY KEY,
    guest TEXT NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('Spatial', 'Linguistic', 'Musical')),
    score INTEGER NOT NULL CHECK (score BETWEEN 0 AND 100),
    UNIQUE (guest, type)
);

CREATE TABLE assessment_answers (
    assessment_id INTEGER NOT NULL REFERENCES assessments(id) ON DELETE CASCADE,
    question_id TEXT NOT NULL,
    selected_option INTEGER NOT NULL,
    is_correct INTEGER NOT NULL CHECK (is_correct IN (0, 1)),
    PRIMARY KEY (assessment_id, question_id)
);

CREATE TABLE lessons (
    id INTEGER PRIMARY KEY,
    guest TEXT NOT NULL,
    language TEXT NOT NULL CHECK (language IN ('English', 'Tamil'))
);

CREATE TABLE exam_attempts (
    id INTEGER PRIMARY KEY,
    lesson_id INTEGER NOT NULL UNIQUE REFERENCES lessons(id),
    answers TEXT NOT NULL,
    marks_obtained REAL NOT NULL CHECK (marks_obtained BETWEEN 0 AND 25),
    submitted_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
