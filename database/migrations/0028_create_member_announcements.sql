CREATE TABLE member_announcements (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  audience_type ENUM('General', 'Branch', 'Ministry') NOT NULL,
  branch_id BIGINT UNSIGNED NULL,
  ministry_id BIGINT UNSIGNED NULL,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  published_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  expires_at DATETIME NULL,
  created_by_staff_id BIGINT UNSIGNED NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_member_announcement_branch FOREIGN KEY (branch_id) REFERENCES branches (id) ON DELETE CASCADE,
  CONSTRAINT fk_member_announcement_ministry FOREIGN KEY (ministry_id) REFERENCES ministries (id) ON DELETE CASCADE,
  CONSTRAINT fk_member_announcement_creator FOREIGN KEY (created_by_staff_id) REFERENCES staff (id) ON DELETE SET NULL,
  INDEX idx_member_announcement_publish (published_at, expires_at),
  INDEX idx_member_announcement_audience (audience_type, branch_id, ministry_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE member_announcement_reads (
  announcement_id BIGINT UNSIGNED NOT NULL,
  member_id BIGINT UNSIGNED NOT NULL,
  read_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (announcement_id, member_id),
  CONSTRAINT fk_announcement_read_announcement FOREIGN KEY (announcement_id) REFERENCES member_announcements (id) ON DELETE CASCADE,
  CONSTRAINT fk_announcement_read_member FOREIGN KEY (member_id) REFERENCES members (id) ON DELETE CASCADE,
  INDEX idx_announcement_read_member (member_id, read_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
