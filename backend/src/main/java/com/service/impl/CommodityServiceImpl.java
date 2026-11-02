package com.service.impl;
import com.api.ApiException;
import com.api.Inputs;
import com.entity.Commodities;
import com.entity.Users;
import com.mapper.*;
import com.service.CommodityService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
@Service
public class CommodityServiceImpl implements CommodityService {
    private final CommodityMapper products;
    private final CommentMapper comments;
    private final UserMapper users;
    public CommodityServiceImpl(CommodityMapper products,CommentMapper comments,UserMapper users) {
        this.products=products;this.comments=comments;this.users=users;
    }
    public List<Commodities> all() {
        List<Commodities> list=products.all();
        list.forEach(p -> p.setReviews(comments.forProduct(p.getId())));return list;
    }
    public Commodities get(int id) {
        Commodities product=products.get(id);
        if(product==null) throw new ApiException(404,"商品不存在");
        product.setReviews(comments.forProduct(id));return product;
    }
    @Transactional
    public Commodities create(Commodities product,int userId) {
        validate(product);product.setId(0);product.setUserId(userId);product.setCreatedAt(LocalDateTime.now());
        products.insert(product);return get(product.getId());
    }
    @Transactional
    public Commodities update(int id,Commodities product,int userId) {
        Commodities existing=products.lock(id);
        if(existing==null) throw new ApiException(404,"商品不存在");
        Inputs.owner(existing.getUserId(),userId);validate(product);product.setId(id);
        products.update(product);return get(id);
    }
    @Transactional
    public void delete(int id,int userId) {
        Commodities existing=products.lock(id);
        if(existing==null) throw new ApiException(404,"商品不存在");
        Inputs.owner(existing.getUserId(),userId);products.delete(id);
    }
    @Transactional
    public Commodities purchase(int id,int buyerId) {
        Commodities product=products.lock(id);
        if(product==null) throw new ApiException(404,"商品不存在");
        int sellerId=product.getUserId();
        if(buyerId==sellerId) throw new ApiException(400,"不能购买自己发布的商品");
        if(product.getStock()<1) throw new ApiException(409,"商品已售罄");
        // Consistent account lock order prevents opposite purchases from deadlocking.
        Users first=users.getByIdForUpdate(Math.min(buyerId,sellerId));
        Users second=users.getByIdForUpdate(Math.max(buyerId,sellerId));
        if(first==null || second==null) throw new ApiException(409,"交易账户已变化");
        Users buyer=buyerId==first.getId()?first:second;
        Users seller=sellerId==first.getId()?first:second;
        if(buyer.getUser_balance().compareTo(product.getPrice())<0) throw new ApiException(400,"余额不足");
        if(seller.getUser_balance().add(product.getPrice()).compareTo(new BigDecimal("9999999999.99"))>0)
            throw new ApiException(409,"卖家余额超出范围");
        if(users.adjustBalance(buyerId,product.getPrice().negate())!=1 ||
           users.adjustBalance(sellerId,product.getPrice())!=1 || products.decrement(id)!=1)
            throw new ApiException(409,"交易数据已变化，请重试");
        products.ledger(id,buyerId);return get(id);
    }
    private void validate(Commodities product) {
        product.setName(Inputs.text(product.getName(),"商品名称",128));
        product.setDescription(Inputs.text(product.getDescription(),"商品描述",15000));
        BigDecimal price=product.getPrice();
        if(price==null || price.signum()<0 || price.compareTo(new BigDecimal("9999999999.99"))>0 ||
            price.stripTrailingZeros().scale()>2) throw new ApiException(400,"价格必须为非负数，最多两位小数");
        if(product.getStock()==null || product.getStock()<0) throw new ApiException(400,"库存必须为非负整数");
    }
}
