
package com.telusko.SpringEcom.controller;

import com.telusko.SpringEcom.model.Product;
import com.telusko.SpringEcom.service.ProductService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api")
@CrossOrigin(
        origins = "http://localhost:5173",
        allowedHeaders = "*",
        methods = {
                RequestMethod.GET,
                RequestMethod.POST,
                RequestMethod.PUT,
                RequestMethod.DELETE,
                RequestMethod.OPTIONS
        }
)
public class ProductController {

    @Autowired
    private ProductService productService;

    @GetMapping("/products")
    public ResponseEntity<List<Product>> products() {
        return new ResponseEntity<>(
                productService.getAllProducts(),
                HttpStatus.OK
        );
    }

    @GetMapping("/product/{id}")
    public ResponseEntity<Product> getProductById(
            @PathVariable int id
    ) {
        Product product = productService.getProduct(id);

        if (product != null) {
            return new ResponseEntity<>(product, HttpStatus.OK);
        }

        return new ResponseEntity<>(HttpStatus.NOT_FOUND);
    }

    @GetMapping("/product/{productId}/image")
    public ResponseEntity<byte[]> getImageById(
            @PathVariable int productId
    ) {
        Product product = productService.getProduct(productId);

        if (product != null && product.getImageData() != null) {
            return new ResponseEntity<>(
                    product.getImageData(),
                    HttpStatus.OK
            );
        }

        return new ResponseEntity<>(HttpStatus.NOT_FOUND);
    }

    // Add single product
    @PostMapping(
            value = "/product",
            consumes = "multipart/form-data"
    )
    public ResponseEntity<?> addProduct(
            @RequestPart("product") Product product,
            @RequestPart("imageFile") MultipartFile imageFile
    ) {
        try {
            Product savedProduct =
                    productService.addProduct(product, imageFile);

            return new ResponseEntity<>(
                    savedProduct,
                    HttpStatus.CREATED
            );

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());

        } catch (IOException e) {
            return ResponseEntity.status(
                    HttpStatus.INTERNAL_SERVER_ERROR
            ).body(e.getMessage());
        }
    }

    // Bulk add products
    @PostMapping(
            value = "/products/bulk",
            consumes = "multipart/form-data"
    )
    public ResponseEntity<?> addBulkProducts(
            @RequestPart("products") List<Product> products,
            @RequestPart("images") List<MultipartFile> images
    ) {
        try {
            List<Product> savedProducts =
                    productService.addBulkProducts(products, images);

            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(savedProducts);

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());

        } catch (IOException e) {
            return ResponseEntity.status(
                    HttpStatus.INTERNAL_SERVER_ERROR
            ).body(e.getMessage());
        }
    }

    // Update product
    @PutMapping(
            value = "/product/{id}",
            consumes = "multipart/form-data"
    )
    public ResponseEntity<String> updateProduct(
            @PathVariable int id,
            @RequestPart("product") Product product,
            @RequestPart(value = "imageFile", required = false)
            MultipartFile imageFile
    ) {
        try {
            product.setId(id);

            productService.updateProduct(product, imageFile);

            return new ResponseEntity<>(
                    "Updated!",
                    HttpStatus.OK
            );

        } catch (IOException e) {
            return new ResponseEntity<>(
                    e.getMessage(),
                    HttpStatus.BAD_REQUEST
            );
        }
    }

    // Soft delete product
    @DeleteMapping("/product/{id}")
    public ResponseEntity<String> deleteProduct(
            @PathVariable int id
    ) {
        Product product = productService.getProduct(id);

        if (product != null) {
            productService.deleteProduct(id);

            return new ResponseEntity<>(
                    "Deleted!",
                    HttpStatus.OK
            );
        }

        return new ResponseEntity<>(HttpStatus.NOT_FOUND);
    }

    // Search products
    @GetMapping("/products/search")
    public ResponseEntity<List<Product>> searchProducts(
            @RequestParam String keyword
    ) {
        List<Product> products =
                productService.searchProduct(keyword);

        return new ResponseEntity<>(products, HttpStatus.OK);
    }
}
