package com.entity;
import com.fasterxml.jackson.annotation.JsonIgnore;
import lombok.Data;
import java.time.LocalDateTime;
@Data
public class Comments {
    private int id;
    private int userId;
    private String username;
    private String content;
    private LocalDateTime createdAt;
    private Integer rating;
    @JsonIgnore private Integer postId;
    @JsonIgnore private Integer commodityId;
}
