import { Routes, Route, useLocation } from 'react-router-dom';
import MainPage from './pages/MainPage/MainPage';
import LoginPage from './pages/LoginPage/LoginPage';
import SignUpForm from './pages/LoginPage/SignUpForm/SignUpForm';
import SubPage1 from './pages/subpage_1/subpage_1';
import SubPage2 from './pages/subpage_2/subpage_2';
import './App.css'; 

function App() {
  const location = useLocation();
  const path = location.pathname;

  let paddingTop = '0px';

  if (path === '/' || path === '/main') {
    paddingTop = '40px';
  } else if (path === '/subpage_1') {
    paddingTop = '0px';
  }

  return (
    <div style={{ paddingTop }}>
      <Routes>
        <Route path="/" element={<MainPage />} />
        <Route path="/main" element={<MainPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignUpForm />} /> 
        <Route path="/subpage_1" element={<SubPage1 />} />
        <Route path="/subpage_2/:id" element={<SubPage2 />} />
        <Route path="/subpage_2" element={<SubPage2 />} />
      </Routes>
    </div>
  );
}

export default App;