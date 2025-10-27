package com.example.gagumoa_backend.controller;

import com.example.gagumoa_backend.model.Product;
import com.example.gagumoa_backend.model.Review;
import com.example.gagumoa_backend.repository.ProductRepository;
import com.example.gagumoa_backend.service.WebScrapingService; 

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestTemplate;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpEntity;
import org.springframework.web.util.UriComponentsBuilder;

import java.net.URI;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.ArrayList;

@RestController
@RequestMapping("/api")
public class ProductController {
    private final ProductRepository productRepository;
    private final WebScrapingService webScrapingService; 

    // 생성자 수정: WebScrapingService 주입
    public ProductController(ProductRepository productRepository, WebScrapingService webScrapingService) {
        this.productRepository = productRepository;
        this.webScrapingService = webScrapingService;
    }

    @GetMapping("/products")
    public List<Product> getAllProducts(@RequestParam(required = false) String search) { // ⭐ search 파라미터 추가
        if (search != null && !search.trim().isEmpty()) {
            // 검색어가 있을 경우, 상품 이름에 검색어가 포함된 상품을 반환
            return productRepository.findByNameContainingIgnoreCase(search.trim());
        }
        // 검색어가 없을 경우, 모든 상품을 반환
        return productRepository.findAll();
    }

    @GetMapping("/products/{id}")
    public ResponseEntity<Product> getProductById(@PathVariable Long id) {
        Optional<Product> product = productRepository.findById(id);
        if (product.isPresent()) {
            return ResponseEntity.ok(product.get());
        } else {
            return ResponseEntity.notFound().build();
        }
    }

    // ⭐⭐ 상품 상세 정보 HTML API 추가: /api/products/{id}/detail
    @GetMapping("/products/{id}/detail")
    public ResponseEntity<String> getProductDetailHtml(@PathVariable Long id) {
        Optional<Product> optionalProduct = productRepository.findById(id);

        if (optionalProduct.isEmpty()) {
            System.err.println("상세 정보 스크래핑 실패: 상품 ID " + id + "를 데이터베이스에서 찾을 수 없습니다.");
            return ResponseEntity.notFound().build();
        }
        
        Product product = optionalProduct.get();
        String detailUrl = product.getDetailUrl(); // DB에서 가져온 detailUrl 사용
        
        // 상세 URL이 없거나 유효하지 않으면 404 반환
        if (detailUrl == null || detailUrl.isEmpty()) {
            System.err.println("상세 정보 스크래핑 실패: 상품 ID " + id + "에 저장된 detailUrl이 없습니다. (detailUrl: " + detailUrl + ")");
            return ResponseEntity.notFound().build();
        }
        
        try {
            // WebScrapingService의 scrapeProductDetail 메서드를 호출합니다.
            String detailHtml = webScrapingService.scrapeProductDetail(detailUrl);
            
            // NPE 방지 및 스크래핑 실패 처리: null 또는 빈 문자열 체크
            if (detailHtml == null || detailHtml.isEmpty()) { 
                // 스크래핑에 실패했지만, 서버 오류는 아닌 경우 (예: 타임아웃)
                 return ResponseEntity.status(HttpStatus.NO_CONTENT).body(""); 
            }

            // HTML 컨텐츠로 응답
            return ResponseEntity.ok()
                .contentType(MediaType.TEXT_HTML) // 응답 Content-Type을 text/html로 설정
                .body(detailHtml);

        } catch (Exception e) {
            System.err.println("상세 정보 스크래핑 중 오류 발생 (ID: " + id + ", URL: " + detailUrl + "): " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("스크래핑 중 서버 오류 발생"); 
        }
    }
    
    // ⭐⭐⭐ 상품 상세 스펙 HTML API 추가: /api/products/{id}/specs ⭐⭐⭐
    @GetMapping("/products/{id}/specs")
    public ResponseEntity<String> getProductSpecsHtml(@PathVariable Long id) {
        Optional<Product> optionalProduct = productRepository.findById(id);

        if (optionalProduct.isEmpty()) {
            System.err.println("상세 스펙 스크래핑 실패: 상품 ID " + id + "를 데이터베이스에서 찾을 수 없습니다.");
            return ResponseEntity.notFound().build();
        }
        
        Product product = optionalProduct.get();
        String detailUrl = product.getDetailUrl(); // DB에서 가져온 detailUrl 사용
        
        // 상세 URL이 없거나 유효하지 않으면 404 반환
        if (detailUrl == null || detailUrl.isEmpty()) {
            System.err.println("상세 스펙 스크래핑 실패: 상품 ID " + id + "에 저장된 detailUrl이 없습니다. (detailUrl: " + detailUrl + ")");
            return ResponseEntity.notFound().build();
        }
        
        try {
            // WebScrapingService의 scrapeProductSpecs 메서드를 호출합니다.
            String specHtml = webScrapingService.scrapeProductSpecs(detailUrl);
            
            // NPE 방지 및 스크래핑 실패 처리: null 또는 빈 문자열 체크
            if (specHtml == null || specHtml.isEmpty()) { 
                 return ResponseEntity.status(HttpStatus.NO_CONTENT).body(""); 
            }

            // HTML 컨텐츠로 응답
            return ResponseEntity.ok()
                .contentType(MediaType.TEXT_HTML) // 응답 Content-Type을 text/html로 설정
                .body(specHtml);

        } catch (Exception e) {
            System.err.println("상세 스펙 스크래핑 중 오류 발생 (ID: " + id + ", URL: " + detailUrl + "): " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("스크래핑 중 서버 오류 발생"); 
        }
    }
    // ⭐⭐⭐ 추가 종료 ⭐⭐⭐

    // ⭐⭐ 누락된 쇼핑몰 가격 비교 API 추가: /api/products/shops
    @GetMapping("/products/shops")
    public List<Map<String, Object>> getShopComparison(@RequestParam String url) {
        try {
            // WebScrapingService의 scrapeShopComparison 메서드를 호출합니다.
            return webScrapingService.scrapeShopComparison(url);
        } catch (Exception e) {
            System.err.println("쇼핑몰 가격 비교 스크래핑 중 오류 발생 (URL: " + url + "): " + e.getMessage());
            return new ArrayList<>(); 
        }
    }

    // ⭐ 리뷰 API 수정: ID에 맞는 상품의 detailUrl을 사용
    @GetMapping("/products/{id}/reviews")
    public List<Review> getProductReviews(@PathVariable Long id) {
        
        Optional<Product> optionalProduct = productRepository.findById(id);

        if (optionalProduct.isEmpty()) {
            System.err.println("리뷰 스크래핑 실패: 상품 ID " + id + "를 데이터베이스에서 찾을 수 없습니다.");
            return new ArrayList<>();
        }
        
        Product product = optionalProduct.get();
        String detailUrl = product.getDetailUrl(); // ⭐ DB에서 가져온 detailUrl 사용
        
        // 상세 URL이 없거나 유효하지 않으면 빈 리스트 반환
        if (detailUrl == null || detailUrl.isEmpty()) {
            System.err.println("리뷰 스크래핑 실패: 상품 ID " + id + "에 저장된 detailUrl이 없습니다. (detailUrl: " + detailUrl + ")");
            return new ArrayList<>();
        }
        
        try {
            // WebScrapingService의 scrapeProductReviews 메서드를 호출합니다.
            return webScrapingService.scrapeProductReviews(detailUrl);
        } catch (Exception e) {
            System.err.println("리뷰 스크래핑 중 오류 발생 (ID: " + id + ", URL: " + detailUrl + "): " + e.getMessage());
            return new ArrayList<>(); 
        }
    }
    
    @GetMapping("/image-proxy")
    public ResponseEntity<byte[]> getImage(@RequestParam String url) {
        RestTemplate restTemplate = new RestTemplate();
        
        // 1. URL 프로토콜 보정 (이전 수정 유지)
        String finalUrlString = url;
        if (url.startsWith("//")) {
            finalUrlString = "https:" + url;
        }

        // 2. HttpHeaders 생성 및 User-Agent 추가 (이전 수정 유지)
        HttpHeaders headers = new HttpHeaders();
        headers.set(HttpHeaders.USER_AGENT, "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/100.0.4896.127 Safari/537.36");
        
        HttpEntity<String> entity = new HttpEntity<>(headers);
        
        try {
            // URL 문자열을 UriComponentsBuilder를 사용하여 안전하게 URI 객체로 변환
            URI finalUri = UriComponentsBuilder.fromUriString(finalUrlString).build().toUri();

            // 3. RequestEntity를 사용하여 헤더를 포함한 요청 실행
            ResponseEntity<byte[]> response = restTemplate.exchange(
                finalUri, 
                org.springframework.http.HttpMethod.GET,
                entity,
                byte[].class
            );
            
            MediaType contentType = response.getHeaders().getContentType();
            MediaType finalContentType = (contentType != null) ? contentType : MediaType.APPLICATION_OCTET_STREAM;

            return ResponseEntity.status(response.getStatusCode())
                                 .contentType(finalContentType)
                                 .body(response.getBody());
        } catch (Exception e) {
            System.err.println("이미지 프록시 오류 발생: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                                 .body(null);
        }
    }
}