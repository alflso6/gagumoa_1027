// src/components/ProductImageGallery/ProductImageGallery.js

// images 대신 imageUrl prop을 받습니다.
function ProductImageGallery({ imageUrl, alt }) { 

  // ⭐ 추가: imageUrl을 /api/image-proxy로 래핑하여 사용
  const proxiedUrl = `/api/image-proxy?url=${encodeURIComponent(imageUrl)}`;

  return (
    <div className="image-gallery-container">
      {/* prop 이름을 imageUrl로 변경 */}
      <img src={proxiedUrl} alt={alt} className="main-product-image" /> 
      <div className="thumbnail-list">
      </div>
    </div>
  );
}

export default ProductImageGallery;