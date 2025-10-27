// src/components/PriceComparison/PriceComparison.js - 동적 쇼핑몰 가격 비교 구현 (가격 낮은순 정렬)

import React from 'react';

// PriceComparison 컴포넌트는 이제 백엔드에서 받은 실제 쇼핑몰 목록을 표시합니다.
function PriceComparison({ shops }) {
  if (!shops || shops.length === 0) {
    return (
      <div className="price-comparison-section">
        <h4>쇼핑몰별 가격 비교</h4>
        <p>가격 비교 정보가 없습니다.</p>
      </div>
    );
  }
  
  // ⭐⭐⭐ 핵심 수정: 가격을 기준으로 오름차순 정렬 (가장 싼 가격이 위로) ⭐⭐⭐
  const sortedShops = [...shops].sort((a, b) => {
    // 가격이 문자열이 아닌 숫자(Integer)로 넘어온다고 가정하고 비교합니다.
    const priceA = a.price || 999999999; // 가격이 없으면 매우 높은 값으로 처리
    const priceB = b.price || 999999999;
    return priceA - priceB;
  });

  return (
    <div className="price-comparison-section">
      <h4>쇼핑몰별 가격 비교</h4>
      
      <div className="comparison-list">
        {/* ⭐ 정렬된 sortedShops를 사용합니다. */}
        {sortedShops.map((shop, index) => (
          // index === 0 은 자동으로 최저가(가장 싼 쇼핑몰)에 적용됩니다.
          <div key={shop.url || index} className={`comparison-item ${index === 0 ? 'lowest-price' : ''}`}>
            
            <span className="shop-name">{shop.name}</span>
            
            <span className="shop-price">
              {shop.price ? shop.price.toLocaleString() : 'N/A'}원
            </span>
            
            {/* shop.delivery (무료배송 텍스트)는 렌더링하지 않습니다. */}
            
            <a 
              href={shop.url} 
              target="_blank" 
              rel="noopener noreferrer" 
              className="shop-link-button"
            >
              구매하기
            </a>
          </div>
        ))}
      </div>
      
    </div>
  );
}

export default PriceComparison;