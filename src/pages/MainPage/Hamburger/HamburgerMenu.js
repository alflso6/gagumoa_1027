import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./HamburgerMenu.css";

function HamburgerMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const [nickname, setNickname] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const navigate = useNavigate();

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  useEffect(() => {
    const loginUser = JSON.parse(localStorage.getItem("loginUser"));

    if (loginUser) {
      setNickname(loginUser.nickname);
      setIsLoggedIn(true);
    } else {
      setNickname("");
      setIsLoggedIn(false);
    }
  }, [isOpen]);

  const handleLogout = () => {
    localStorage.removeItem("loginUser"); 
    setIsLoggedIn(false);
    setNickname("");
    alert("로그아웃 되었습니다.");
    setIsOpen(false);
    navigate("/login");
  };

  return (
    <div className="Hamburger-menu">
      {!isOpen && (
        <div className="menu-icon" onClick={toggleMenu}>
          <div className="line"></div>
          <div className="line"></div>
          <div className="line"></div>
        </div>
      )}

      {isOpen && (
        <ul className="menu-list show">
          <li className="menu-icon-inside" onClick={toggleMenu}>
            <div className="line rotate-top"></div>
            <div className="line hide-middle"></div>
            <div className="line rotate-bottom"></div>
          </li>

          <li className="menu-nickname">
            {isLoggedIn ? `👋 ${nickname}님 안녕하세요!` : "로그인을 해주세요"}
          </li>

          {isLoggedIn ? (
            <li><button onClick={handleLogout}>로그아웃</button></li>
          ) : (
            <li><Link to="/login" onClick={toggleMenu}>로그인</Link></li>
          )}

          <li><Link to="#">침대</Link></li>
          <li><Link to="#">의자</Link></li>
          <li><Link to="#">소파</Link></li>
          <li><Link to="#">책상</Link></li>
          <li><Link to="#">기타</Link></li>
        </ul>
      )}
    </div>
  );
}

export default HamburgerMenu;
