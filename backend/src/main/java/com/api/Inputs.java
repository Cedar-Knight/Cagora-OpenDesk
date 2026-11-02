package com.api;
public final class Inputs {
    private Inputs() {}
    public static String text(String value,String name,int max) {
        if(value==null || value.isBlank() || value.length()>max) throw new ApiException(400,name+"不能为空，且不能超过 "+max+" 个字符");
        return value.strip();
    }
    public static void owner(int owner,int actor) {
        if(owner!=actor) throw new ApiException(403,"无权操作其他用户的数据");
    }
}
