package com.example.demo.service;

import com.example.demo.dtos.feed.FeedResponseDto;
import com.example.demo.dtos.posts.PostDto;
import com.example.demo.entity.Post;
import com.example.demo.entity.enums.FeedMode;
import com.example.demo.entity.enums.ModerationStatus;
import com.example.demo.entity.enums.PostPrivacy;
import com.example.demo.entity.neo4j.UserNode;
import com.example.demo.mapper.FeedMapper;
import com.example.demo.repository.neo4j.UserNodeRepository;
import com.example.demo.repository.postgres.CommentRepository;
import com.example.demo.repository.postgres.LikeRepository;
import com.example.demo.repository.postgres.PostRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class FeedService {

    private final PostRepository postRepo;
    private final UserNodeRepository userNodeRepo;
    private final FeedMapper feedMapper;
    private final LikeRepository likeRepo;
    private final CommentRepository commentRepo;

    // GET /feed?mode=combined|friends|explore
    public FeedResponseDto getFeed(Long userId, int page, int limit, FeedMode mode) {
        log.info("Fetching feed for user {} with mode {}", userId, mode);

        // luam id-urile prietenilor din Neo4j
        Set<Long> friendIds = userNodeRepo.findFriendsOf(userId)
                .stream()
                .map(UserNode::getId)
                .collect(Collectors.toSet());

        // luam toate postarile active care nu sunt ascunse de moderare
        List<Post> allPosts = postRepo.findByActiveTrueAndModerationStatusIn(ModerationStatus.PUBLICLY_VISIBLE);

        // filtram dupa privacy - FRIENDS se vede doar de prieteni sau autor
        List<Post> visiblePosts = allPosts.stream()
                .filter(p -> p.getPrivacy() == PostPrivacy.PUBLIC
                        || friendIds.contains(p.getAuthor().getId())
                        || p.getAuthor().getId().equals(userId))
                .toList();

        // filtram dupa mode
        List<Post> filtered = switch (mode) {
            case FRIENDS -> visiblePosts.stream()
                    .filter(p -> friendIds.contains(p.getAuthor().getId()))
                    .toList();
            case EXPLORE -> visiblePosts.stream()
                    .filter(p -> !friendIds.contains(p.getAuthor().getId())
                            && !p.getAuthor().getId().equals(userId))
                    .toList();
            case COMBINED -> visiblePosts;
        };

        // aplicam ranking si paginare
        List<PostDto> ranked = switch (mode) {
            case COMBINED -> {
                // top 10 posturi de la prieteni dupa score
                List<Post> friendPosts = filtered.stream()
                        .filter(p -> friendIds.contains(p.getAuthor().getId()))
                        .sorted(Comparator.comparingDouble(p -> -score(p, friendIds)))
                        .limit(10)
                        .toList();

                Set<Long> friendPostIds = friendPosts.stream()
                        .map(Post::getId)
                        .collect(Collectors.toSet());

                List<Post> otherPosts = filtered.stream()
                        .filter(p -> !friendPostIds.contains(p.getId()))
                        .toList();

                List<Post> mixed = new ArrayList<>(friendPosts);

                // daca avem mai putin de 5 posturi de la prieteni, completam cu random
                if (friendPosts.size() < 5) {
                    log.info("Less than 5 friend posts for user {}, filling with random", userId);
                    List<Post> randomPosts = otherPosts.stream()
                            .sorted(Comparator.comparingDouble(p -> -score(p, friendIds)))
                            .limit(10 - friendPosts.size())
                            .toList();

                    Set<Long> randomPostIds = randomPosts.stream()
                            .map(Post::getId)
                            .collect(Collectors.toSet());

                    mixed.addAll(randomPosts);

                    // restul posturilor dupa cele selectate
                    List<Post> remaining = otherPosts.stream()
                            .filter(p -> !randomPostIds.contains(p.getId()))
                            .toList();
                    mixed.addAll(remaining);
                } else {
                    mixed.addAll(otherPosts);
                }

                // sortam cronologic
                mixed.sort(Comparator.comparing(Post::getCreatedAt).reversed());

                yield mixed.stream()
                        .skip((long) (page - 1) * limit)
                        .limit(limit)
                        .map(p -> feedMapper.toPostDto(p, userId))
                        .toList();
            }
            // friends si explore - sortam dupa score
            default -> filtered.stream()
                    .sorted(Comparator.comparingDouble(p -> -score(p, friendIds)))
                    .skip((long) (page - 1) * limit)
                    .limit(limit)
                    .map(p -> feedMapper.toPostDto(p, userId))
                    .toList();
        };

        log.info("Feed for user {} mode {} contains {} posts", userId, mode, ranked.size());

        String nextCursor = ranked.size() == limit
                ? String.valueOf((long) page * limit)
                : null;

        return new FeedResponseDto(ranked, filtered.size(), nextCursor);
    }

    // formula de ranking:
    // recency score - scade cu cat postarea e mai veche
    // friend bonus - +500 daca autorul e prieten
    // engagement bonus - likes * 10 + comments * 20
    private double score(Post post, Set<Long> friendIds) {
        long hoursOld = Duration.between(post.getCreatedAt(), LocalDateTime.now()).toHours();
        double recencyScore = 1000.0 / (hoursOld + 1);
        double friendBonus = friendIds.contains(post.getAuthor().getId()) ? 500 : 0;
        double engagementBonus = likeRepo.countByPostId(post.getId()) * 10.0
                + commentRepo.countByPostId(post.getId()) * 20.0;
        return recencyScore + friendBonus + engagementBonus;
    }
}