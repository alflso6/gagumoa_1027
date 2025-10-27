import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { fetchProductReviews, fetchShopComparison, fetchProductDetailHtml, fetchProductSpecsHtml } from '../../data/api'; 
import ProductInfo from '../../components/ProductInfo/ProductInfo';
import ProductImageGallery from '../../components/ProductImageGallery/ProductImageGallery';
import { FaSearch } from 'react-icons/fa'; 
import './subpage_2.css';


const fetchProductData = async (id) => {
    try {
        const response = await fetch(`/api/products/${id}`); 
        if (!response.ok) {
            throw new Error('Product not found or API call failed');
        }
        return await response.json(); 
    } catch (error) {
        console.error('Error fetching core product data:', error);
        return null;
    }
};

function SubPage2() {
    const { id } = useParams();
    const navigate = useNavigate(); 
    const inputRef = useRef(null); 
    
    const [productDetail, setProductDetail] = useState(null);
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [shopComparison, setShopComparison] = useState([]); 
    const [detailHtml, setDetailHtml] = useState(''); 
    const [specsHtml, setSpecsHtml] = useState(''); 
    const [activeTab, setActiveTab] = useState('description'); 
    
    // ⭐ 리뷰 정렬 순서 상태 추가
    const [reviewSortOrder, setReviewSortOrder] = useState(''); // 초기값: 빈 문자열 (기본 순서)
    
    const [searchTerm, setSearchTerm] = useState(''); 

    // ⭐ 브라우저 타이틀 변경 로직
    useEffect(() => {
        if (loading) {
            document.title = '로딩 중...';
        } else if (productDetail && productDetail.product) {
            // 로딩 완료 후: [상품 이름] : 가구모아 | GaguMoa
            document.title = `${productDetail.product.name} : 가구모아 | GaguMoa`;
        } else {
            // 상품을 찾을 수 없는 경우
            document.title = '상품을 찾을 수 없습니다 : 가구모아 | GaguMoa';
        }
    }, [loading, productDetail]);

    useEffect(() => {
        const loadProductData = async () => {
            setLoading(true);
            try {
                const coreProduct = await fetchProductData(id); 
                
                if (!coreProduct) {
                    setProductDetail(null);
                    return; 
                }
                
                let reviewsData = [];
                let shopComparisonData = [];
                let detailHtmlData = ''; 
                let specsHtmlData = ''; 
                
                if (coreProduct.id && coreProduct.detailUrl) {
                    const [reviewsResult, shopsResult, detailHtmlResult, specsHtmlResult] = await Promise.all([ 
                        fetchProductReviews(coreProduct.id), 
                        fetchShopComparison(coreProduct.detailUrl),
                        fetchProductDetailHtml(coreProduct.id),
                        fetchProductSpecsHtml(coreProduct.id) 
                    ]);
                    
                    reviewsData = reviewsResult;
                    shopComparisonData = shopsResult;
                    detailHtmlData = detailHtmlResult; 
                    specsHtmlData = specsHtmlResult; 
                }
                
                const reviewCount = reviewsData.length;
                const averageRating = reviewCount > 0 
                    ? (reviewsData.reduce((sum, r) => sum + r.rating, 0) / reviewCount).toFixed(1)
                    : "0.0";
                    
                const detailsData = { 
                    reviews: reviewsData,
                    rating: averageRating,
                    reviewCount: reviewCount
                };

                setProductDetail({
                    product: coreProduct, 
                    details: detailsData 
                });
                
                setReviews(reviewsData); 
                setShopComparison(shopComparisonData);
                setDetailHtml(detailHtmlData); 
                setSpecsHtml(specsHtmlData); 

            } catch (error) {
                console.error("Failed to load product page data:", error);
                setProductDetail(null);
            } finally {
                setLoading(false);
            }
        };

        if (id) {
            loadProductData();
        }
    }, [id]);

    const handleSearch = () => {
        const encoded = encodeURIComponent(searchTerm.trim());
        if (encoded) {
            navigate(`/subpage_1?search=${encoded}`); 
        }
    };


    // ⭐⭐ 별 간격 문제 해결을 위해 HTML 구조를 변경합니다. ⭐⭐
    const renderStars = (rating) => {
        // 별의 평점을 0.5 단위로 반올림
        const roundedRating = Math.round(rating * 2) / 2; 
        const fullStars = Math.floor(roundedRating);
        const halfStar = roundedRating % 1 >= 0.5 ? 1 : 0;
        const emptyStars = 5 - fullStars - halfStar;
        
        // 모든 별을 단일 .stars 컨테이너 안에 렌더링합니다.
        // CSS에서 .review-rating .stars에 letter-spacing을 설정했으므로, 
        // 이 컨테이너는 일관된 간격을 유지합니다.
        return (
            <span className="stars">
                {/* 채워진 별 (노란색) */}
                <span className="filled-stars">
                    {'★'.repeat(fullStars)}
                    {halfStar > 0 ? '★' : ''}
                </span>
                {/* 빈 별 (회색) */}
                <span className="empty-stars">
                    {'★'.repeat(emptyStars)}
                </span>
            </span>
        );
    };

    const renderTabContent = () => {
        
        // ⭐ 리뷰 정렬 로직 적용
        const sortedReviews = [...reviews].sort((a, b) => {
            if (reviewSortOrder === 'highToLow') {
                return b.rating - a.rating; // 별점 높은순 (내림차순)
            }
            if (reviewSortOrder === 'lowToHigh') {
                return a.rating - b.rating; // 별점 낮은순 (오름차순)
            }
            return 0; // reviewSortOrder가 ''일 경우 기본 순서 유지
        });
        
        // ⭐⭐ 수정: .tab-content 래퍼를 제거하고 콘텐츠만 반환합니다. ⭐⭐
        switch (activeTab) {
            case 'description':
                return (
                    <div 
                        className="product-detail-html"
                        dangerouslySetInnerHTML={{ __html: detailHtml }} 
                    />
                );
            case 'reviews':
                // ⭐ 정렬 버튼 클릭 핸들러 (토글 로직)
                const toggleSort = (order) => {
                    setReviewSortOrder(currentOrder => 
                        currentOrder === order ? '' : order // 현재 선택된 버튼을 다시 누르면 기본 순서('')로 토글
                    );
                };

                return (
                    <div className="review-section">
                        {/* ⭐ 리뷰 정렬 버튼 추가 */}
                        <div className="review-sort-buttons">
                            <button
                                className={reviewSortOrder === 'highToLow' ? 'active' : ''}
                                onClick={() => toggleSort('highToLow')} // 토글 로직 적용
                            >
                                별점 높은순
                            </button>
                            <button
                                className={reviewSortOrder === 'lowToHigh' ? 'active' : ''}
                                onClick={() => toggleSort('lowToHigh')} // 토글 로직 적용
                            >
                                별점 낮은순
                            </button>
                        </div>
                        
                        {sortedReviews.length > 0 ? (
                            // ⭐ 정렬된 리뷰 목록 사용
                            sortedReviews.map((review, index) => {
                                // ⭐⭐ 수정된 부분: 날짜 문자열에서 하이픈(-)을 공백으로 대체합니다. ⭐⭐
                                const displayDate = review.date.replace(/-/g, ' '); 
                                
                                return (
                                <div key={index} className="review-card">
                                    <div className="review-header">
                                        <div className="review-rating">
                                            <span className="reviewer-author">{review.author}</span>님
                                            <div style={{ display: 'inline-block'}}>
                                                {renderStars(review.rating)}
                                            </div>
                                        </div>
                                        {/* ⭐⭐ 수정된 부분: 하이픈이 제거된 날짜를 표시합니다. ⭐⭐ */}
                                        <div className="review-date">{displayDate}</div>
                                    </div>
                                    <p className="review-comment">{review.comment}</p>
                                </div>
                            )})
                        ) : (
                            <p>아직 등록된 리뷰가 없습니다.</p>
                        )}
                    </div>
                );
            case 'specs':
                // 백엔드에서 제거를 시도했으나, HTML 구조에 따라 잔여 텍스트가 남는 경우를 대비하여
                // 공백을 포괄하는 정규 표현식으로 최종 클리닝합니다.
                let cleanedSpecsHtml = specsHtml;
                // \s*를 사용하여 모든 종류의 공백을 포괄적으로 처리하고 모든 발생을 제거
                cleanedSpecsHtml = cleanedSpecsHtml.replace(/제품\s*상세\s*스펙/g, ''); 
                cleanedSpecsHtml = cleanedSpecsHtml.replace(/제품\s*상세\s*정보\s*제공/g, '');
                
                return (
                    <div 
                        className="product-specs-html" 
                        dangerouslySetInnerHTML={{ __html: cleanedSpecsHtml }} 
                    />
                );
            default:
                return null;
        }
    };

    if (loading) {
        // ⭐⭐⭐ 수정: 중앙 로딩 텍스트를 완전히 숨기고 아무것도 렌더링하지 않도록 null을 반환합니다. ⭐⭐⭐
        return null; 
    }

    if (!productDetail || !productDetail.product) { 
        return <div className="subpage2-container">상품 정보를 찾을 수 없습니다.</div>;
    }

    return (
        <div className="subpage2-container">
            <div className="page-title">
                <Link to="/">가구모아</Link>
            </div>
            
            <div className="search-bar">
                <input
                  type="text"
                  placeholder="검색"
                  ref={inputRef}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSearch();
                  }}
                />
                <button className="search-icon-button" onClick={handleSearch}><FaSearch /></button>
            </div>
            
            <hr className="search-to-product-divider" /> 
            
            <div className="top-section">
                <ProductImageGallery imageUrl={productDetail.product.imageUrl} /> 
                <div className="product-info-container">
                    <ProductInfo 
                        product={productDetail.product} 
                        details={productDetail.details} 
                        shopData={shopComparison} 
                    />
                </div>
            </div>

            <div className="product-tabs-container">
                <div className="tab-buttons">
                    <button 
                        className={activeTab === 'description' ? 'active' : ''}
                        onClick={() => setActiveTab('description')}
                    >
                        제품 정보
                    </button>
                    <button
                        className={activeTab === 'reviews' ? 'active' : ''}
                        onClick={() => setActiveTab('reviews')}
                    >
                        리뷰 ({productDetail.details.reviewCount})
                    </button>
                    <button
                        className={activeTab === 'specs' ? 'active' : ''}
                        onClick={() => setActiveTab('specs')}
                    >
                        상세스펙
                    </button>
                </div>

                <div className="tab-content-wrapper">
                    {/* ⭐⭐ 수정: renderTabContent에서 반환된 콘텐츠를 직접 래핑합니다. ⭐⭐ */}
                    {renderTabContent()}
                </div>
            </div>

        </div>
    );
}

export default SubPage2;