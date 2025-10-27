import { Link } from 'react-router-dom';
import './Body.css';
import SearchBar from '../../../components/SearchBar/SearchBar';

function Body() {
  return (
    <div className="body-container">
      <h1 className="title">
        <Link to="/" className="title-link">가구모아</Link>
      </h1>
      <SearchBar />
    </div>
  );
}

export default Body;
