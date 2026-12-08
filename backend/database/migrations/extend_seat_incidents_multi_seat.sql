ALTER TABLE seat_incidents
    MODIFY seat_id INT NULL,
    ADD COLUMN cinema_hall_id INT NULL AFTER seat_id,
    ADD COLUMN scope ENUM('Seat', 'Hall') NOT NULL DEFAULT 'Seat' AFTER cinema_hall_id;

UPDATE seat_incidents si JOIN seats s ON s.id = si.seat_id
SET si.cinema_hall_id = s.cinema_hall_id WHERE si.cinema_hall_id IS NULL;

ALTER TABLE seat_incidents
    MODIFY cinema_hall_id INT NOT NULL,
    ADD CONSTRAINT fk_seat_incident_hall FOREIGN KEY (cinema_hall_id) REFERENCES cinema_halls(id) ON DELETE RESTRICT,
    ADD INDEX idx_seat_incident_hall (cinema_hall_id);

CREATE TABLE seat_incident_seats (
    incident_id INT NOT NULL,
    seat_id INT NOT NULL,
    previous_status ENUM('Active', 'Broken', 'Inactive') NOT NULL DEFAULT 'Active',
    PRIMARY KEY (incident_id, seat_id),
    CONSTRAINT fk_incident_seats_incident FOREIGN KEY (incident_id) REFERENCES seat_incidents(id) ON DELETE CASCADE,
    CONSTRAINT fk_incident_seats_seat FOREIGN KEY (seat_id) REFERENCES seats(id) ON DELETE RESTRICT,
    INDEX idx_incident_seats_seat (seat_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO seat_incident_seats (incident_id, seat_id, previous_status)
SELECT id, seat_id, 'Active' FROM seat_incidents WHERE seat_id IS NOT NULL;
