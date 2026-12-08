CREATE TABLE IF NOT EXISTS seat_incidents (
    id INT AUTO_INCREMENT PRIMARY KEY,
    seat_id INT NULL COMMENT 'Ghế đầu tiên, giữ lại để tương thích dữ liệu cũ',
    cinema_hall_id INT NOT NULL,
    scope ENUM('Seat', 'Hall') NOT NULL DEFAULT 'Seat',
    reported_by INT NOT NULL,
    issue_type VARCHAR(50) NOT NULL,
    description TEXT NOT NULL,
    status ENUM('Pending', 'Confirmed', 'Rejected', 'Resolved') NOT NULL DEFAULT 'Pending',
    admin_note TEXT NULL,
    reviewed_by INT NULL,
    reviewed_at DATETIME NULL,
    resolved_by INT NULL,
    resolved_at DATETIME NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_seat_incident_seat FOREIGN KEY (seat_id) REFERENCES seats(id) ON DELETE RESTRICT,
    CONSTRAINT fk_seat_incident_hall FOREIGN KEY (cinema_hall_id) REFERENCES cinema_halls(id) ON DELETE RESTRICT,
    CONSTRAINT fk_seat_incident_reporter FOREIGN KEY (reported_by) REFERENCES users(id) ON DELETE RESTRICT,
    CONSTRAINT fk_seat_incident_reviewer FOREIGN KEY (reviewed_by) REFERENCES users(id) ON DELETE SET NULL,
    CONSTRAINT fk_seat_incident_resolver FOREIGN KEY (resolved_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_seat_incident_status (status, created_at),
    INDEX idx_seat_incident_seat (seat_id),
    INDEX idx_seat_incident_hall (cinema_hall_id),
    INDEX idx_seat_incident_reporter (reported_by)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS seat_incident_seats (
    incident_id INT NOT NULL,
    seat_id INT NOT NULL,
    previous_status ENUM('Active', 'Broken', 'Inactive') NOT NULL DEFAULT 'Active',
    PRIMARY KEY (incident_id, seat_id),
    CONSTRAINT fk_incident_seats_incident FOREIGN KEY (incident_id) REFERENCES seat_incidents(id) ON DELETE CASCADE,
    CONSTRAINT fk_incident_seats_seat FOREIGN KEY (seat_id) REFERENCES seats(id) ON DELETE RESTRICT,
    INDEX idx_incident_seats_seat (seat_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
