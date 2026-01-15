-- Ensure Roles Exist
INSERT INTO roles (name) VALUES ('student'), ('evaluator'), ('admin') ON CONFLICT (name) DO NOTHING;

-- Insert Users
-- Admin (password: admin)
INSERT INTO users (email, password_hash, role_id) 
VALUES ('admin@example.com', '8c6976e5b5410415bde908bd4dee15dfb167a9c873fc4bb8a81f6f2ab448a918', (SELECT id FROM roles WHERE name = 'admin'))
ON CONFLICT (email) DO NOTHING;

-- Student (password: student)
INSERT INTO users (email, password_hash, role_id) 
VALUES ('student@example.com', '264c8c381bf16c982a4e59b0dd4c6f7808c51a05f64c35db42cc78a2a72875bb', (SELECT id FROM roles WHERE name = 'student'))
ON CONFLICT (email) DO NOTHING;

-- Evaluator (password: evaluator)
INSERT INTO users (email, password_hash, role_id) 
VALUES ('evaluator@example.com', '27f6343f980c4c0ab821d9c72d211d0eb76b0853825cefd80476a05e43cab27e', (SELECT id FROM roles WHERE name = 'evaluator'))
ON CONFLICT (email) DO NOTHING;
