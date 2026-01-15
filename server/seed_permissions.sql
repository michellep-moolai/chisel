-- 0. Ensure Roles Exist
INSERT INTO roles (name) VALUES ('student'), ('evaluator'), ('super_evaluator'), ('admin') ON CONFLICT (name) DO NOTHING;

-- CLEANUP: Remove all existing role permissions to ensure a clean state
TRUNCATE TABLE role_permissions CASCADE;

-- 1. Insert permissions
INSERT INTO permissions (name, description) VALUES
('access_student_portal', 'Access to student portal'),
('access_evaluator_portal', 'Access to evaluator portal'),
('access_admin_portal', 'Access to admin portal'),
('manage_users', 'Create and manage users'),
('manage_evaluators', 'Create and manage evaluators'),
('manage_students', 'Manage student accounts'),
('manage_batches', 'Manage student batches'),
('manage_evaluations', 'Create and manage evaluations (grading)'),
('take_tests', 'Can take tests'),
('view_own_results', 'Can view own results'),
('view_all_evaluations', 'Can view all evaluations')
ON CONFLICT (name) DO NOTHING;

-- 2. Assign permissions to roles

-- Student
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r, permissions p 
WHERE r.name = 'student' AND p.name IN ('access_student_portal', 'take_tests', 'view_own_results')
ON CONFLICT DO NOTHING;

-- Regular Evaluator (Can only grade and view content)
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r, permissions p 
WHERE r.name = 'evaluator' AND p.name IN ('access_evaluator_portal', 'manage_evaluations')
ON CONFLICT DO NOTHING;

-- Super Evaluator (Can manage everything in Evaluator Portal)
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r, permissions p 
WHERE r.name = 'super_evaluator' AND p.name IN (
    'access_evaluator_portal', 
    'manage_evaluations', 
    'manage_evaluators', 
    'manage_students', 
    'manage_batches'
)
ON CONFLICT DO NOTHING;

-- Admin
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r, permissions p 
WHERE r.name = 'admin' AND p.name IN ('access_admin_portal', 'manage_users', 'view_all_evaluations')
ON CONFLICT DO NOTHING;

-- 3. Update the default evaluator user to be a Super Evaluator
UPDATE users SET role_id = (SELECT id FROM roles WHERE name = 'super_evaluator') WHERE email = 'evaluator@example.com';
