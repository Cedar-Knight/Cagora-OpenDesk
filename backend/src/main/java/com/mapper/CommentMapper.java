package com.mapper;
import com.entity.Comments;
import org.apache.ibatis.annotations.*;
import java.util.List;
@Mapper
public interface CommentMapper {
    String QUERY = "SELECT c.comment_id AS id,c.user_id AS userId,u.user_name AS username,c.post_id AS postId,c.commodity_id AS commodityId,c.commenttimestamp AS createdAt,c.comment_text AS content,c.rating FROM comments c JOIN users u ON u.user_id=c.user_id";
    @Select(QUERY + " WHERE c.comment_id=#{id}")
    Comments get(int id);
    @Select(QUERY + " WHERE c.post_id=#{id} ORDER BY c.commenttimestamp,c.comment_id")
    List<Comments> forPost(int id);
    @Select(QUERY + " WHERE c.commodity_id=#{id} ORDER BY c.commenttimestamp,c.comment_id")
    List<Comments> forProduct(int id);
    @Insert("INSERT INTO comments(user_id,post_id,commodity_id,commenttimestamp,comment_text,rating) VALUES(#{userId},#{postId},#{commodityId},#{createdAt},#{content},#{rating})")
    @Options(useGeneratedKeys=true,keyProperty="id",keyColumn="comment_id")
    void insert(Comments comment);
    @Update("UPDATE comments SET comment_text=#{content},rating=#{rating} WHERE comment_id=#{id}")
    int update(Comments comment);
    @Delete("DELETE FROM comments WHERE comment_id=#{id}")
    int delete(int id);
}
