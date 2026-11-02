package com.service.impl;

import com.api.ApiException;
import com.auth.PasswordHash;
import com.entity.Users;
import com.mapper.UserMapper;
import com.service.UserService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Service
public class UserServiceImpl implements UserService {
    private final UserMapper users;
    public UserServiceImpl(UserMapper users) { this.users = users; }

    @Override
    @Transactional
    public Users login(Users input) {
        if (input.getUsername() == null || input.getPassword() == null || input.getPassword().length() > 128)
            throw new ApiException(401, "用户名或密码错误");
        Users user = users.getByUsername(input.getUsername().strip());
        if (user == null || !PasswordHash.matches(input.getPassword(), user.getPassword()))
            throw new ApiException(401, "用户名或密码错误");
        if (!PasswordHash.encoded(user.getPassword())) {
            user.setPassword(PasswordHash.hash(input.getPassword()));
            users.updatePassword(user.getId(), user.getPassword());
        }
        return user;
    }

    @Override
    @Transactional
    public Users register(Users user) {
        user.setUsername(username(user.getUsername()));
        user.setEmail(email(user.getEmail()));
        user.setBio(bio(user.getBio()));
        if (user.getPassword() == null || user.getPassword().length() < 6 || user.getPassword().length() > 128)
            throw new ApiException(400, "密码长度应为 6 至 128 个字符");
        if (users.getByUsername(user.getUsername()) != null) throw new ApiException(409, "用户名已存在");
        user.setId(0);
        user.setUser_balance(BigDecimal.ZERO);
        user.setEnrollment_date(LocalDateTime.now());
        user.setPassword(PasswordHash.hash(user.getPassword()));
        users.insertUser(user);
        return users.getById(user.getId());
    }

    @Override
    @Transactional
    public Users update(Users input) {
        Users user = users.getByIdForUpdate(input.getId());
        if (user == null) throw new ApiException(404, "用户不存在");
        if (input.getUsername() != null) user.setUsername(username(input.getUsername()));
        if (input.getEmail() != null) user.setEmail(email(input.getEmail()));
        if (input.getBio() != null) user.setBio(bio(input.getBio()));
        Users existing = users.getByUsername(user.getUsername());
        if (existing != null && existing.getId() != user.getId()) throw new ApiException(409, "用户名已存在");
        // Profile changes cannot change passwords, balances or enrollment dates.
        users.updateUser(user);
        return users.getById(user.getId());
    }

    @Override
    @Transactional
    public void delete(int id) {
        if (users.deleteUser(id) == 0) throw new ApiException(404, "用户不存在");
    }
    private String username(String value) {
        if (value == null) throw new ApiException(400, "请输入用户名");
        String name = value.strip();
        if (name.length() < 3 || name.length() > 20) throw new ApiException(400, "用户名长度应为 3 至 20 个字符");
        if (name.chars().anyMatch(Character::isWhitespace)) {
            throw new ApiException(400, "用户名不能包含空白字符");
        }
        return name;
    }
    private String email(String value) {
        if (value == null || value.strip().length() > 255 || !value.strip().matches("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$"))
            throw new ApiException(400, "请输入有效邮箱");
        return value.strip();
    }
    private String bio(String value) {
        if (value != null && value.length() > 2000) throw new ApiException(400, "简介不能超过 2000 个字符");
        return value == null ? "" : value;
    }
}
