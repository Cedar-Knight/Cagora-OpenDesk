package com.service;
import com.entity.Commodities;
import java.util.List;
public interface CommodityService {
    List<Commodities> all();
    Commodities get(int id);
    Commodities create(Commodities product,int userId);
    Commodities update(int id,Commodities product,int userId);
    void delete(int id,int userId);
    Commodities purchase(int id,int userId);
}
