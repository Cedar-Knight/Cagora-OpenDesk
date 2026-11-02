package com.mapper;
import com.entity.Posts;
import org.apache.ibatis.annotations.*;
import java.util.List;
@Mapper
public interface PostMapper {
    String QUERY = "SELECT p.post_id AS id,p.user_id AS userId,u.user_name AS username,p.post_name AS title,p.post_text AS content,p.post_timestamp AS createdAt,(SELECT COUNT(*) FROM post_likes l WHERE l.post_id=p.post_id) AS likes FROM posts p JOIN users u ON u.user_id=p.user_id";
    @Select(QUERY + " ORDER BY p.post_timestamp DESC,p.post_id DESC")
    List<Posts> all();
    @Select(QUERY + " WHERE p.post_id=#{id}")
    Posts get(int id);
    @Insert("INSERT INTO posts(user_id,post_name,post_text,post_timestamp) VALUES(#{userId},#{title},#{content},#{createdAt})")
    @Options(useGeneratedKeys=true,keyProperty="id",keyColumn="post_id")
    void insert(Posts post);
    @Update("UPDATE posts SET post_name=#{title},post_text=#{content} WHERE post_id=#{id}")
    int update(Posts post);
    @Delete("DELETE FROM posts WHERE post_id=#{id}")
    int delete(int id);
    @Insert("INSERT INTO post_likes(post_id,user_id) VALUES(#{postId},#{userId}) ON DUPLICATE KEY UPDATE post_id=post_id")
    void like(@Param("postId") int postId,@Param("userId") int userId);
}
