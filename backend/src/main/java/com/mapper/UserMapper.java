package com.mapper;

import com.entity.Users;
import org.apache.ibatis.annotations.*;
import java.math.BigDecimal;

@Mapper
public interface UserMapper {
    String COLUMNS = "user_id AS id, user_name AS username, user_password AS password, user_balance, enrollment_date, email, bio";
    @Insert("INSERT INTO users(user_name,user_password,user_balance,enrollment_date,email,bio) VALUES(#{username},#{password},#{user_balance},#{enrollment_date},#{email},#{bio})")
    @Options(useGeneratedKeys = true, keyProperty = "id", keyColumn = "user_id")
    void insertUser(Users user);
    @Select("SELECT " + COLUMNS + " FROM users WHERE user_name=#{username}")
    Users getByUsername(String username);
    @Select("SELECT " + COLUMNS + " FROM users WHERE user_id=#{id}")
    Users getById(int id);
    @Select("SELECT " + COLUMNS + " FROM users WHERE user_id=#{id} FOR UPDATE")
    @Options(useCache=false,flushCache=Options.FlushCachePolicy.TRUE)
    Users getByIdForUpdate(int id);
    @Update("UPDATE users SET user_name=#{username},email=#{email},bio=#{bio} WHERE user_id=#{id}")
    int updateUser(Users user);
    @Update("UPDATE users SET user_password=#{password} WHERE user_id=#{id}")
    int updatePassword(@Param("id") int id, @Param("password") String password);
    @Update("UPDATE users SET user_balance=user_balance+#{amount} WHERE user_id=#{id} AND user_balance+#{amount}>=0")
    int adjustBalance(@Param("id") int id, @Param("amount") BigDecimal amount);
    @Delete("DELETE FROM users WHERE user_id=#{id}")
    int deleteUser(int id);
}
