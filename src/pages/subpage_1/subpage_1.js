import { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import './subpage_1.css';
import { FaThList, FaThLarge, FaSearch } from 'react-icons/fa';

function useQuery() {
  return new URLSearchParams(useLocation().search);
}

const categories = ['침대', '의자', '책상', '소파', '책장', '인테리어', '옷장', '서랍장', '기타'];

const getCategoryFromName = (name) => {
  const lowerName = name.toLowerCase();
  if (lowerName.includes('침대')) {
    return '침대';
  }
  if (lowerName.includes('의자')) {
    return '의자';
  }
  if (lowerName.includes('책상')) {
    return '책상';
  }
  if (lowerName.includes('소파')) {
    return '소파';
  }
  if (lowerName.includes('책장')) {
    return '책장';
  }
    if (lowerName.includes('인테리어')) {
    return '인테리어';
  }
    if (lowerName.includes('옷장')) {
    return '옷장';
  }
    if (lowerName.includes('서랍장')) {
    return '서랍장';
  }
  return '기타';
};

function SubPage1() {
  const query = useQuery();
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const suggestionRef = useRef(null);
  const initialSearch = query.get('search') || query.get('keyword') || '';
  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [committedSearchTerm, setCommittedSearchTerm] = useState(initialSearch);
  // ⭐⭐⭐ 수정: selectedShops 상태 제거 ⭐⭐⭐
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [tempMinPrice, setTempMinPrice] = useState('');
  const [tempMaxPrice, setTempMaxPrice] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [isListView, setIsListView] = useState(false);
  const [searchCommitted, setSearchCommitted] = useState(initialSearch !== '');
  const [sortOrder, setSortOrder] = useState(''); // 초기값: 빈 문자열로 설정
  const [products, setProducts] = useState([]); 
  // ⭐⭐⭐ 수정: availableShops 상태 제거 ⭐⭐⭐
  const itemsPerPage = 18;

  // committedSearchTerm이 변경될 때마다 백엔드에 검색어와 함께 요청
  useEffect(() => {
    inputRef.current?.focus();

    // 1. 카테고리 자동 선택 로직
    const initialCategory = categories.find(cat => committedSearchTerm.toLowerCase().includes(cat.toLowerCase()));
    if (initialCategory && !selectedCategories.includes(initialCategory)) {
        setSelectedCategories([initialCategory]);
    } else if (!initialCategory && committedSearchTerm === '') {
        setSelectedCategories([]);
    }

    // 2. 백엔드 API 호출
    const fetchProducts = () => {
        let url = '/api/products';
        const search = committedSearchTerm.trim();

        if (search) {
            url = `/api/products?search=${encodeURIComponent(search)}`; 
        }
        
        console.log(`Fetching products from: ${url}`);

        fetch(url)
          .then(response => {
            if (!response.ok) {
              throw new Error('Network response was not ok');
            }
            return response.json();
          })
          .then(data => {
            setProducts(data);
            // ⭐⭐⭐ 수정: availableShops 추출 로직 제거 ⭐⭐⭐
          })
          .catch(error => {
            console.error('Error fetching data:', error);
            setProducts([]);
            // ⭐⭐⭐ 수정: availableShops 실패 시 초기화 로직 제거 ⭐⭐⭐
          });
    };
    
    fetchProducts();
    
    // committedSearchTerm이 변경될 때마다 실행
  }, [committedSearchTerm]); 

  const handleSearch = () => {
    const term = searchTerm.trim();
    const encoded = encodeURIComponent(term);
    
    // URL 업데이트
    navigate(`/subpage_1?search=${encoded}`);
    
    // committedSearchTerm을 업데이트하여 위에 수정된 useEffect를 트리거
    setCommittedSearchTerm(term); 
    setSearchCommitted(true);
    setCurrentPage(1);
  };

  // 가격 검색 버튼 클릭시 필터 적용
  const handlePriceSearch = () => {
    setMinPrice(tempMinPrice);
    setMaxPrice(tempMaxPrice);
    setCurrentPage(1);
  };

  const toggleFilter = (value, setter, prev) => {
    setter(prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]);
  };

  // ⭐⭐ 수정: 드롭다운 변경 핸들러로 변경 ⭐⭐
  const handleSortChange = (e) => {
    setSortOrder(e.target.value);
    setCurrentPage(1);
  };
  // ⭐⭐ 수정 끝 ⭐⭐

  const filteredProducts = products.filter((product) => {
    // ⭐⭐⭐ 수정: matchesShop 필터링 로직 제거 ⭐⭐⭐
    
    // Note: product.brand는 이제 쇼핑몰 필터에 사용되지 않지만,
    // product.brand는 여전히 존재하므로, 다른 필터와 충돌하지 않도록
    // matchesBrand와 같은 필터는 제거된 것으로 간주합니다.
    
    // 백엔드 검색 결과에 대해 클라이언트 측 카테고리 필터 적용
    const matchesCategory = selectedCategories.length === 0 || selectedCategories.includes(getCategoryFromName(product.name));
    
    const matchesMin = minPrice === '' || product.price >= parseInt(minPrice);
    const matchesMax = maxPrice === '' || product.price <= parseInt(maxPrice);
    
    // ⭐⭐⭐ 수정: matchesShop 필터링 제거 ⭐⭐⭐
    return matchesCategory && matchesMin && matchesMax;
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortOrder === 'lowToHigh') return a.price - b.price;
    if (sortOrder === 'highToLow') return b.price - a.price;
    return 0;
  });

  const totalPages = Math.ceil(sortedProducts.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const visibleProducts = sortedProducts.slice(startIndex, startIndex + itemsPerPage);

  return (
    <div className="subpage-container">
      <div className="page-title">
        <Link to="/">가구모아</Link>
      </div>

      <div className="search-bar" ref={suggestionRef}>
        <input
          type="text"
          placeholder="검색"
          ref={inputRef}
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleSearch();
          }}
        />
        <button className="search-icon-button" onClick={handleSearch}><FaSearch /></button>
      </div>

      <div className="detail-filter-box">
        <div className="detail-filter-row">
          <div className="detail-filter-label">카테고리</div>
          <div className="detail-filter-options">
            {categories.map((cat) => (
              <label key={cat}>
                <input
                  type="checkbox"
                  checked={selectedCategories.includes(cat)}
                  onChange={() => toggleFilter(cat, setSelectedCategories, selectedCategories)}
                /> {cat}
              </label>
            ))}
          </div>
        </div>
        
        {/* ⭐⭐⭐ 수정: '쇼핑몰 종류' 필터 영역 전체 제거 ⭐⭐⭐ */}
        
        <div className="detail-filter-row">
          <div className="detail-filter-label">가격</div>
          <div className="price-filter-inputs">
            <input
              type="number"
              value={tempMinPrice}
              onChange={(e) => setTempMinPrice(e.target.value)}
              placeholder="최소"
            />
            <span>~</span>
            <input
              type="number"
              value={tempMaxPrice}
              onChange={(e) => setTempMaxPrice(e.target.value)}
              placeholder="최대"
            />
            <button onClick={handlePriceSearch}>검색</button>
          </div>
        </div>
      </div>

      <div className="filter-bar">
        {searchCommitted && (
          <div className="result-count">총 {filteredProducts.length}개의 검색 결과</div>
        )}
        
        {/* ⭐⭐⭐ 수정: 정렬 버튼을 드롭다운으로 변경 ⭐⭐⭐ */}
        <div className="sort-options">
          <select 
            className="sort-dropdown"
            value={sortOrder}
            onChange={handleSortChange}
          >
            <option value="">정렬 선택</option>
            <option value="lowToHigh">가격 낮은순</option>
            <option value="highToLow">가격 높은순</option>
          </select>
        </div>
        {/* ⭐⭐⭐ 수정 끝 ⭐⭐⭐ */}

        <div className="toggle-view-button-wrapper-inline">
          <button
            onClick={() => setIsListView((prev) => !prev)}
            className="toggle-view-button"
            title={isListView ? '카드형 보기' : '리스트형 보기'}
          >
            {isListView ? <FaThLarge /> : <FaThList />}
          </button>
        </div>
      </div>

      <hr className="divider" />

      <div className={`product-grid ${isListView ? 'list-layout' : 'grid-layout'}`}>
        {visibleProducts.length > 0 ? (
          visibleProducts.map((item) => (
            <div
              className="product-card"
              key={item.id}
              onClick={() => navigate(`/subpage_2/${item.id}`, { state: { product: item } })}
              style={{ cursor: 'pointer' }}
            >
              <img 
                src={`/api/image-proxy?url=${encodeURIComponent(item.imageUrl)}`} 
                alt={item.name} 
                className={isListView ? 'list-image' : ''} // ⭐ 추가
              />
              <div className="product-card-content">
                <h4>{item.name}</h4>
                <p>{item.price.toLocaleString()}원</p>
              </div>
            </div>
          ))
        ) : (
          /* 검색 결과가 없을 때 null을 반환하여 아무것도 렌더링하지 않음 */
          null
        )}
      </div>

      {totalPages > 1 && (
        <div className="pagination">
          {Array.from({ length: totalPages }, (_, i) => (
            <button
              key={i}
              onClick={() => setCurrentPage(i + 1)}
              className={currentPage === i + 1 ? 'active' : ''}
            >
              {i + 1}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default SubPage1;