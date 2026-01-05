package com.tradex.service;

import com.tradex.entity.Product;
import com.tradex.repository.ProductRepository;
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
        long total = 0L;
        for (Product product : productRepository.findAll()) {
            Integer quantity = product.getQuantity();
            if (quantity != null) {
                total += quantity;
            }
        }
        return total;
    }

    public double getAveragePrice() {
        List<Product> products = productRepository.findAll();
        if (products.isEmpty()) return 0.0;
        
        double total = 0.0;
        int count = 0;
        for (Product product : products) {
            Double price = product.getPrice();
            if (price != null) {
                total += price;
                count++;
            }
        }
        return count == 0 ? 0.0 : total / count;
    }

    public long getUniqueCategories() {
        return productRepository.findAll().stream()
                .map(product -> product.getCategory())
                .filter(java.util.Objects::nonNull)
                .distinct()
                .count();
    }
}


