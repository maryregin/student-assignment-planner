CREATE TABLE assignments (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY, 
  student_name TEXT NOT NULL,
  title TEXT NOT NULL,
  subject TEXT NOT NULL,
  due_date DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending'
);

