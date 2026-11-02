package com.auth;

import com.api.ApiException;
import com.mapper.UserMapper;
import jakarta.servlet.http.HttpSession;
import org.springframework.stereotype.Component;

@Component
public class SessionAuth {
    public static final String USER_ID = "userId";
    private final UserMapper users;
    public SessionAuth(UserMapper users) { this.users = users; }
    public int requireUser(HttpSession session) {
        Object value = session == null ? null : session.getAttribute(USER_ID);
        if (!(value instanceof Integer id) || users.getById(id) == null) {
            throw new ApiException(401, "请先登录");
        }
        return id;
    }
    public void requireOwner(HttpSession session, int ownerId) {
        if (requireUser(session) != ownerId) throw new ApiException(403, "无权操作其他用户的数据");
    }
}
