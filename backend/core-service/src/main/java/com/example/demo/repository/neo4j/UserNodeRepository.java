package com.example.demo.repository.neo4j;

import com.example.demo.entity.neo4j.UserNode;
import org.springframework.data.neo4j.repository.Neo4jRepository;
import org.springframework.data.neo4j.repository.query.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserNodeRepository extends Neo4jRepository<UserNode, Long> {

    Optional<UserNode> findByEmail(String email);

    Optional<UserNode> findByUsername(String username);

    List<UserNode> findByFirstNameContainingIgnoreCase(String firstName);

    List<UserNode> findByLastNameContainingIgnoreCase(String lastName);

    @Query("MATCH (u:User {id: $userId})-[:FRIENDS_WITH]-(friend:User) RETURN friend")
    List<UserNode> findFriendsOf(Long userId);

    @Query("MATCH (u:User) WHERE toLower(u.firstName) CONTAINS toLower($name) " +
            "OR toLower(u.lastName) CONTAINS toLower($name) RETURN u")
    List<UserNode> findByFullNameContaining(String name);

    @Query("MATCH (u:User) WHERE u.id <> $userId " +
            "AND NOT (u)-[:FRIENDS_WITH]-(:User {id: $userId}) " +
            "RETURN u ORDER BY rand() LIMIT $limit")
    List<UserNode> findRandomUsers(Long userId, int limit);

    @Query("MATCH (u:User {id: $userId})-[:FRIENDS_WITH*2]-(fof:User) " +
            "WHERE fof.id <> $userId " +
            "AND NOT (u)-[:FRIENDS_WITH]-(fof) " +
            "RETURN DISTINCT fof LIMIT 20")
    List<UserNode> findFriendRecommendations(Long userId);

    @Query("MATCH (u:User {id: $userId}) SET u.avatarUrl = $avatarUrl")
    void updateAvatarUrl(Long userId, String avatarUrl);

    @Query("MATCH (u:User {id: $userId}) REMOVE u.avatarUrl")
    void deleteAvatarUrl(Long userId);

    @Query("MATCH (u:User {id: $userId}) DETACH DELETE u")
    void deleteUserNode(Long userId);
}
