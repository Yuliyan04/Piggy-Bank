-- Optional sample data for development.
-- Run after schema.sql:
--   mysql -u root -p coin_collector < db/seed.sql

USE coin_collector;

-- Sample user (password: "password123")
INSERT INTO users (email, password_hash, username) VALUES
('demo@example.com', '$2y$12$exampleHashHere', 'demo_collector');
