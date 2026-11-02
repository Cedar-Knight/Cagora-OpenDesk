package com.entity;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class Result {
    private Integer code;//响应码，200 代表成功
    private String message;  //响应信息 描述字符串
    private Object data; //返回的数据
    
    //成功响应，无数据
    public static Result success(){
        return new Result(200,"success",null);
    }
    
    //成功响应，有数据
    public static Result success(Object data){
        return new Result(200,"success",data);
    }
    
    //成功响应，自定义消息
    public static Result success(String message){
        return new Result(200,message,null);
    }
    
    //成功响应，自定义消息和数据
    public static Result success(String message, Object data){
        return new Result(200,message,data);
    }
    
    //成功响应，自定义消息和数据（兼容旧版本）
    public static Result success(String message, Object data, Object extra){
        return new Result(200,message,data);
    }
    
    //错误响应
    public static Result error(String message){
        return new Result(400,message,null);
    }
    
    //错误响应，自定义错误码
    public static Result error(Integer code, String message){
        return new Result(code,message,null);
    }
}
