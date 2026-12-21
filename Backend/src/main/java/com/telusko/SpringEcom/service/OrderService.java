
package com.telusko.SpringEcom.service;

import com.telusko.SpringEcom.model.Order;
import com.telusko.SpringEcom.model.OrderItem;
import com.telusko.SpringEcom.model.Product;
import com.telusko.SpringEcom.model.dto.OrderItemRequest;
import com.telusko.SpringEcom.model.dto.OrderItemResponse;
import com.telusko.SpringEcom.model.dto.OrderRequest;
import com.telusko.SpringEcom.model.dto.OrderResponse;
import com.telusko.SpringEcom.repo.OrderRepo;
import com.telusko.SpringEcom.repo.ProductRepo;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.security.core.context.SecurityContextHolder;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
public class OrderService {

    @Autowired
    private OrderRepo orderRepo;

    @Autowired
    private ProductRepo productRepo;

    @Transactional
    public OrderResponse placeOrder(OrderRequest req) {

        String username = SecurityContextHolder.getContext()
                .getAuthentication()
                .getName();

        if (req == null || req.email() == null || req.email().isBlank()) {
            throw new RuntimeException("Email is required");
        }

        if (req.items() == null || req.items().isEmpty()) {
            throw new RuntimeException("Cart is empty");
        }

        Order order = new Order();

        String orderId = "ORD" +
                UUID.randomUUID().toString().substring(0, 8).toUpperCase();

        order.setOrderId(orderId);
        order.setCustomerName(username);
        order.setEmail(req.email().trim());
        order.setStatus("PLACED");
        order.setOrderDate(LocalDate.now());

        List<OrderItem> orderItems = new ArrayList<>();

        for (OrderItemRequest itemRequest : req.items()) {

            if (itemRequest.quantity() <= 0) {
                throw new RuntimeException("Invalid product quantity");
            }

            Product product = productRepo.findById(itemRequest.productId())
                    .orElseThrow(() -> new RuntimeException("Product not found"));

            // Check available stock before reducing it
            if (product.getStockQuantity() < itemRequest.quantity()) {
                throw new RuntimeException(
                        "Insufficient stock for product: " + product.getName()
                );
            }

            // Reduce stock on the backend
            product.setStockQuantity(
                    product.getStockQuantity() - itemRequest.quantity()
            );

            productRepo.save(product);

            OrderItem orderItem = OrderItem.builder()
                    .product(product)
                    .quantity(itemRequest.quantity())
                    .totalPrice(
                            product.getPrice().multiply(
                                    BigDecimal.valueOf(itemRequest.quantity())
                            )
                    )
                    .order(order)
                    .build();

            orderItems.add(orderItem);
        }

        order.setOrderItems(orderItems);

        Order savedOrder = orderRepo.save(order);

        List<OrderItemResponse> itemResponses = new ArrayList<>();

        for (OrderItem item : savedOrder.getOrderItems()) {

            itemResponses.add(
                    new OrderItemResponse(
                            item.getProduct().getName(),
                            item.getQuantity(),
                            item.getTotalPrice()
                    )
            );
        }

        return new OrderResponse(
                savedOrder.getOrderId(),
                savedOrder.getCustomerName(),
                savedOrder.getEmail(),
                savedOrder.getStatus(),
                savedOrder.getOrderDate(),
                itemResponses
        );
    }

    public List<OrderResponse> getAllOrders() {

        List<Order> orders = orderRepo.findAll();
        List<OrderResponse> orderResponses = new ArrayList<>();

        for (Order order : orders) {

            List<OrderItemResponse> itemResponses = new ArrayList<>();

            for (OrderItem item : order.getOrderItems()) {

                itemResponses.add(
                        new OrderItemResponse(
                                item.getProduct().getName(),
                                item.getQuantity(),
                                item.getTotalPrice()
                        )
                );
            }

            orderResponses.add(
                    new OrderResponse(
                            order.getOrderId(),
                            order.getCustomerName(),
                            order.getEmail(),
                            order.getStatus(),
                            order.getOrderDate(),
                            itemResponses
                    )
            );
        }

        return orderResponses;
    }
}
