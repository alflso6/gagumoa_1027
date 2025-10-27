CREATE TABLE product (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255),
    brand VARCHAR(255),
    price INT,
    imageUrl VARCHAR(255),
    detailUrl VARCHAR(255), -- ⭐ 추가: detailUrl 컬럼
    category VARCHAR(255) -- ⭐⭐⭐ 추가: category 컬럼 ⭐⭐⭐
    -- ikeaProductId 컬럼 제거됨
);