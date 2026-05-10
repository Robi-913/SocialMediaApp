package com.example.demo.service;

import com.example.demo.dtos.auth.AuthResponse;
import com.example.demo.dtos.auth.LoginRequest;
import com.example.demo.dtos.auth.RegisterRequest;
import com.example.demo.entity.User;
import com.example.demo.exceptions.ConflictException;
import com.example.demo.mapper.UserMapper;
import com.example.demo.repository.postgres.UserRepository;
import com.example.demo.service.security.AuthUser;
import com.example.demo.service.security.JwtTokenService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtTokenService jwtTokenService;
    private final FriendService friendService;
    private final UserMapper userMapper;
    private final EmailService emailService;
    private final ConversationService conversationService;

    public AuthResponse register(RegisterRequest req) {
        log.info("Registering user with email {}", req.email());

        if (userRepository.existsByEmail(req.email()))
            throw new ConflictException("Email already in use");
        if (userRepository.existsByUsername(req.username()))
            throw new ConflictException("Username already in use");

        User user = userRepository.save(
                userMapper.toUser(req, passwordEncoder.encode(req.password())));
        friendService.createUserNode(user.getId(), user.getEmail(), user.getUsername(),
                user.getFirstName(), user.getLastName(), user.getProfilePicture());

        log.info("Creating conversations for new user {}", user.getId());
        userRepository.findAll().forEach(other -> {
            if (!other.getId().equals(user.getId())) {
                conversationService.createOrGet(user.getId(), other.getId());
            }
        });

        emailService.sendRegistrationConfirmation(user);

        return issueToken(user, req.password());
    }

    public AuthResponse login(LoginRequest req) {
        log.info("Login attempt for email {}", req.email());
        return issueToken(null, req.email(), req.password());
    }

    private AuthResponse issueToken(User user, String rawPassword) {
        return issueToken(user, user.getEmail(), rawPassword);
    }

    private AuthResponse issueToken(User user, String email, String rawPassword) {
        Authentication auth = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(email, rawPassword));
        if (user == null) user = ((AuthUser) auth.getPrincipal()).getUser();
        String token = jwtTokenService.generateToken(auth);
        return new AuthResponse(token, userMapper.toUserDto(user));
    }
}