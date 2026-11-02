package com.service;
import com.entity.Posts;
import java.util.List;
public interface PostService {
    List<Posts> all();
    Posts get(int id);
    Posts create(Posts post,int userId);
    Posts update(int id,Posts post,int userId);
    void delete(int id,int userId);
    Posts like(int id,int userId);
}
