package com.entity;


import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Userscommodities {
    private int commodity_id;
    private int operation_id;
    private int user_id;
    private LocalDateTime operation_timestamp;
}
