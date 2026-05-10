package com.example.demo.controller;

import com.example.demo.dtos.shared.UploadResponseDto;
import com.example.demo.service.StorageService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/uploads")
@RequiredArgsConstructor
public class UploadController {

    private final StorageService storageService;

    // POST /uploads (multipart/form-data: file, kind=post|avatar)
    @PostMapping
    public ResponseEntity<UploadResponseDto> upload(
            @RequestParam("file") MultipartFile file,
            @RequestParam("kind") String kind) {
        String prefix = switch (kind) {
            case "post" -> "posts";
            case "avatar" -> "avatars";
            default -> throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid kind: " + kind);
        };
        return ResponseEntity.ok(new UploadResponseDto(storageService.upload(file, prefix)));
    }
}
