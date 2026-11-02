package com.entity;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
@Data
public class Commodities {
    private int id;
    private int userId;
    private String username;
    private String name;
    private BigDecimal price;
    private String description;
    private Integer stock;
    private LocalDateTime createdAt;
    private List<Comments> reviews = new ArrayList<>();
}
