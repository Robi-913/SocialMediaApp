package com.example.demo.repository.postgres;

import com.example.demo.entity.Post;
import com.example.demo.entity.enums.ModerationStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PostRepository extends JpaRepository<Post, Long> {

    @Query("SELECT p FROM Post p WHERE p.active = true AND p.moderationStatus = :status")
    List<Post> findAllActiveByModerationStatus(ModerationStatus status);

    List<Post> findByAuthorIdAndActiveTrue(Long authorId);

    Page<Post> findByAuthorIdAndActiveTrue(Long authorId, Pageable pageable);
}