// 리뷰를 백엔드에서 가져옴
const fetchProductReviews = async (productId) => {
  try {
    const response = await fetch(`/api/products/${productId}/reviews`); 
    if (!response.ok) {
      throw new Error('리뷰 데이터를 가져오는 데 실패했습니다.');
    }
    const reviews = await response.json();
    return reviews;
  } catch (error) {
    console.error('리뷰 데이터를 가져오는 중 오류 발생:', error);
    return [];
  }
};

// 쇼핑몰별 가격 비교 데이터 연동
const fetchShopComparison = async (detailUrl) => {
    if (!detailUrl) return [];
    
    const apiUrl = `/api/products/shops?url=${encodeURIComponent(detailUrl)}`;
    
    try {
        const response = await fetch(apiUrl);
        if (!response.ok) {
            throw new Error(`API call failed: ${response.statusText}`);
        }
        const data = await response.json();
        return data;
    } catch (error) {
        console.error("Failed to fetch shop comparison data:", error);
        return [];
    }
};

// 다나와 제품 상세 정보
const fetchProductDetailHtml = async (productId) => {
    if (!productId) return '';

    const apiUrl = `/api/products/${productId}/detail`;
    
    try {
        const response = await fetch(apiUrl);
        if (response.status === 204) { 
            return '상품 상세 정보가 없습니다.';
        }
        if (!response.ok) {
            throw new Error(`API call failed: ${response.statusText}`);
        }
        // 응답은 HTML 텍스트이므로 response.text()를 사용
        const data = await response.text(); 
        return data;
    } catch (error) {
        console.error("Failed to fetch product detail HTML:", error);
        return '상품 상세 정보를 불러오는 데 실패했습니다.';
    }
};

// ⭐ 다나와 제품 상세 스펙 HTML을 가져오는 새로운 함수 추가
const fetchProductSpecsHtml = async (productId) => {
    if (!productId) return '';

    const apiUrl = `/api/products/${productId}/specs`; // ⭐ 새로운 API 엔드포인트
    
    try {
        const response = await fetch(apiUrl);
        if (response.status === 204) { // No Content
            return '상품 상세 스펙 정보가 없습니다.';
        }
        if (!response.ok) {
            throw new Error(`API call failed: ${response.statusText}`);
        }
        const data = await response.text(); 
        return data;
    } catch (error) {
        console.error("Failed to fetch product specs HTML:", error);
        return '상품 상세 스펙을 불러오는 데 실패했습니다.';
    }
};


export { fetchProductReviews, fetchShopComparison, fetchProductDetailHtml, fetchProductSpecsHtml };