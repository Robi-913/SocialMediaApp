package com.example.demo.service;

import com.example.demo.dtos.feed.FeedResponseDto;
import com.example.demo.dtos.posts.PostDto;
import com.example.demo.dtos.shared.MinimalUserDto;
import com.example.demo.entity.Post;
import com.example.demo.entity.enums.ModerationStatus;
import com.example.demo.mapper.FeedMapper;
import com.example.demo.repository.neo4j.UserNodeRepository;
import com.example.demo.repository.postgres.LikeRepository;
import com.example.demo.repository.postgres.CommentRepository;
import com.example.demo.repository.postgres.PostRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.LocalDateTime;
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

    // GET /feed
    public FeedResponseDto getFeed(Long userId, int page, int limit) {
        log.info("Fetching feed for user {}", userId);

        // luam id-urile prietenilor din Neo4j
        Set<Long> friendIds = userNodeRepo.findFriendsOf(userId)
                .stream()
                .map(n -> n.getId())
                .collect(Collectors.toSet());

        // luam toate postarile active si aprobate
        List<Post> posts = postRepo.findAllActiveByModerationStatus(ModerationStatus.APPROVED);

        // aplicam ranking si paginare
        List<PostDto> ranked = posts.stream()
                .sorted(Comparator.comparingDouble(p -> -score(p, friendIds)))
                .skip((long) (page - 1) * limit)
                .limit(limit)
                .map(p -> feedMapper.toPostDto(p, userId))
                .toList();

        log.info("Feed for user {} contains {} posts", userId, ranked.size());

        // nextCursor pentru cursor-based pagination
        String nextCursor = ranked.size() == limit
                ? String.valueOf((long) page * limit)
                : null;

        return new FeedResponseDto(ranked, posts.size(), nextCursor);
    }

    // ----------
    // formula de ranking:
    // recency score - scade cu cat postarea e mai veche
    // friend bonus - +1000 daca autorul e prieten, -1000 daca nu
    private double score(Post post, Set<Long> friendIds) {
        long hoursOld = Duration.between(post.getCreatedAt(), LocalDateTime.now()).toHours();
        double recencyScore = 1000.0 / (hoursOld + 1);
        double friendScore = friendIds.contains(post.getAuthor().getId()) ? 1000 : -1000;
        return recencyScore + friendScore;
    }

}