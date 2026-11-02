package com.service;
import com.entity.Posts;
import com.entity.Users;

public interface UserService {
    Users login(Users user);
    Users register(Users user);
    void delete(int user_id);
    Users update(Users user);
}
