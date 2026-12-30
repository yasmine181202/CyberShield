CREATE TABLE notifications (
                               id BIGINT AUTO_INCREMENT PRIMARY KEY,
                               message VARCHAR(500) NOT NULL,
                               incident_id BIGINT NOT NULL,
                               is_read BOOLEAN NOT NULL DEFAULT FALSE,
                               created_at DATETIME(6) NOT NULL
);