CREATE TABLE incidents (
                           id BIGINT AUTO_INCREMENT PRIMARY KEY,
                           title VARCHAR(150) NOT NULL,
                           description TEXT NOT NULL,
                           severity VARCHAR(20) NOT NULL,
                           status VARCHAR(30) NOT NULL,
                           asset_id BIGINT NOT NULL,
                           created_at DATETIME(6) NOT NULL
);