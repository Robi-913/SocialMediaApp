-- Local dev seed data. Run AFTER Flyway migrations have created the schema.
-- Usage: psql -U <user> -d <db> -f scripts/seed.sql
--
-- IMPORTANT: FeedService reads friend IDs from Neo4j, NOT from the `friend`
-- table. To make the feed work for Alice (user 1), also run scripts/seed.cypher
-- against Neo4j. Otherwise her friend list in the feed will be empty.
--
-- All users share the same password: "password"
-- BCrypt hash (cost 10) for "password": $2a$10$GRLdNijSQMUvl/au9ofL.eDwmoohzzS7.rmNSJZ.0FxO/BTk76klW
--
-- Hero user: Alice (id=1) — has 10 accepted friends, 3 pending requests,
-- and her feed is rich with posts from her friends.

BEGIN;

TRUNCATE TABLE
    comment,
    post_like,
    photo,
    post,
    friend,
    message,
    users
RESTART IDENTITY CASCADE;

-- ----------------------------------------------------------------------------
-- users (15 total: 1 hero, 13 regular, 1 admin)
-- ----------------------------------------------------------------------------
INSERT INTO users (id, first_name, last_name, email, password, role, profile_picture, bio, active, created_at, username) VALUES
    (1,  'Alice',   'Anderson', 'alice@example.com',   '$2a$10$Aaoni26jqDr7veDMDDWiBeasMJ2FL5B0A5iqpJq2YBIzXc1EXdmRO', 'USER',  'https://i.pravatar.cc/150?img=1',  'Hi, I am Alice. Love hiking and books.',           TRUE, '2026-01-10 09:00:00', 'alice'),
    (2,  'Bob',     'Brown',    'bob@example.com',     '$2a$10$GRLdNijSQMUvl/au9ofL.eDwmoohzzS7.rmNSJZ.0FxO/BTk76klW', 'USER',  'https://i.pravatar.cc/150?img=2',  'Backend dev and coffee enthusiast.',               TRUE, '2026-01-12 10:15:00', 'bob'),
    (3,  'Carol',   'Clark',    'carol@example.com',   '$2a$10$GRLdNijSQMUvl/au9ofL.eDwmoohzzS7.rmNSJZ.0FxO/BTk76klW', 'USER',  'https://i.pravatar.cc/150?img=3',  'Photographer based in Cluj.',                       TRUE, '2026-01-15 14:30:00', 'carol'),
    (4,  'Dan',     'Davis',    'dan@example.com',     '$2a$10$GRLdNijSQMUvl/au9ofL.eDwmoohzzS7.rmNSJZ.0FxO/BTk76klW', 'USER',  'https://i.pravatar.cc/150?img=4',  'Just here for the memes.',                          TRUE, '2026-02-01 08:45:00', 'dan'),
    (5,  'Eve',     'Evans',    'eve@example.com',     '$2a$10$GRLdNijSQMUvl/au9ofL.eDwmoohzzS7.rmNSJZ.0FxO/BTk76klW', 'USER',  'https://i.pravatar.cc/150?img=5',  'Designer. Cat person.',                             TRUE, '2026-02-10 12:00:00', 'eve'),
    (6,  'Frank',   'Foster',   'frank@example.com',   '$2a$10$GRLdNijSQMUvl/au9ofL.eDwmoohzzS7.rmNSJZ.0FxO/BTk76klW', 'USER',  'https://i.pravatar.cc/150?img=6',  'Marathon runner, software architect.',              TRUE, '2026-02-12 09:00:00', 'frank'),
    (7,  'Grace',   'Garcia',   'grace@example.com',   '$2a$10$GRLdNijSQMUvl/au9ofL.eDwmoohzzS7.rmNSJZ.0FxO/BTk76klW', 'USER',  'https://i.pravatar.cc/150?img=7',  'Music producer and weekend climber.',               TRUE, '2026-02-14 11:00:00', 'grace'),
    (8,  'Henry',   'Hughes',   'henry@example.com',   '$2a$10$GRLdNijSQMUvl/au9ofL.eDwmoohzzS7.rmNSJZ.0FxO/BTk76klW', 'USER',  'https://i.pravatar.cc/150?img=8',  'Indie game dev. Currently making a roguelike.',     TRUE, '2026-02-15 16:00:00', 'henry'),
    (9,  'Iris',    'Ibarra',   'iris@example.com',    '$2a$10$GRLdNijSQMUvl/au9ofL.eDwmoohzzS7.rmNSJZ.0FxO/BTk76klW', 'USER',  'https://i.pravatar.cc/150?img=9',  'Travel writer. Currently in Lisbon.',               TRUE, '2026-02-18 10:00:00', 'iris'),
    (10, 'Jack',    'Johnson',  'jack@example.com',    '$2a$10$GRLdNijSQMUvl/au9ofL.eDwmoohzzS7.rmNSJZ.0FxO/BTk76klW', 'USER',  'https://i.pravatar.cc/150?img=10', 'Chef trying out new fusion ideas.',                 TRUE, '2026-02-20 15:30:00', 'jack'),
    (11, 'Kate',    'Kim',      'kate@example.com',    '$2a$10$GRLdNijSQMUvl/au9ofL.eDwmoohzzS7.rmNSJZ.0FxO/BTk76klW', 'USER',  'https://i.pravatar.cc/150?img=11', 'PhD student in ML. Loves long-form articles.',      TRUE, '2026-02-22 12:00:00', 'kate'),
    (12, 'Leo',     'Lopez',    'leo@example.com',     '$2a$10$GRLdNijSQMUvl/au9ofL.eDwmoohzzS7.rmNSJZ.0FxO/BTk76klW', 'USER',  'https://i.pravatar.cc/150?img=12', 'Cinematographer. Coffee snob.',                     TRUE, '2026-02-25 09:00:00', 'leo'),
    (13, 'Mia',     'Martinez', 'mia@example.com',     '$2a$10$GRLdNijSQMUvl/au9ofL.eDwmoohzzS7.rmNSJZ.0FxO/BTk76klW', 'USER',  'https://i.pravatar.cc/150?img=13', 'Frontend dev. CSS wizard, allegedly.',              TRUE, '2026-02-28 14:00:00', 'mia'),
    (14, 'Nick',    'Nguyen',   'nick@example.com',    '$2a$10$GRLdNijSQMUvl/au9ofL.eDwmoohzzS7.rmNSJZ.0FxO/BTk76klW', 'USER',  'https://i.pravatar.cc/150?img=14', 'DevOps. I yell at YAML for a living.',              TRUE, '2026-03-02 11:00:00', 'nick'),
    (15, 'Admin',   'Root',     'admin@example.com',   '$2a$10$Aaoni26jqDr7veDMDDWiBeasMJ2FL5B0A5iqpJq2YBIzXc1EXdmRO', 'ADMIN', NULL,                                'Platform admin.',                                   TRUE, '2026-01-01 00:00:00', 'admin');

SELECT setval('users_id_seq', (SELECT MAX(id) FROM users));

-- ----------------------------------------------------------------------------
-- friend
-- Alice (1) is friends with: Bob(2), Carol(3), Eve(5), Frank(6), Grace(7),
--                            Henry(8), Iris(9), Jack(10), Kate(11), Leo(12)
-- Alice has pending incoming from: Dan(4), Mia(13), Nick(14)
-- Plus extra friendships among others to make the graph realistic.
-- ----------------------------------------------------------------------------
INSERT INTO friend (id, requester_id, receiver_id, status, last_updated_at, created_at) VALUES
    -- Alice's accepted friendships (10)
    (1,  1, 2,  'ACCEPTED', '2026-02-12 10:00:00', '2026-02-11 09:00:00'),
    (2,  1, 3,  'ACCEPTED', '2026-02-13 11:00:00', '2026-02-12 10:00:00'),
    (3,  1, 5,  'ACCEPTED', '2026-02-15 09:00:00', '2026-02-14 14:00:00'),
    (4,  6, 1,  'ACCEPTED', '2026-02-18 12:00:00', '2026-02-17 10:00:00'),
    (5,  1, 7,  'ACCEPTED', '2026-02-20 15:00:00', '2026-02-19 11:00:00'),
    (6,  8, 1,  'ACCEPTED', '2026-02-22 16:00:00', '2026-02-21 09:00:00'),
    (7,  1, 9,  'ACCEPTED', '2026-02-25 10:00:00', '2026-02-24 13:00:00'),
    (8,  10, 1, 'ACCEPTED', '2026-02-28 14:00:00', '2026-02-27 11:00:00'),
    (9,  1, 11, 'ACCEPTED', '2026-03-02 09:00:00', '2026-03-01 10:00:00'),
    (10, 12, 1, 'ACCEPTED', '2026-03-05 13:00:00', '2026-03-04 12:00:00'),
    -- Alice's pending requests (incoming)
    (11, 4,  1, 'PENDING',  '2026-03-10 09:00:00', '2026-03-10 09:00:00'),
    (12, 13, 1, 'PENDING',  '2026-03-12 14:00:00', '2026-03-12 14:00:00'),
    (13, 14, 1, 'PENDING',  '2026-03-15 11:00:00', '2026-03-15 11:00:00'),
    -- Other friendships among the rest
    (14, 2,  3,  'ACCEPTED', '2026-02-15 16:00:00', '2026-02-14 12:00:00'),
    (15, 2,  6,  'ACCEPTED', '2026-02-19 10:00:00', '2026-02-18 09:00:00'),
    (16, 3,  7,  'ACCEPTED', '2026-02-21 11:00:00', '2026-02-20 10:00:00'),
    (17, 5,  8,  'ACCEPTED', '2026-02-23 12:00:00', '2026-02-22 14:00:00'),
    (18, 6,  9,  'ACCEPTED', '2026-02-26 13:00:00', '2026-02-25 11:00:00'),
    (19, 7,  10, 'ACCEPTED', '2026-02-28 15:00:00', '2026-02-27 09:00:00'),
    (20, 8,  11, 'ACCEPTED', '2026-03-03 10:00:00', '2026-03-02 11:00:00'),
    (21, 9,  12, 'ACCEPTED', '2026-03-06 14:00:00', '2026-03-05 13:00:00'),
    (22, 11, 13, 'ACCEPTED', '2026-03-08 09:00:00', '2026-03-07 10:00:00'),
    (23, 12, 14, 'ACCEPTED', '2026-03-10 16:00:00', '2026-03-09 12:00:00'),
    (24, 4,  5,  'PENDING',  '2026-03-11 09:00:00', '2026-03-11 09:00:00'),
    (25, 13, 6,  'PENDING',  '2026-03-13 10:00:00', '2026-03-13 10:00:00'),
    (26, 3,  4,  'REJECTED', '2026-03-08 10:00:00', '2026-03-07 09:00:00');

SELECT setval('friend_id_seq', (SELECT MAX(id) FROM friend));

-- ----------------------------------------------------------------------------
-- conversation
-- ----------------------------------------------------------------------------
INSERT INTO conversation (id, user1_id, user2_id, created_at) VALUES
    (1, 1, 2,  '2026-02-13 09:00:00'),
    (2, 1, 3,  '2026-02-20 18:00:00'),
    (3, 1, 6,  '2026-02-22 08:00:00'),
    (4, 1, 7,  '2026-02-25 19:00:00'),
    (5, 1, 9,  '2026-03-01 10:00:00'),
    (6, 1, 10, '2026-03-04 17:00:00');

SELECT setval('conversation_id_seq', (SELECT MAX(id) FROM conversation));

-- ----------------------------------------------------------------------------
-- message
-- ----------------------------------------------------------------------------
INSERT INTO message (id, sender_id, conversation_id, content, created_at, is_read) VALUES
    (1,  1, 1, 'Hey Bob, how are you?','2026-02-13 09:00:00', TRUE),
    (2,  2, 1, 'Doing great Alice, you?','2026-02-13 09:05:00', TRUE),
    (3,  1, 1, 'All good. Coffee tomorrow?','2026-02-13 09:07:00', TRUE),
    (4,  2, 1, 'Sure, 10am at the usual place.','2026-02-13 09:10:00', FALSE),
    (5,  3, 2, 'Alice, can I borrow your camera?','2026-02-20 18:00:00', FALSE),
    (6,  1, 2, 'Of course, swing by tomorrow.','2026-02-20 18:30:00', TRUE),
    (7,  6, 3, 'Long run on Saturday?','2026-02-22 08:00:00', TRUE),
    (8,  1, 3, 'I am in. 7am Citadel?','2026-02-22 08:10:00', TRUE),
    (9,  7, 4, 'Sent you the new track, lmk what you think.','2026-02-25 19:00:00', FALSE),
    (10, 9, 5, 'Lisbon is unreal, you should visit.','2026-03-01 10:00:00', TRUE),
    (11, 1, 5, 'Saving up. Keep posting pics!','2026-03-01 10:05:00', TRUE),
    (12, 10, 6, 'New menu launches Friday, come by.','2026-03-04 17:00:00', FALSE);

SELECT setval('message_id_seq', (SELECT MAX(id) FROM message));

-- ----------------------------------------------------------------------------
-- post (mostly approved + active, written by Alice's friends so her feed is full)
-- ----------------------------------------------------------------------------
INSERT INTO post (id, subject, description, privacy, author_id, created_at, updated_at, active, moderation_status) VALUES
    (1,  'Hello world',              'My very first post on this platform!',                                   'PUBLIC',  1,  '2026-02-01 10:00:00', '2026-02-01 10:00:00', TRUE,  'VALIDATED'),
    (2,  'Weekend hike',              'Did the Piatra Craiului ridge today. Stunning views.',                   'PUBLIC',  1,  '2026-02-20 19:00:00', '2026-02-20 19:00:00', TRUE,  'VALIDATED'),
    (3,  'New side project',          'Started building a tiny URL shortener in Go.',                           'FRIENDS', 2,  '2026-02-22 12:00:00', '2026-02-22 12:00:00', TRUE,  'VALIDATED'),
    (4,  'Sunset shots',              'A few pictures from last evening downtown.',                             'PUBLIC',  3,  '2026-02-25 20:30:00', '2026-02-25 20:30:00', TRUE,  'VALIDATED'),
    (5,  'Coffee setup upgrade',      'Finally got a proper grinder. Game changer.',                            'PUBLIC',  2,  '2026-03-01 08:30:00', '2026-03-01 08:30:00', TRUE,  'VALIDATED'),
    (6,  'Studio session',            'New track is almost done, dropping next week.',                          'PUBLIC',  7,  '2026-03-02 21:00:00', '2026-03-02 21:00:00', TRUE,  'VALIDATED'),
    (7,  'Marathon prep',             'Hit 30k today without stopping. Knees say hi.',                          'FRIENDS', 6,  '2026-03-03 11:00:00', '2026-03-03 11:00:00', TRUE,  'VALIDATED'),
    (8,  'Pixel art progress',        'Tile set is done, on to enemies.',                                       'PUBLIC',  8,  '2026-03-04 15:00:00', '2026-03-04 15:00:00', TRUE,  'VALIDATED'),
    (9,  'Lisbon diaries #1',         'Cobblestones, custard tarts, and a lot of hills.',                       'PUBLIC',  9,  '2026-03-05 18:00:00', '2026-03-05 18:00:00', TRUE,  'VALIDATED'),
    (10, 'Lisbon diaries #2',         'Took the tram 28 — touristy but worth it.',                              'PUBLIC',  9,  '2026-03-07 19:00:00', '2026-03-07 19:00:00', TRUE,  'VALIDATED'),
    (11, 'Tasting menu draft',        'Trying a Korean-Italian fusion. Tasting Friday.',                        'FRIENDS', 10, '2026-03-08 10:00:00', '2026-03-08 10:00:00', TRUE,  'VALIDATED'),
    (12, 'Paper accepted!',           'My ML paper got into the workshop. Big relief.',                         'PUBLIC',  11, '2026-03-09 13:00:00', '2026-03-09 13:00:00', TRUE,  'VALIDATED'),
    (13, 'Cinema reel',               'Cut a 90-second edit from the wedding shoot.',                           'PUBLIC',  12, '2026-03-10 17:00:00', '2026-03-10 17:00:00', TRUE,  'VALIDATED'),
    (14, 'Cat tax',                   'Mochi insists on sitting on my keyboard.',                               'PUBLIC',  5,  '2026-03-11 12:00:00', '2026-03-11 12:00:00', TRUE,  'VALIDATED'),
    (15, 'Recipe: gochujang carbonara','Sounds wrong, tastes amazing. Recipe in comments.',                     'PUBLIC',  10, '2026-03-12 19:00:00', '2026-03-12 19:00:00', TRUE,  'VALIDATED'),
    (16, 'Roguelike alpha',           'Sent the first build to a few friends — feedback welcome.',              'FRIENDS', 8,  '2026-03-13 22:00:00', '2026-03-13 22:00:00', TRUE,  'VALIDATED'),
    (17, 'Climbing trip',             'Cheile Turzii this Saturday, anyone in?',                                'PUBLIC',  7,  '2026-03-14 09:00:00', '2026-03-14 09:00:00', TRUE,  'VALIDATED'),
    (18, 'Reading list April',        '5 books I want to finish this month. Recs welcome.',                     'PUBLIC',  1,  '2026-03-15 20:00:00', '2026-03-15 20:00:00', TRUE,  'VALIDATED'),
    (19, 'Black-and-white series',    'Old town, early morning, no people. Perfect.',                           'PUBLIC',  3,  '2026-04-01 07:30:00', '2026-04-01 07:30:00', TRUE,  'VALIDATED'),
    (20, 'Frontend rant',             'CSS subgrid is great. Why did we wait this long?',                       'PUBLIC',  13, '2026-04-05 11:00:00', '2026-04-05 11:00:00', TRUE,  'VALIDATED'),
    (21, 'Pending review post',       'This one is awaiting moderation.',                                       'PUBLIC',  4,  '2026-04-10 11:00:00', '2026-04-10 11:00:00', TRUE,  'FLAGGED'),
    (22, 'Rejected spam',             'Buy followers cheap!!!',                                                 'PUBLIC',  4,  '2026-04-11 08:00:00', '2026-04-11 08:00:00', FALSE, 'BAD_CONTENT'),
    (23, 'Soft-deleted draft',        'Old draft I no longer want shown.',                                      'PUBLIC',  1,  '2026-04-12 10:00:00', '2026-04-12 10:00:00', FALSE, 'VALIDATED'),
    (24, 'YAML pain',                 'Indentation took down prod again. Send help.',                           'PUBLIC',  14, '2026-04-15 14:00:00', '2026-04-15 14:00:00', TRUE,  'VALIDATED'),
    (25, 'Late-night thoughts',       'Why does every framework reinvent routing?',                             'PUBLIC',  13, '2026-04-20 23:00:00', '2026-04-20 23:00:00', TRUE,  'VALIDATED'),
    (26, 'Final marathon recap',      '03:42:11. Crying happy tears.',                                          'PUBLIC',  6,  '2026-04-22 18:00:00', '2026-04-22 18:00:00', TRUE,  'VALIDATED'),
    (27, 'New gear day',              'Got a 35mm prime. First impressions tomorrow.',                          'PUBLIC',  3,  '2026-04-25 16:00:00', '2026-04-25 16:00:00', TRUE,  'VALIDATED'),
    (28, 'Demo day',                  'Shipped the URL shortener. Open to suggestions.',                        'PUBLIC',  2,  '2026-04-27 10:00:00', '2026-04-27 10:00:00', TRUE,  'VALIDATED'),
    (29, 'New album dropped',         'Finally out. Link in bio.',                                              'PUBLIC',  7,  '2026-04-28 19:00:00', '2026-04-28 19:00:00', TRUE,  'VALIDATED'),
    (30, 'Studio behind the scenes',  'A few snaps from the recording sessions.',                               'FRIENDS', 7,  '2026-04-28 20:00:00', '2026-04-28 20:00:00', TRUE,  'VALIDATED');

SELECT setval('post_id_seq', (SELECT MAX(id) FROM post));

-- ----------------------------------------------------------------------------
-- photo
-- ----------------------------------------------------------------------------
INSERT INTO photo (id, url, post_id) VALUES
    (1,  'https://picsum.photos/seed/post2a/800/600',  2),
    (2,  'https://picsum.photos/seed/post2b/800/600',  2),
    (3,  'https://picsum.photos/seed/post4a/800/600',  4),
    (4,  'https://picsum.photos/seed/post4b/800/600',  4),
    (5,  'https://picsum.photos/seed/post4c/800/600',  4),
    (6,  'https://picsum.photos/seed/post6a/800/600',  6),
    (7,  'https://picsum.photos/seed/post8a/800/600',  8),
    (8,  'https://picsum.photos/seed/post9a/800/600',  9),
    (9,  'https://picsum.photos/seed/post9b/800/600',  9),
    (10, 'https://picsum.photos/seed/post10a/800/600', 10),
    (11, 'https://picsum.photos/seed/post11a/800/600', 11),
    (12, 'https://picsum.photos/seed/post13a/800/600', 13),
    (13, 'https://picsum.photos/seed/post14a/800/600', 14),
    (14, 'https://picsum.photos/seed/post17a/800/600', 17),
    (15, 'https://picsum.photos/seed/post19a/800/600', 19),
    (16, 'https://picsum.photos/seed/post19b/800/600', 19),
    (17, 'https://picsum.photos/seed/post19c/800/600', 19),
    (18, 'https://picsum.photos/seed/post26a/800/600', 26),
    (19, 'https://picsum.photos/seed/post27a/800/600', 27),
    (20, 'https://picsum.photos/seed/post30a/800/600', 30),
    (21, 'https://picsum.photos/seed/post30b/800/600', 30);

SELECT setval('photo_id_seq', (SELECT MAX(id) FROM photo));

-- ----------------------------------------------------------------------------
-- post_like
-- ----------------------------------------------------------------------------
INSERT INTO post_like (id, user_id, post_id, created_at) VALUES
    (1,  2,  1,  '2026-02-01 11:00:00'),
    (2,  3,  1,  '2026-02-01 12:00:00'),
    (3,  6,  1,  '2026-02-02 09:00:00'),
    (4,  7,  1,  '2026-02-02 10:00:00'),
    (5,  1,  3,  '2026-02-22 13:00:00'),
    (6,  3,  3,  '2026-02-22 14:00:00'),
    (7,  6,  3,  '2026-02-23 09:00:00'),
    (8,  1,  4,  '2026-02-25 21:00:00'),
    (9,  2,  4,  '2026-02-25 21:30:00'),
    (10, 5,  4,  '2026-02-26 10:00:00'),
    (11, 7,  4,  '2026-02-26 11:00:00'),
    (12, 4,  2,  '2026-02-21 09:00:00'),
    (13, 1,  6,  '2026-03-02 22:00:00'),
    (14, 2,  6,  '2026-03-03 09:00:00'),
    (15, 3,  6,  '2026-03-03 10:00:00'),
    (16, 1,  7,  '2026-03-03 12:00:00'),
    (17, 1,  8,  '2026-03-04 16:00:00'),
    (18, 11, 8,  '2026-03-04 17:00:00'),
    (19, 1,  9,  '2026-03-05 19:00:00'),
    (20, 6,  9,  '2026-03-05 20:00:00'),
    (21, 12, 9,  '2026-03-06 09:00:00'),
    (22, 1,  10, '2026-03-07 20:00:00'),
    (23, 1,  11, '2026-03-08 11:00:00'),
    (24, 1,  12, '2026-03-09 14:00:00'),
    (25, 7,  12, '2026-03-09 15:00:00'),
    (26, 8,  12, '2026-03-09 16:00:00'),
    (27, 1,  13, '2026-03-10 18:00:00'),
    (28, 9,  13, '2026-03-10 19:00:00'),
    (29, 1,  14, '2026-03-11 13:00:00'),
    (30, 6,  15, '2026-03-12 20:00:00'),
    (31, 1,  15, '2026-03-12 21:00:00'),
    (32, 1,  17, '2026-03-14 10:00:00'),
    (33, 6,  17, '2026-03-14 11:00:00'),
    (34, 12, 17, '2026-03-14 12:00:00'),
    (35, 2,  18, '2026-03-15 21:00:00'),
    (36, 11, 18, '2026-03-15 22:00:00'),
    (37, 1,  19, '2026-04-01 08:00:00'),
    (38, 6,  19, '2026-04-01 09:00:00'),
    (39, 1,  26, '2026-04-22 19:00:00'),
    (40, 7,  26, '2026-04-22 20:00:00'),
    (41, 11, 26, '2026-04-22 21:00:00'),
    (42, 1,  27, '2026-04-25 17:00:00'),
    (43, 1,  28, '2026-04-27 11:00:00'),
    (44, 1,  29, '2026-04-28 20:00:00'),
    (45, 6,  29, '2026-04-28 20:30:00'),
    (46, 11, 29, '2026-04-28 21:00:00');

SELECT setval('post_like_id_seq', (SELECT MAX(id) FROM post_like));

-- ----------------------------------------------------------------------------
-- comment
-- ----------------------------------------------------------------------------
INSERT INTO comment (id, author_id, post_id, content, created_at) VALUES
    (1,  2,  1,  'Welcome aboard!',                                   '2026-02-01 11:05:00'),
    (2,  3,  1,  'Glad to see you here Alice.',                       '2026-02-01 12:10:00'),
    (3,  2,  2,  'Those views look unreal.',                          '2026-02-20 20:00:00'),
    (4,  3,  2,  'I want to go next time!',                           '2026-02-20 20:30:00'),
    (5,  1,  3,  'Nice, share the repo when ready.',                  '2026-02-22 13:30:00'),
    (6,  1,  4,  'The lighting on the third one is great.',           '2026-02-25 22:00:00'),
    (7,  1,  6,  'Cannot wait to hear it!',                           '2026-03-02 22:30:00'),
    (8,  2,  6,  'That intro is sticky.',                             '2026-03-03 09:30:00'),
    (9,  1,  7,  'Take it easy, you are doing too much.',             '2026-03-03 12:30:00'),
    (10, 1,  8,  'The palette is gorgeous.',                          '2026-03-04 16:30:00'),
    (11, 1,  9,  'Adding Lisbon to the list.',                        '2026-03-05 19:30:00'),
    (12, 6,  9,  'Pasteis de Belem are mandatory.',                   '2026-03-05 20:30:00'),
    (13, 1,  10, 'The yellow tram pic is iconic.',                    '2026-03-07 20:30:00'),
    (14, 1,  11, 'Save me a seat.',                                   '2026-03-08 11:30:00'),
    (15, 7,  11, 'I will bring wine.',                                '2026-03-08 12:00:00'),
    (16, 1,  12, 'Huge congrats Kate!',                               '2026-03-09 14:30:00'),
    (17, 8,  12, 'Well deserved.',                                    '2026-03-09 15:30:00'),
    (18, 1,  13, 'That cut is so clean.',                             '2026-03-10 18:30:00'),
    (19, 1,  14, 'Mochi runs the house, clearly.',                    '2026-03-11 13:30:00'),
    (20, 1,  15, 'Recipe please!!!',                                  '2026-03-12 21:30:00'),
    (21, 10, 15, '2 tbsp gochujang, 100g pancetta, 2 yolks. DM rest.', '2026-03-12 22:00:00'),
    (22, 1,  17, 'I am in for Saturday.',                             '2026-03-14 10:30:00'),
    (23, 6,  17, 'Same. Carpooling?',                                 '2026-03-14 11:30:00'),
    (24, 7,  17, 'I will drive.',                                     '2026-03-14 12:30:00'),
    (25, 2,  18, 'Add "The Pragmatic Programmer" if you havent yet.', '2026-03-15 21:30:00'),
    (26, 1,  26, 'You crushed it Frank.',                             '2026-04-22 19:30:00'),
    (27, 6,  26, 'Thanks! Recovery week starts now.',                 '2026-04-22 19:45:00'),
    (28, 1,  28, 'Tried it, works great.',                            '2026-04-27 11:30:00'),
    (29, 1,  29, 'Track 4 is on repeat.',                             '2026-04-28 20:30:00'),
    (30, 11, 29, 'Production quality is insane.',                     '2026-04-28 21:30:00');

SELECT setval('comment_id_seq', (SELECT MAX(id) FROM comment));

COMMIT;
