package com.example.demo.repository.postgres;

import com.example.demo.entity.Friend;
import com.example.demo.entity.enums.FriendStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface FriendRepository extends JpaRepository<Friend, Long> {

    Optional<Friend> findByRequesterIdAndReceiverId(Long requesterId, Long receiverId);

    List<Friend> findByReceiverIdAndStatus(Long receiverId, FriendStatus status);

    List<Friend> findByRequesterIdAndStatus(Long requesterId, FriendStatus status);

    @Query("SELECT f FROM Friend f WHERE f.status = :status " +
            "AND (f.requester.id = :userId OR f.receiver.id = :userId)")
    List<Friend> findAllByUserIdAndStatus(Long userId, FriendStatus status);

    boolean existsByRequesterIdAndReceiverIdAndStatus(
            Long requesterId, Long receiverId, FriendStatus status
    );

    @Query("SELECT f FROM Friend f " +
            "LEFT JOIN FETCH f.requester " +
            "LEFT JOIN FETCH f.receiver " +
            "WHERE (f.requester.id = :userId OR f.receiver.id = :userId) " +
            "AND f.status = :status")
    List<Friend> findAcceptedFriendsWithUsers(@Param("userId") Long userId, @Param("status") FriendStatus status);

    @Query("SELECT f FROM Friend f " +
            "LEFT JOIN FETCH f.requester " +
            "LEFT JOIN FETCH f.receiver " +
            "WHERE (f.requester.id = :userId OR f.receiver.id = :userId) " +
            "AND f.status = 'ACCEPTED'")
    List<Friend> findAcceptedFriends(@Param("userId") Long userId);

    @Query("SELECT COUNT(f) FROM Friend f WHERE f.status = :status " +
            "AND (f.requester.id = :userId OR f.receiver.id = :userId)")
    int countByUserIdAndStatus(Long userId, FriendStatus status);
}