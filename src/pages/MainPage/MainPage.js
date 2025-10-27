import './MainPage.css';
/*import HamburgerMenu from './Hamburger/HamburgerMenu';*/ /*<HamburgerMenu />* 9번줄*/
import BodyContent from './Body/Body';
import Icons from '../../components/IconButton/Icons'; 

function MainPage() {
  return (
    <div className="main-page">
      
      <BodyContent />
      <Icons />
    </div>
  );
}

export default MainPage;
