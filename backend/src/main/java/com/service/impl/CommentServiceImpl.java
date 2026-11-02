package com.service.impl;
import com.api.ApiException;
import com.api.Inputs;
import com.entity.Comments;
import com.mapper.*;
import com.service.CommentService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
@Service
public class CommentServiceImpl implements CommentService {
    private final CommentMapper comments;
    private final PostMapper posts;
    private final CommodityMapper products;
    public CommentServiceImpl(CommentMapper comments,PostMapper posts,CommodityMapper products) {
        this.comments=comments;this.posts=posts;this.products=products;
    }
    @Transactional
    public Comments createPost(int id,Comments comment,int userId) {
        if(posts.get(id)==null) throw new ApiException(404,"帖子不存在");
        comment.setPostId(id);comment.setCommodityId(null);comment.setRating(null);return create(comment,userId);
    }
    @Transactional
    public Comments createProduct(int id,Comments comment,int userId) {
        if(products.get(id)==null) throw new ApiException(404,"商品不存在");
        rating(comment.getRating());comment.setPostId(null);comment.setCommodityId(id);return create(comment,userId);
    }
    private Comments create(Comments comment,int userId) {
        comment.setContent(Inputs.text(comment.getContent(),"评论",15000));
        comment.setId(0);comment.setUserId(userId);comment.setCreatedAt(LocalDateTime.now());
        comments.insert(comment);return comments.get(comment.getId());
    }
    @Transactional
    public Comments update(int id,Comments input,int userId) {
        Comments comment=comments.get(id);
        if(comment==null) throw new ApiException(404,"评论不存在");
        Inputs.owner(comment.getUserId(),userId);
        comment.setContent(Inputs.text(input.getContent(),"评论",15000));
        if(comment.getCommodityId()!=null && input.getRating()!=null) {
            rating(input.getRating());comment.setRating(input.getRating());
        }
        comments.update(comment);return comments.get(id);
    }
    @Transactional
    public void delete(int id,int userId) {
        Comments comment=comments.get(id);
        if(comment==null) throw new ApiException(404,"评论不存在");
        Inputs.owner(comment.getUserId(),userId);comments.delete(id);
    }
    private void rating(Integer rating) {
        if(rating==null || rating<1 || rating>5) throw new ApiException(400,"评分应为 1 至 5");
    }
}
