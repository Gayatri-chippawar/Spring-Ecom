
package com.telusko.SpringEcom.service;

import com.telusko.SpringEcom.model.Product;
import com.telusko.SpringEcom.repo.ProductRepo;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class ProductService {

    @Autowired
    private ProductRepo productRepo;

    public List<Product> getAllProducts() {
        return productRepo.findByProductAvailableTrue();
    }

    public Product getProduct(int id) {
        return productRepo.findByIdAndProductAvailableTrue(id)
                .orElse(null);
    }

    public Product addProduct(Product product, MultipartFile img)
            throws IOException {

        if (img == null || img.isEmpty()) {
            throw new IllegalArgumentException("Product image is required");
        }

        product.setImageName(img.getOriginalFilename());
        product.setImageType(img.getContentType());
        product.setImageData(img.getBytes());

        return productRepo.save(product);
    }

    public Product updateProduct(Product product, MultipartFile imageFile)
            throws IOException {

        if (imageFile != null && !imageFile.isEmpty()) {
            product.setImageName(imageFile.getOriginalFilename());
            product.setImageType(imageFile.getContentType());
            product.setImageData(imageFile.getBytes());
        }

        return productRepo.save(product);
    }

    // Bulk add products with their respective images
    @Transactional
    public List<Product> addBulkProducts(
            List<Product> products,
            List<MultipartFile> images
    ) throws IOException {

        if (products == null || products.isEmpty()) {
            throw new IllegalArgumentException(
                    "Product list cannot be empty"
            );
        }

        if (images == null || images.isEmpty()) {
            throw new IllegalArgumentException(
                    "Product images are required"
            );
        }

        // Create image map using original filenames
        Map<String, MultipartFile> imageMap = new HashMap<>();

        for (MultipartFile image : images) {

            if (image == null || image.isEmpty()) {
                throw new IllegalArgumentException(
                        "One of the uploaded images is empty"
                );
            }

            String filename = image.getOriginalFilename();

            if (filename == null || filename.isBlank()) {
                throw new IllegalArgumentException(
                        "An uploaded image has no filename"
                );
            }

            if (imageMap.containsKey(filename)) {
                throw new IllegalArgumentException(
                        "Duplicate image filename: " + filename
                );
            }

            imageMap.put(filename, image);
        }

        // Validate and attach image data to each product
        for (Product product : products) {

            if (product.getName() == null ||
                    product.getName().isBlank()) {
                throw new IllegalArgumentException(
                        "Product name is required"
                );
            }

            if (product.getImageName() == null ||
                    product.getImageName().isBlank()) {
                throw new IllegalArgumentException(
                        "Image filename is missing for product: "
                                + product.getName()
                );
            }

            MultipartFile image =
                    imageMap.get(product.getImageName());

            if (image == null) {
                throw new IllegalArgumentException(
                        "Image not found for product: "
                                + product.getName()
                                + ". Expected filename: "
                                + product.getImageName()
                );
            }

            String contentType = image.getContentType();

            if (contentType == null ||
                    !(contentType.equalsIgnoreCase("image/jpeg") ||
                            contentType.equalsIgnoreCase("image/png"))) {
                throw new IllegalArgumentException(
                        "Only JPG and PNG images are allowed: "
                                + product.getImageName()
                );
            }

            product.setImageName(image.getOriginalFilename());
            product.setImageType(contentType);
            product.setImageData(image.getBytes());
        }

        // Save all products together
        return productRepo.saveAll(products);
    }

    // Soft Delete Product
    public void deleteProduct(int id) {

        Product product = productRepo.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Product not found")
                );

        product.setProductAvailable(false);

        productRepo.save(product);
    }

    public List<Product> searchProduct(String keyword) {
        return productRepo.searchProducts(keyword);
    }
}
