// src/components/ProductInfo/ProductInfo.js - shopData 프롭 추가 및 전달

import React from 'react';
import PriceComparison from '../PriceComparison/PriceComparison';

// shopData 프롭을 추가로 받습니다.
function ProductInfo({ product, details, shopData }) { 
  if (!details || Object.keys(details).length === 0) {
    return null;
  }

  const lowestPrice = product.price;

  // 기존의 더미 priceComparisonShops 생성 로직을 제거하고 shopData를 사용합니다.
  
  return (
    <div className="product-info-container">
      <h1>{product.name}</h1>
      
      <div className="pricing-section">
        <p className="price">
          {lowestPrice.toLocaleString()}원 <span className="lowest-price-tag">(최저가)</span>
        </p>
      </div>

      <div className="rating-section">
        <p><strong>평점:</strong> {details.rating} / 5.0 ⭐</p>
        <p><strong>리뷰 수:</strong> {details.reviewCount}개</p>
      </div>
      
      {/* ⭐ shopData를 PriceComparison에 전달 */}
      <PriceComparison shops={shopData} /> 

    </div>
  );
}

export default ProductInfo;