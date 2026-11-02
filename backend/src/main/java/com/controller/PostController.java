package com.controller;
import com.auth.SessionAuth;
import com.entity.*;
import com.service.*;
import jakarta.servlet.http.HttpSession;
import org.springframework.web.bind.annotation.*;
@RestController
public class PostController {
    private final PostService posts; private final CommentService comments; private final SessionAuth auth;
    public PostController(PostService posts,CommentService comments,SessionAuth auth) { this.posts=posts;this.comments=comments;this.auth=auth; }
    @GetMapping("/post/browse") public Result all() { return Result.success(posts.all()); }
    @GetMapping("/post/{id}") public Result get(@PathVariable int id) { return Result.success(posts.get(id)); }
    @PostMapping("/post/publish") public Result create(@RequestBody Posts post,HttpSession session) { return Result.success(posts.create(post,auth.requireUser(session))); }
    @PutMapping("/post/update/{id}") public Result update(@PathVariable int id,@RequestBody Posts post,HttpSession session) { return Result.success(posts.update(id,post,auth.requireUser(session))); }
    @DeleteMapping("/post/delete/{id}") public Result delete(@PathVariable int id,HttpSession session) { posts.delete(id,auth.requireUser(session));return Result.success(); }
    @PostMapping("/post/{id}/like") public Result like(@PathVariable int id,HttpSession session) { return Result.success(posts.like(id,auth.requireUser(session))); }
    @PostMapping("/post/{id}/comment/create") public Result comment(@PathVariable int id,@RequestBody Comments comment,HttpSession session) { return Result.success(comments.createPost(id,comment,auth.requireUser(session))); }
}
