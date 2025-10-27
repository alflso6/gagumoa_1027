import React, { useState } from 'react';
import ProductReviews from '../ProductReviews/ProductReviews';

function ProductTabs({ details }) {
  // '상세 스펙' 탭을 제거하고 '리뷰'와 '상품 정보'만 남겼습니다.
  const [activeTab, setActiveTab] = useState('reviews'); 
  
  if (!details || Object.keys(details).length === 0) {
    return null;
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'reviews':
        return <ProductReviews reviews={details.reviews} />;
      case 'description':
        return <div>상품 상세 정보가 여기에 표시됩니다.</div>;
      // case 'specification': <-- '상세 스펙' 탭 케이스가 제거되었습니다.
      //   return <div>상세 스펙이 여기에 표시됩니다.</div>;
      default:
        return null;
    }
  };

  return (
    <div className="product-tabs-container">
      <div className="tab-buttons">
        <button 
          onClick={() => setActiveTab('reviews')}
          className={activeTab === 'reviews' ? 'active' : ''}
        >
          리뷰
        </button>
        <button 
          onClick={() => setActiveTab('description')}
          className={activeTab === 'description' ? 'active' : ''}
        >
          상품 정보
        </button>
        {/* '상세 스펙' 버튼이 제거되었습니다. */}
      </div>
      <div className="tab-content">
        {renderContent()}
      </div>
    </div>
  );
}

export default ProductTabs;