import ProductCard from '../ProductCard/ProductCard';
import './ProductList.css';

function ProductList() {
  const products = [
    {
      id: 1,
      image: 'https://via.placeholder.com/240x160?text=소파',
      name: '럭셔리 소파',
      price: 99000
    },
    {
      id: 2,
      image: 'https://via.placeholder.com/240x160?text=책상',
      name: '모던 책상',
      price: 75000
    },
    {
      id: 3,
      image: 'https://via.placeholder.com/240x160?text=의자',
      name: '편안한 의자',
      price: 45000
    },
  ];

  return (
    <div className="product-list">
      {products.map(product => (
        <ProductCard 
          key={product.id}
          image={product.image}
          name={product.name}
          price={product.price}
        />
      ))}
    </div>
  );
}

export default ProductList;
