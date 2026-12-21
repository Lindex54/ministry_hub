ALTER TABLE event_attendees
  ADD COLUMN rsvp_status ENUM('Registered', 'Declined') NOT NULL DEFAULT 'Registered',
  ADD COLUMN attendance_confirmation ENUM('Confirmed', 'Unable') NULL,
  ADD COLUMN reminder_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  ADD COLUMN responded_at DATETIME NULL,
  ADD COLUMN updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP;

CREATE TABLE member_care_requests (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  member_id BIGINT UNSIGNED NOT NULL,
  request_type ENUM('Prayer', 'Counselling', 'Visit') NOT NULL,
  message TEXT NOT NULL,
  visibility ENUM('Private', 'Prayer Team') NOT NULL DEFAULT 'Private',
  preferred_contact VARCHAR(50) NULL,
  preferred_date DATE NULL,
  status ENUM('Submitted', 'Under Review', 'Scheduled', 'Completed', 'Closed') NOT NULL DEFAULT 'Submitted',
  confidential_staff_notes TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_member_care_request_member FOREIGN KEY (member_id) REFERENCES members (id) ON DELETE CASCADE,
  INDEX idx_member_care_request_member (member_id, created_at),
  INDEX idx_member_care_request_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE member_giving_transactions (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  member_id BIGINT UNSIGNED NOT NULL,
  transaction_date DATE NOT NULL,
  amount DECIMAL(12,2) NOT NULL,
  fund VARCHAR(150) NOT NULL,
  payment_method VARCHAR(100) NULL,
  reference VARCHAR(150) NULL,
  receipt_number VARCHAR(100) NULL,
  status ENUM('Pending', 'Confirmed', 'Failed') NOT NULL DEFAULT 'Confirmed',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_member_giving_transaction_member FOREIGN KEY (member_id) REFERENCES members (id) ON DELETE CASCADE,
  UNIQUE KEY uq_member_giving_receipt (receipt_number),
  INDEX idx_member_giving_transaction_member_date (member_id, transaction_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE member_giving_pledges (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  member_id BIGINT UNSIGNED NOT NULL,
  fund VARCHAR(150) NOT NULL,
  pledged_amount DECIMAL(12,2) NOT NULL,
  amount_paid DECIMAL(12,2) NOT NULL DEFAULT 0,
  start_date DATE NULL,
  due_date DATE NULL,
  status ENUM('Active', 'Completed', 'Cancelled') NOT NULL DEFAULT 'Active',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_member_giving_pledge_member FOREIGN KEY (member_id) REFERENCES members (id) ON DELETE CASCADE,
  INDEX idx_member_giving_pledge_member (member_id, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
