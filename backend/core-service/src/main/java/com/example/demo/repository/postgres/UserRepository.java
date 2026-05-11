package com.example.demo.repository.postgres;

import com.example.demo.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);

    Optional<User> findByUsername(String username);

    Optional<User> findByIdAndActiveTrue(Long id);

    boolean existsByEmail(String email);

    boolean existsByUsername(String username);

    @Query("""
            SELECT u FROM User u
            WHERE u.active = true
              AND (
                  LOWER(u.firstName) LIKE LOWER(CONCAT('%', :query, '%'))
               OR LOWER(u.lastName) LIKE LOWER(CONCAT('%', :query, '%'))
               OR LOWER(CONCAT(CONCAT(u.firstName, ' '), u.lastName)) LIKE LOWER(CONCAT('%', :query, '%'))
              )
            ORDER BY u.firstName ASC, u.lastName ASC, u.username ASC
            """)
    Page<User> searchActiveUsersByName(@Param("query") String query, Pageable pageable);

    @Query("""
            SELECT u FROM User u
            WHERE u.active = true
              AND LOWER(u.username) LIKE LOWER(CONCAT('%', :handle, '%'))
            ORDER BY u.username ASC
            """)
    Page<User> searchActiveUsersByHandle(@Param("handle") String handle, Pageable pageable);

    @Query("""
            SELECT u FROM User u
            WHERE u.active = true
              AND (
                  LOWER(u.username) LIKE LOWER(CONCAT('%', :query, '%'))
               OR LOWER(u.firstName) LIKE LOWER(CONCAT('%', :query, '%'))
               OR LOWER(u.lastName) LIKE LOWER(CONCAT('%', :query, '%'))
               OR LOWER(CONCAT(CONCAT(u.firstName, ' '), u.lastName)) LIKE LOWER(CONCAT('%', :query, '%'))
               OR LOWER(u.email) LIKE LOWER(CONCAT('%', :query, '%'))
              )
            ORDER BY u.createdAt DESC
            """)
    Page<User> searchActiveUsersByUsernameDisplayNameOrEmail(@Param("query") String query, Pageable pageable);

    @Query("""
            SELECT u FROM User u
            WHERE u.active = true
            ORDER BY u.createdAt DESC
            """)
    Page<User> findAllActiveUsers(Pageable pageable);
}