package com.service;
import com.entity.Comments;
public interface CommentService {
    Comments createPost(int id,Comments comment,int userId);
    Comments createProduct(int id,Comments comment,int userId);
    Comments update(int id,Comments comment,int userId);
    void delete(int id,int userId);
}
