-- Local Cagora checks: a NEW test schema inferred from the current application.
-- This is not recovered original DDL and contains no recovered account data.
-- The seed credentials below are dedicated synthetic test credentials.
-- Reruns create missing objects and insert a missing seed account only;
-- they do not update or delete existing accounts or other data.

CREATE DATABASE IF NOT EXISTS Cagora_F0
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE Cagora_F0;

CREATE TABLE IF NOT EXISTS users (
    user_id INT NOT NULL AUTO_INCREMENT,
    user_name VARCHAR(64) NOT NULL,
    user_password VARCHAR(128) NOT NULL,
    user_balance DECIMAL(12, 2) NOT NULL DEFAULT 0,
    enrollment_date DATETIME,
    email VARCHAR(255),
    bio TEXT,
    PRIMARY KEY (user_id),
    UNIQUE KEY uq_users_user_name (user_name)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

INSERT INTO users (user_name, user_password, enrollment_date)
SELECT 'f0_student', 'LoginCheck26', CURRENT_TIMESTAMP
WHERE NOT EXISTS (
    SELECT 1 FROM users WHERE user_name = 'f0_student'
);

CREATE TABLE IF NOT EXISTS posts (
    post_id INT NOT NULL AUTO_INCREMENT,
    user_id INT NOT NULL,
    post_name VARCHAR(128) NOT NULL,
    post_text TEXT NOT NULL,
    post_timestamp DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (post_id),
    CONSTRAINT fk_posts_user FOREIGN KEY (user_id)
        REFERENCES users (user_id) ON DELETE CASCADE
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS commodities (
    commodity_id INT NOT NULL AUTO_INCREMENT,
    user_id INT NOT NULL,
    commodity_name VARCHAR(128) NOT NULL,
    commodity_price DECIMAL(12, 2) NOT NULL,
    commodity_description TEXT NOT NULL,
    commodity_stock INT NOT NULL,
    commodity_timestamp DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (commodity_id),
    CONSTRAINT fk_commodities_user FOREIGN KEY (user_id)
        REFERENCES users (user_id) ON DELETE CASCADE,
    CONSTRAINT ck_commodities_price CHECK (commodity_price >= 0),
    CONSTRAINT ck_commodities_stock CHECK (commodity_stock >= 0)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS comments (
    comment_id INT NOT NULL AUTO_INCREMENT,
    user_id INT NOT NULL,
    post_id INT NULL,
    commodity_id INT NULL,
    commenttimestamp DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    comment_text TEXT NOT NULL,
    rating INT NULL,
    PRIMARY KEY (comment_id),
    CONSTRAINT fk_comments_user FOREIGN KEY (user_id)
        REFERENCES users (user_id) ON DELETE CASCADE,
    CONSTRAINT fk_comments_post FOREIGN KEY (post_id)
        REFERENCES posts (post_id) ON DELETE CASCADE,
    CONSTRAINT fk_comments_commodity FOREIGN KEY (commodity_id)
        REFERENCES commodities (commodity_id) ON DELETE CASCADE,
    CONSTRAINT ck_comments_parent CHECK (
        (post_id IS NOT NULL AND commodity_id IS NULL)
        OR (post_id IS NULL AND commodity_id IS NOT NULL)
    ),
    CONSTRAINT ck_comments_rating CHECK (rating IS NULL OR rating BETWEEN 1 AND 5)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS post_likes (
    post_id INT NOT NULL,
    user_id INT NOT NULL,
    liked_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (post_id, user_id),
    CONSTRAINT fk_post_likes_post FOREIGN KEY (post_id)
        REFERENCES posts (post_id) ON DELETE CASCADE,
    CONSTRAINT fk_post_likes_user FOREIGN KEY (user_id)
        REFERENCES users (user_id) ON DELETE CASCADE
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS userscommodities (
    operation_id INT NOT NULL AUTO_INCREMENT,
    commodity_id INT NULL,
    user_id INT NULL,
    operation_timestamp DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (operation_id),
    CONSTRAINT fk_userscommodities_commodity FOREIGN KEY (commodity_id)
        REFERENCES commodities (commodity_id) ON DELETE SET NULL,
    CONSTRAINT fk_userscommodities_user FOREIGN KEY (user_id)
        REFERENCES users (user_id) ON DELETE SET NULL
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
