package com.example.demo.repository.postgres;

import com.example.demo.entity.Post;
import com.example.demo.entity.enums.ModerationStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

@Repository
public interface PostRepository extends JpaRepository<Post, Long> {

    List<Post> findByActiveTrue();

    List<Post> findByActiveTrueAndModerationStatusIn(Collection<ModerationStatus> statuses);

    List<Post> findByAuthorIdAndActiveTrue(Long authorId);

    Page<Post> findByAuthorIdAndActiveTrue(Long authorId, Pageable pageable);

    Page<Post> findByAuthorIdAndActiveTrueAndModerationStatusIn(
            Long authorId,
            Collection<ModerationStatus> statuses,
            Pageable pageable
    );

    Page<Post> findByModerationStatus(ModerationStatus status, Pageable pageable);

    Optional<Post> findByIdAndActiveTrue(Long id);
}
