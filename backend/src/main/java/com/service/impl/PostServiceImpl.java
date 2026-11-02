package com.service.impl;
import com.api.ApiException;
import com.api.Inputs;
import com.entity.Posts;
import com.mapper.PostMapper;
import com.mapper.CommentMapper;
import com.service.PostService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;
@Service
public class PostServiceImpl implements PostService {
    private final PostMapper posts;
    private final CommentMapper comments;
    public PostServiceImpl(PostMapper posts,CommentMapper comments) { this.posts=posts;this.comments=comments; }
    public List<Posts> all() {
        List<Posts> list=posts.all();
        list.forEach(p -> p.setComments(comments.forPost(p.getId())));
        return list;
    }
    public Posts get(int id) {
        Posts post=posts.get(id);
        if(post==null) throw new ApiException(404,"帖子不存在");
        post.setComments(comments.forPost(id));
        return post;
    }
    @Transactional
    public Posts create(Posts post,int userId) {
        validate(post);post.setId(0);post.setUserId(userId);post.setCreatedAt(LocalDateTime.now());
        posts.insert(post);return get(post.getId());
    }
    @Transactional
    public Posts update(int id,Posts post,int userId) {
        Inputs.owner(get(id).getUserId(),userId);validate(post);post.setId(id);
        posts.update(post);return get(id);
    }
    @Transactional
    public void delete(int id,int userId) { Inputs.owner(get(id).getUserId(),userId);posts.delete(id); }
    @Transactional
    public Posts like(int id,int userId) { get(id);posts.like(id,userId);return get(id); }
    private void validate(Posts post) {
        post.setTitle(Inputs.text(post.getTitle(),"标题",128));
        post.setContent(Inputs.text(post.getContent(),"内容",15000));
    }
}
