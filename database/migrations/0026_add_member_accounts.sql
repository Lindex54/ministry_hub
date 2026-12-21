ALTER TABLE users
  ADD COLUMN member_id BIGINT UNSIGNED NULL UNIQUE AFTER staff_id,
  ADD CONSTRAINT fk_users_member FOREIGN KEY (member_id) REFERENCES members (id) ON DELETE SET NULL;

INSERT INTO roles (name, description)
SELECT 'Member', 'Personal access to the ordinary church member portal.'
WHERE NOT EXISTS (SELECT 1 FROM roles WHERE name = 'Member');
