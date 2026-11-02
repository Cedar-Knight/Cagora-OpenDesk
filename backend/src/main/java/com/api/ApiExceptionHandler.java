package com.api;

import com.entity.Result;
import lombok.extern.slf4j.Slf4j;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

@Slf4j
@RestControllerAdvice
public class ApiExceptionHandler {
    @ExceptionHandler(ApiException.class)
    public ResponseEntity<Result> api(ApiException e) {
        return ResponseEntity.status(e.getCode()).body(Result.error(e.getCode(), e.getMessage()));
    }
    @ExceptionHandler(DuplicateKeyException.class)
    public ResponseEntity<Result> duplicate() { return failure(409, "记录已存在，请检查后重试"); }
    @ExceptionHandler({HttpMessageNotReadableException.class, MethodArgumentTypeMismatchException.class})
    public ResponseEntity<Result> invalidRequest() { return failure(400, "请求格式或字段类型错误"); }
    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<Result> invalidData() { return failure(409, "数据已变化或不满足保存条件，请刷新后重试"); }
    @ExceptionHandler(Exception.class)
    public ResponseEntity<Result> unexpected(Exception e) {
        log.error("Unhandled API error: {}", e.getClass().getName());
        return failure(500, "服务暂时无法处理请求，请稍后重试");
    }
    private ResponseEntity<Result> failure(int code, String message) {
        return ResponseEntity.status(code).body(Result.error(code, message));
    }
}
