package com.example.gagumoa_backend.repository;

import com.example.gagumoa_backend.model.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List; // ⭐ List 임포트 추가

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {
    // ⭐ 추가: 상품 이름에 검색어가 포함된 모든 상품을 대소문자 구분 없이 찾습니다.
    List<Product> findByNameContainingIgnoreCase(String name);
}