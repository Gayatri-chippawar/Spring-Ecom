
package com.telusko.SpringEcom.model.dto;

import java.util.List;

public record OrderRequest(
        String email,
        List<OrderItemRequest> items
) {}
