// Local dev seed for Neo4j. Run AFTER scripts/seed.sql.
// Mirrors the user list and ACCEPTED friendships so FeedService.findFriendsOf
// returns Alice's full friend list and her feed gets populated.
//
// Usage (cypher-shell):  cypher-shell -u neo4j -p <pw> -f scripts/seed.cypher
// Or paste into the Neo4j Browser.

// Wipe existing User nodes and their relationships (local dev only).
MATCH (u:User) DETACH DELETE u;

// Create users — ids must match the Postgres `users` table.
CREATE (:User {id: 1,  email: 'alice@example.com',   username: 'alice', firstName: 'Alice',   lastName: 'Anderson', avatarUrl: 'https://i.pravatar.cc/150?img=1'});
CREATE (:User {id: 2,  email: 'bob@example.com',     username: 'bob',   firstName: 'Bob',     lastName: 'Brown',    avatarUrl: 'https://i.pravatar.cc/150?img=2'});
CREATE (:User {id: 3,  email: 'carol@example.com',   username: 'carol', firstName: 'Carol',   lastName: 'Clark',    avatarUrl: 'https://i.pravatar.cc/150?img=3'});
CREATE (:User {id: 4,  email: 'dan@example.com',     username: 'dan',   firstName: 'Dan',     lastName: 'Davis',    avatarUrl: 'https://i.pravatar.cc/150?img=4'});
CREATE (:User {id: 5,  email: 'eve@example.com',     username: 'eve',   firstName: 'Eve',     lastName: 'Evans',    avatarUrl: 'https://i.pravatar.cc/150?img=5'});
CREATE (:User {id: 6,  email: 'frank@example.com',   username: 'frank', firstName: 'Frank',   lastName: 'Foster',   avatarUrl: 'https://i.pravatar.cc/150?img=6'});
CREATE (:User {id: 7,  email: 'grace@example.com',   username: 'grace', firstName: 'Grace',   lastName: 'Garcia',   avatarUrl: 'https://i.pravatar.cc/150?img=7'});
CREATE (:User {id: 8,  email: 'henry@example.com',   username: 'henry', firstName: 'Henry',   lastName: 'Hughes',   avatarUrl: 'https://i.pravatar.cc/150?img=8'});
CREATE (:User {id: 9,  email: 'iris@example.com',    username: 'iris',  firstName: 'Iris',    lastName: 'Ibarra',   avatarUrl: 'https://i.pravatar.cc/150?img=9'});
CREATE (:User {id: 10, email: 'jack@example.com',    username: 'jack',  firstName: 'Jack',    lastName: 'Johnson',  avatarUrl: 'https://i.pravatar.cc/150?img=10'});
CREATE (:User {id: 11, email: 'kate@example.com',    username: 'kate',  firstName: 'Kate',    lastName: 'Kim',      avatarUrl: 'https://i.pravatar.cc/150?img=11'});
CREATE (:User {id: 12, email: 'leo@example.com',     username: 'leo',   firstName: 'Leo',     lastName: 'Lopez',    avatarUrl: 'https://i.pravatar.cc/150?img=12'});
CREATE (:User {id: 13, email: 'mia@example.com',     username: 'mia',   firstName: 'Mia',     lastName: 'Martinez', avatarUrl: 'https://i.pravatar.cc/150?img=13'});
CREATE (:User {id: 14, email: 'nick@example.com',    username: 'nick',  firstName: 'Nick',    lastName: 'Nguyen',   avatarUrl: 'https://i.pravatar.cc/150?img=14'});
CREATE (:User {id: 15, email: 'admin@example.com',   username: 'admin', firstName: 'Admin',   lastName: 'Root',     avatarUrl: null});

// Friendship edges (only ACCEPTED, mirroring the SQL `friend` table).
// FeedService treats FRIENDS_WITH as undirected, but FriendService stores
// it as OUTGOING from the requester, so we keep that direction here.
MATCH (a:User {id: 1}),  (b:User {id: 2})  CREATE (a)-[:FRIENDS_WITH]->(b);
MATCH (a:User {id: 1}),  (b:User {id: 3})  CREATE (a)-[:FRIENDS_WITH]->(b);
MATCH (a:User {id: 1}),  (b:User {id: 5})  CREATE (a)-[:FRIENDS_WITH]->(b);
MATCH (a:User {id: 6}),  (b:User {id: 1})  CREATE (a)-[:FRIENDS_WITH]->(b);
MATCH (a:User {id: 1}),  (b:User {id: 7})  CREATE (a)-[:FRIENDS_WITH]->(b);
MATCH (a:User {id: 8}),  (b:User {id: 1})  CREATE (a)-[:FRIENDS_WITH]->(b);
MATCH (a:User {id: 1}),  (b:User {id: 9})  CREATE (a)-[:FRIENDS_WITH]->(b);
MATCH (a:User {id: 10}), (b:User {id: 1})  CREATE (a)-[:FRIENDS_WITH]->(b);
MATCH (a:User {id: 1}),  (b:User {id: 11}) CREATE (a)-[:FRIENDS_WITH]->(b);
MATCH (a:User {id: 12}), (b:User {id: 1})  CREATE (a)-[:FRIENDS_WITH]->(b);

MATCH (a:User {id: 2}),  (b:User {id: 3})  CREATE (a)-[:FRIENDS_WITH]->(b);
MATCH (a:User {id: 2}),  (b:User {id: 6})  CREATE (a)-[:FRIENDS_WITH]->(b);
MATCH (a:User {id: 3}),  (b:User {id: 7})  CREATE (a)-[:FRIENDS_WITH]->(b);
MATCH (a:User {id: 5}),  (b:User {id: 8})  CREATE (a)-[:FRIENDS_WITH]->(b);
MATCH (a:User {id: 6}),  (b:User {id: 9})  CREATE (a)-[:FRIENDS_WITH]->(b);
MATCH (a:User {id: 7}),  (b:User {id: 10}) CREATE (a)-[:FRIENDS_WITH]->(b);
MATCH (a:User {id: 8}),  (b:User {id: 11}) CREATE (a)-[:FRIENDS_WITH]->(b);
MATCH (a:User {id: 9}),  (b:User {id: 12}) CREATE (a)-[:FRIENDS_WITH]->(b);
MATCH (a:User {id: 11}), (b:User {id: 13}) CREATE (a)-[:FRIENDS_WITH]->(b);
MATCH (a:User {id: 12}), (b:User {id: 14}) CREATE (a)-[:FRIENDS_WITH]->(b);
