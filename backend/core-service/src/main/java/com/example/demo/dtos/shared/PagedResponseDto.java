package com.example.demo.dtos.shared;

import java.util.List;

public record PagedResponseDto<T>(
        List<T> data,
        int total,
        int page,
        int limit
) {}