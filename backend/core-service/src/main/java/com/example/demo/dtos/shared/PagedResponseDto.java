package com.example.demo.dtos.shared;

import lombok.*;
import java.util.List;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class PagedResponseDto<T> {
    private List<T> data;
    private int total;
    private int page;
    private int limit;
}