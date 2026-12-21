CREATE TABLE volunteer_assignments (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  member_id BIGINT UNSIGNED NOT NULL,
  ministry_id BIGINT UNSIGNED NULL,
  branch_id BIGINT UNSIGNED NULL,
  role_title VARCHAR(150) NOT NULL,
  assignment_date DATE NOT NULL,
  start_time TIME NULL,
  end_time TIME NULL,
  location VARCHAR(255) NULL,
  instructions TEXT NULL,
  status ENUM('Pending', 'Accepted', 'Declined', 'Replacement Requested', 'Completed', 'Cancelled') NOT NULL DEFAULT 'Pending',
  response_note VARCHAR(500) NULL,
  responded_at DATETIME NULL,
  replacement_reason VARCHAR(500) NULL,
  replacement_requested_at DATETIME NULL,
  created_by_staff_id BIGINT UNSIGNED NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_volunteer_assignment_member FOREIGN KEY (member_id) REFERENCES members (id) ON DELETE CASCADE,
  CONSTRAINT fk_volunteer_assignment_ministry FOREIGN KEY (ministry_id) REFERENCES ministries (id) ON DELETE SET NULL,
  CONSTRAINT fk_volunteer_assignment_branch FOREIGN KEY (branch_id) REFERENCES branches (id) ON DELETE SET NULL,
  CONSTRAINT fk_volunteer_assignment_creator FOREIGN KEY (created_by_staff_id) REFERENCES staff (id) ON DELETE SET NULL,
  INDEX idx_volunteer_assignment_member_date (member_id, assignment_date),
  INDEX idx_volunteer_assignment_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE volunteer_schedule_notifications (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  assignment_id BIGINT UNSIGNED NULL,
  member_id BIGINT UNSIGNED NOT NULL,
  title VARCHAR(150) NOT NULL,
  message VARCHAR(500) NOT NULL,
  read_at DATETIME NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_volunteer_notification_assignment FOREIGN KEY (assignment_id) REFERENCES volunteer_assignments (id) ON DELETE CASCADE,
  CONSTRAINT fk_volunteer_notification_member FOREIGN KEY (member_id) REFERENCES members (id) ON DELETE CASCADE,
  INDEX idx_volunteer_notification_member_read (member_id, read_at, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TRIGGER trg_volunteer_assignment_schedule_changed
AFTER UPDATE ON volunteer_assignments
FOR EACH ROW
INSERT INTO volunteer_schedule_notifications (assignment_id, member_id, title, message)
SELECT NEW.id, NEW.member_id, 'Volunteer schedule changed',
       CONCAT('Your ', NEW.role_title, ' assignment scheduled for ', DATE_FORMAT(NEW.assignment_date, '%d %b %Y'), ' has been updated.')
WHERE NOT (OLD.assignment_date <=> NEW.assignment_date)
   OR NOT (OLD.start_time <=> NEW.start_time)
   OR NOT (OLD.end_time <=> NEW.end_time)
   OR NOT (OLD.location <=> NEW.location)
   OR NOT (OLD.branch_id <=> NEW.branch_id)
   OR NOT (OLD.role_title <=> NEW.role_title);
