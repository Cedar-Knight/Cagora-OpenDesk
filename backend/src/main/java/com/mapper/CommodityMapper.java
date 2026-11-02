package com.mapper;
import com.entity.Commodities;
import org.apache.ibatis.annotations.*;
import java.util.List;
@Mapper
public interface CommodityMapper {
    String QUERY = "SELECT c.commodity_id AS id,c.user_id AS userId,u.user_name AS username,c.commodity_name AS name,c.commodity_price AS price,c.commodity_description AS description,c.commodity_stock AS stock,c.commodity_timestamp AS createdAt FROM commodities c JOIN users u ON u.user_id=c.user_id";
    @Select(QUERY + " ORDER BY c.commodity_timestamp DESC,c.commodity_id DESC")
    List<Commodities> all();
    @Select(QUERY + " WHERE c.commodity_id=#{id}")
    Commodities get(int id);
    @Select("SELECT commodity_id AS id,user_id AS userId,commodity_name AS name,commodity_price AS price,commodity_description AS description,commodity_stock AS stock,commodity_timestamp AS createdAt FROM commodities WHERE commodity_id=#{id} FOR UPDATE")
    @Options(useCache=false,flushCache=Options.FlushCachePolicy.TRUE)
    Commodities lock(int id);
    @Insert("INSERT INTO commodities(user_id,commodity_name,commodity_price,commodity_description,commodity_stock,commodity_timestamp) VALUES(#{userId},#{name},#{price},#{description},#{stock},#{createdAt})")
    @Options(useGeneratedKeys=true,keyProperty="id",keyColumn="commodity_id")
    void insert(Commodities product);
    @Update("UPDATE commodities SET commodity_name=#{name},commodity_price=#{price},commodity_description=#{description},commodity_stock=#{stock} WHERE commodity_id=#{id}")
    int update(Commodities product);
    @Update("UPDATE commodities SET commodity_stock=commodity_stock-1 WHERE commodity_id=#{id} AND commodity_stock>0")
    int decrement(int id);
    @Insert("INSERT INTO userscommodities(commodity_id,user_id) VALUES(#{productId},#{userId})")
    void ledger(@Param("productId") int productId,@Param("userId") int userId);
    @Delete("DELETE FROM commodities WHERE commodity_id=#{id}")
    int delete(int id);
}
