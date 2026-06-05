-- Coin Collector - Database Schema
-- Run this file once to set up the database:
--   mysql -u root -p < db/schema.sql
-- Or paste it into phpMyAdmin's SQL tab.

CREATE DATABASE IF NOT EXISTS coin_collector
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE coin_collector;

-- ============================================================
-- Users
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
    id            INT UNSIGNED    NOT NULL AUTO_INCREMENT,
    email         VARCHAR(255)    NOT NULL,
    password_hash VARCHAR(255)    NOT NULL,
    username      VARCHAR(100)    NOT NULL,
    created_at    TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- Collections
-- ============================================================
CREATE TABLE IF NOT EXISTS collections (
    id          INT UNSIGNED                        NOT NULL AUTO_INCREMENT,
    user_id     INT UNSIGNED                        NOT NULL,
    name        VARCHAR(255)                        NOT NULL,
    description TEXT,
    visibility  ENUM('private','shared','public')   NOT NULL DEFAULT 'private',
    share_token VARCHAR(64)                         DEFAULT NULL,
    created_at  TIMESTAMP                           NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at  TIMESTAMP                           NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_collections_share_token (share_token),
    KEY idx_collections_user (user_id),
    CONSTRAINT fk_collections_user
        FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- Coins
-- ============================================================
CREATE TABLE IF NOT EXISTS coins (
    id               INT UNSIGNED  NOT NULL AUTO_INCREMENT,
    collection_id    INT UNSIGNED  NOT NULL,
    name             VARCHAR(255)  DEFAULT NULL,
    country          VARCHAR(100)  DEFAULT NULL,
    country_code     CHAR(2)       DEFAULT NULL,   -- ISO 3166-1 alpha-2 for the world map
    historical_period VARCHAR(100) DEFAULT NULL,
    estimated_value  DECIMAL(10,2) DEFAULT NULL,
    currency         VARCHAR(10)   NOT NULL DEFAULT 'USD',
    condition_grade  ENUM('Poor','Fair','Good','Fine','VF','EF','UNC') DEFAULT NULL,
    obverse_image    VARCHAR(255)  DEFAULT NULL,   -- filename in /uploads
    reverse_image    VARCHAR(255)  DEFAULT NULL,
    tags             VARCHAR(500)  DEFAULT NULL,   -- comma-separated
    notes            TEXT          DEFAULT NULL,
    created_at       TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at       TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_coins_collection (collection_id),
    KEY idx_coins_country_code (country_code),
    CONSTRAINT fk_coins_collection
        FOREIGN KEY (collection_id) REFERENCES collections (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- Listings (Exchange / Marketplace)
-- ============================================================
CREATE TABLE IF NOT EXISTS listings (
    id         INT UNSIGNED               NOT NULL AUTO_INCREMENT,
    coin_id    INT UNSIGNED               NOT NULL,
    user_id    INT UNSIGNED               NOT NULL,
    type       ENUM('sale','trade','wanted') NOT NULL,
    price      DECIMAL(10,2)              DEFAULT NULL,
    notes      TEXT                       DEFAULT NULL,
    created_at TIMESTAMP                  NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_listings_coin (coin_id),
    KEY idx_listings_user (user_id),
    CONSTRAINT fk_listings_coin
        FOREIGN KEY (coin_id) REFERENCES coins (id) ON DELETE CASCADE,
    CONSTRAINT fk_listings_user
        FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
