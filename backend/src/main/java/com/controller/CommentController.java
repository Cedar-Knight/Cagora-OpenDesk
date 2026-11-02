package com.controller;
import com.auth.SessionAuth;
import com.entity.*;
import com.service.CommentService;
import jakarta.servlet.http.HttpSession;
import org.springframework.web.bind.annotation.*;
@RestController
public class CommentController {
    private final CommentService comments; private final SessionAuth auth;
    public CommentController(CommentService comments,SessionAuth auth) { this.comments=comments;this.auth=auth; }
    @PutMapping("/comment/update/{id}") public Result update(@PathVariable int id,@RequestBody Comments comment,HttpSession session) { return Result.success(comments.update(id,comment,auth.requireUser(session))); }
    @DeleteMapping("/comment/delete/{id}") public Result delete(@PathVariable int id,HttpSession session) { comments.delete(id,auth.requireUser(session));return Result.success(); }
}
