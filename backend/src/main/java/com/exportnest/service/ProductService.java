package com.exportnest.service;

import com.exportnest.entity.Product;
import com.exportnest.repository.ProductRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class ProductService {

    private final ProductRepository productRepository;

    public ProductService(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    public Page<Product> getPage(Pageable pageable) { return productRepository.findAll(pageable); }

    public List<Product> getAll() { return productRepository.findAll(); }

    public Optional<Product> getById(Long id) { return productRepository.findById(id); }

    public Product create(Product product) { return productRepository.save(product); }

    public Product update(Long id, Product product) {
        product.setId(id);
        return productRepository.save(product);
    }

    public void delete(Long id) { productRepository.deleteById(id); }

    public Page<Product> searchByName(String name, Pageable pageable) {
        return productRepository.searchByName(name, pageable);
    }

    // Dashboard statistics
    public long getTotalProducts() {
        return productRepository.count();
    }

    public long getTotalQuantity() {
        return productRepository.findAll().stream()
                .mapToLong(p -> p.getQuantity() != null ? p.getQuantity() : 0)
                .sum();
    }

    public double getAveragePrice() {
        List<Product> products = productRepository.findAll();
        if (products.isEmpty()) return 0.0;
        
        return products.stream()
                .mapToDouble(p -> p.getPrice() != null ? p.getPrice() : 0.0)
                .average()
                .orElse(0.0);
    }

    public long getUniqueCategories() {
        return productRepository.findAll().stream()
                .map(Product::getCategory)
                .distinct()
                .count();
    }
}


