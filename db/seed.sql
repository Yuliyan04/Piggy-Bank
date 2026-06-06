USE coin_collector;

SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE listings;
TRUNCATE TABLE coins;
TRUNCATE TABLE collections;
TRUNCATE TABLE users;
SET FOREIGN_KEY_CHECKS = 1;

INSERT INTO users (id, email, password_hash, username, created_at) VALUES
(1, 'test@test.ts', '$2y$10$Ll3d9TKjKxlklkuHiYq9Fe5a4EY8ZA9Vcx1E3ozqY34DVy8nhQq02', 'ypalov', '2026-06-05 18:37:53'),
(2, 'test2@test.ts', '$2y$10$2xlSgAqDWnUNYJRZ.u/a9.TppO1Pyp5BWAlVxcUYOYkhWToZ2owt6', 'july', '2026-06-06 17:38:57');

INSERT INTO collections (id, user_id, name, description, visibility, share_token, created_at, updated_at) VALUES
(1, 1, 'BG coins', 'Some coins I collected from Bulgaria', 'public', '69ac122a6e175c7f68b488eeddbc5899', '2026-06-05 18:39:10', '2026-06-06 19:08:27'),
(2, 1, 'EN coins', 'A collection of coins from the UK', 'public', NULL, '2026-06-05 18:58:22', '2026-06-05 18:58:31'),
(4, 1, 'Coins', 'Some valuable coins I have', 'public', NULL, '2026-06-06 18:14:25', '2026-06-06 19:17:34');

INSERT INTO coins (id, collection_id, name, country, country_code, historical_period, estimated_value, currency, condition_grade, obverse_image, reverse_image, tags, notes, created_at, updated_at) VALUES
(1,  1, 'Lev',             'Bulgaria',       'BG', '1999-2025',                21.21, 'USD', 'UNC',  NULL, NULL, 'silver',        'This is a bulgarian lev made out of silver.',   '2026-06-06 17:45:58', '2026-06-06 17:54:13'),
(10, 4, '1 Lev 1981',      'Bulgaria',       'BG', 'NRB',                       2.50, 'USD', 'VF',   NULL, NULL, 'commemorative', 'Issued for the 1300th anniversary of Bulgaria', '2026-06-06 18:48:17', '2026-06-06 18:48:17'),
(11, 4, '2 Stotinki 1974', 'Bulgaria',       'BG', 'NRB',                       0.80, 'USD', 'Good', NULL, NULL, 'circulation',   'Common circulation coin',                       '2026-06-06 18:48:17', '2026-06-06 18:48:17'),
(12, 4, '1 Mark 1975',     'Germany',        'DE', 'West Germany',              3.20, 'USD', 'EF',   NULL, NULL, 'silver',        'West German federal eagle design',              '2026-06-06 18:48:18', '2026-06-06 18:48:18'),
(13, 4, '5 Pfennig 1950',  'Germany',        'DE', 'West Germany',              1.10, 'USD', 'Fine', NULL, NULL, 'copper',        'Post-war West Germany',                         '2026-06-06 18:48:18', '2026-06-06 18:48:18'),
(14, 4, '1 Franc 1968',    'France',         'FR', 'Fifth Republic',            1.50, 'USD', 'VF',   NULL, NULL, 'circulation',   'Sower design by Oscar Roty',                    '2026-06-06 18:48:18', '2026-06-06 18:48:18'),
(15, 4, '10 Francs 1984',  'France',         'FR', 'Fifth Republic',            4.00, 'USD', 'UNC',  NULL, NULL, 'bimetallic',    'Bimetallic commemorative issue',                '2026-06-06 18:48:18', '2026-06-06 18:48:18'),
(16, 4, '1 Lira 1955',     'Italy',          'IT', 'Italian Republic',          0.90, 'USD', 'Fair', NULL, NULL, 'aluminum',      'Aluminum postwar issue',                        '2026-06-06 18:48:18', '2026-06-06 18:48:18'),
(17, 4, '500 Lire 1961',   'Italy',          'IT', 'Italian Republic',          8.50, 'USD', 'VF',   NULL, NULL, 'silver',        'Silver commemorative',                          '2026-06-06 18:48:18', '2026-06-06 18:48:18'),
(18, 4, '1 Shilling 1948', 'United Kingdom', 'GB', 'Post-war',                  2.20, 'USD', 'Fine', NULL, NULL, 'lion',          'English shilling with lion crest',              '2026-06-06 18:48:18', '2026-06-06 18:48:18'),
(19, 4, '50 Pence 1973',   'United Kingdom', 'GB', 'Decimal',                   1.80, 'USD', 'EF',   NULL, NULL, 'commemorative', 'EEC entry commemorative',                       '2026-06-06 18:48:18', '2026-06-06 18:48:18'),
(20, 4, '1 Peseta 1966',   'Spain',          'ES', 'Francoist Spain',           1.20, 'USD', 'Good', NULL, NULL, 'circulation',   'Francisco Franco portrait',                     '2026-06-06 18:48:18', '2026-06-06 18:48:18'),
(21, 4, '25 Pesetas 1982', 'Spain',          'ES', 'Constitutional',            3.50, 'USD', 'VF',   NULL, NULL, 'commemorative', 'FIFA World Cup commemorative',                  '2026-06-06 18:48:18', '2026-06-06 18:48:18'),
(22, 4, '1 Schilling 1959','Austria',        'AT', 'Second Republic',           2.00, 'USD', 'VF',   NULL, NULL, 'aluminum',      'Edelweiss design',                              '2026-06-06 18:48:18', '2026-06-06 18:48:18'),
(23, 4, '50 Groschen 1952','Austria',        'AT', 'Second Republic',           1.60, 'USD', 'Fine', NULL, NULL, 'circulation',   'Eagle design',                                  '2026-06-06 18:48:18', '2026-06-06 18:48:18'),
(24, 4, '1 Zloty 1990',    'Poland',         'PL', 'Third Republic',            1.40, 'USD', 'EF',   NULL, NULL, 'circulation',   'Eagle without crown',                           '2026-06-06 18:48:18', '2026-06-06 18:48:18'),
(25, 4, '10 Zlotych 1975', 'Poland',         'PL', 'Polish People''s Republic', 2.80, 'USD', 'VF',   NULL, NULL, 'commemorative', 'Boleslaw Prus portrait',                        '2026-06-06 18:48:18', '2026-06-06 18:48:18'),
(26, 4, '1 Koruna 1993',   'Czech Republic', 'CZ', 'Czech Republic',            0.70, 'USD', 'UNC',  NULL, NULL, 'circulation',   'First year of issue after split',               '2026-06-06 18:48:18', '2026-06-06 18:48:18'),
(27, 4, '2 Koruny 1997',   'Czech Republic', 'CZ', 'Czech Republic',            1.10, 'USD', 'EF',   NULL, NULL, 'circulation',   'Large denomination coin',                       '2026-06-06 18:48:18', '2026-06-06 18:48:18'),
(28, 4, '1 Forint 1989',   'Hungary',        'HU', 'People''s Republic',        0.90, 'USD', 'VF',   NULL, NULL, 'circulation',   'Kossuth coat of arms',                          '2026-06-06 18:48:18', '2026-06-06 18:48:18'),
(29, 4, '5 Forint 1983',   'Hungary',        'HU', 'People''s Republic',        1.30, 'USD', 'Fine', NULL, NULL, 'nickel',        'Saker falcon design',                           '2026-06-06 18:48:18', '2026-06-06 18:48:18');

INSERT INTO listings (id, coin_id, user_id, type, price, notes, created_at) VALUES
(3, 1, 1, 'sale', 5.00, '', '2026-06-06 19:08:06');

ALTER TABLE users       AUTO_INCREMENT = 3;
ALTER TABLE collections AUTO_INCREMENT = 5;
ALTER TABLE coins       AUTO_INCREMENT = 34;
ALTER TABLE listings    AUTO_INCREMENT = 6;
