package com.entity;
import lombok.Data;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
@Data
public class Posts {
    private int id;
    private int userId;
    private String username;
    private String title;
    private String content;
    private LocalDateTime createdAt;
    private int likes;
    private List<Comments> comments = new ArrayList<>();
}
