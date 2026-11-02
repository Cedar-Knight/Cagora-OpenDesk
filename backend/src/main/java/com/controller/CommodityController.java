package com.controller;
import com.auth.SessionAuth;
import com.entity.*;
import com.service.*;
import jakarta.servlet.http.HttpSession;
import org.springframework.web.bind.annotation.*;
@RestController
public class CommodityController {
    private final CommodityService products; private final CommentService comments; private final SessionAuth auth;
    public CommodityController(CommodityService products,CommentService comments,SessionAuth auth) { this.products=products;this.comments=comments;this.auth=auth; }
    @GetMapping("/commodity/browse") public Result all() { return Result.success(products.all()); }
    @GetMapping("/commodity/{id}") public Result get(@PathVariable int id) { return Result.success(products.get(id)); }
    @PostMapping("/commodity/create") public Result create(@RequestBody Commodities product,HttpSession session) { return Result.success(products.create(product,auth.requireUser(session))); }
    @PutMapping("/commodity/update/{id}") public Result update(@PathVariable int id,@RequestBody Commodities product,HttpSession session) { return Result.success(products.update(id,product,auth.requireUser(session))); }
    @DeleteMapping("/commodity/delete/{id}") public Result delete(@PathVariable int id,HttpSession session) { products.delete(id,auth.requireUser(session));return Result.success(); }
    @PostMapping("/commodity/{id}/purchase") public Result purchase(@PathVariable int id,HttpSession session) { return Result.success(products.purchase(id,auth.requireUser(session))); }
    @PostMapping("/commodity/{id}/comment/create") public Result comment(@PathVariable int id,@RequestBody Comments comment,HttpSession session) { return Result.success(comments.createProduct(id,comment,auth.requireUser(session))); }
}
