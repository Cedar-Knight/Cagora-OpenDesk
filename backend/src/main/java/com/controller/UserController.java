package com.controller;

import com.auth.SessionAuth;
import com.entity.Result;
import com.entity.Users;
import com.mapper.UserMapper;
import com.service.UserService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import org.springframework.web.bind.annotation.*;

@RestController
public class UserController {
    private final UserService users;
    private final UserMapper mapper;
    private final SessionAuth auth;
    public UserController(UserService users, UserMapper mapper, SessionAuth auth) {
        this.users = users; this.mapper = mapper; this.auth = auth;
    }
    @PostMapping("/user/login")
    public Result login(@RequestBody Users input, HttpServletRequest request) {
        HttpSession old = request.getSession(false);
        if (old != null) old.removeAttribute(SessionAuth.USER_ID);
        Users user = users.login(input);
        establishSession(request, user.getId());
        return Result.success(user);
    }
    @PostMapping("/user/register")
    public Result register(@RequestBody Users input, HttpServletRequest request) {
        Users user = users.register(input);
        establishSession(request, user.getId());
        return Result.success(user);
    }
    @GetMapping("/user/me")
    public Result me(HttpSession session) { return Result.success(mapper.getById(auth.requireUser(session))); }
    @PostMapping("/user/logout")
    public Result logout(HttpServletRequest request) {
        HttpSession session = request.getSession(false);
        if (session != null) session.invalidate();
        return Result.success();
    }
    @PutMapping("/user/profile/{id}")
    public Result profile(@PathVariable int id, @RequestBody Users input, HttpSession session) {
        auth.requireOwner(session, id);
        input.setId(id);
        return Result.success(users.update(input));
    }
    @DeleteMapping("/user/delete/{id}")
    public Result delete(@PathVariable int id, HttpSession session) {
        auth.requireOwner(session, id);
        users.delete(id);
        session.invalidate();
        return Result.success();
    }
    private void establishSession(HttpServletRequest request, int id) {
        HttpSession session = request.getSession();
        request.changeSessionId();
        session.setAttribute(SessionAuth.USER_ID, id);
    }
}
