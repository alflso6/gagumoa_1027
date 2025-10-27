import React, { useState } from 'react';
import './SignUpForm.css';
import { useNavigate } from 'react-router-dom';
import { FaUser, FaLock, FaEnvelope, FaPhone, FaBirthdayCake, FaEye, FaEyeSlash } from 'react-icons/fa';

function SignUpForm() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    nickname: '',
    username: '',
    password: '',
    confirmPassword: '',
    birth: '',
    gender: '',
    email: '',
    phone: '',
  });

  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.nickname) newErrors.nickname = '닉네임을 입력하세요.';
    if (!formData.username) newErrors.username = '아이디를 입력하세요.';
    if (formData.password.length < 8) newErrors.password = '비밀번호는 최소 8자 이상이어야 합니다.';
    if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = '비밀번호가 일치하지 않습니다.';
    if (!formData.birth) newErrors.birth = '생년월일을 입력하세요.';
    if (!formData.gender) newErrors.gender = '성별을 선택하세요.';
    if (!formData.email.includes('@')) newErrors.email = '이메일 형식이 올바르지 않습니다.';
    if (!formData.phone.match(/^\d{11}$/)) newErrors.phone = '전화번호는 11자리 숫자여야 합니다.';
    return newErrors;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const newErrors = validate();

    const existingUsers = JSON.parse(localStorage.getItem('users')) || [];
    const duplicate = existingUsers.find(user => user.username === formData.username);

    if (duplicate) {
      alert('이미 존재하는 아이디입니다.');
      return;
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
    } else {
      const updatedUsers = [...existingUsers, formData];
      localStorage.setItem('users', JSON.stringify(updatedUsers));
      alert('회원가입이 완료되었습니다!');
      navigate('/login');
    }
  };

  const checkUsernameDuplicate = () => {
    const existingUsers = JSON.parse(localStorage.getItem('users')) || [];
    const duplicate = existingUsers.find(user => user.username === formData.username);

    if (!formData.username) {
      alert('아이디를 먼저 입력해주세요.');
      return;
    }

    if (duplicate) {
      alert('이미 사용 중인 아이디입니다.');
    } else {
      alert('사용 가능한 아이디입니다!');
    }
  };

  return (
    <div className="signup-container">
      <div className="signup-card">
        <h2>회원가입</h2>
        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <FaUser className="input-icon" />
            <input type="text" name="nickname" placeholder="닉네임" value={formData.nickname} onChange={handleChange} />
          </div>
          {errors.nickname && <p className="error-text">{errors.nickname}</p>}

          <div className="input-group with-button">
            <FaUser className="input-icon" />
            <input type="text" name="username" placeholder="아이디" value={formData.username} onChange={handleChange} />
            <button type="button" className="check-btn" onClick={checkUsernameDuplicate}>중복확인</button>
          </div>
          {errors.username && <p className="error-text">{errors.username}</p>}

          <div className="input-group">
            <FaLock className="input-icon" />
            <input
              type={showPassword ? 'text' : 'password'}
              name="password"
              placeholder="비밀번호"
              value={formData.password}
              onChange={handleChange}
            />
            <span className="eye-icon" onClick={() => setShowPassword(!showPassword)}>
              {showPassword ? <FaEyeSlash /> : <FaEye />}
            </span>
          </div>
          {errors.password && <p className="error-text">{errors.password}</p>}

          <div className="input-group">
            <FaLock className="input-icon" />
            <input
              type={showConfirm ? 'text' : 'password'}
              name="confirmPassword"
              placeholder="비밀번호 확인"
              value={formData.confirmPassword}
              onChange={handleChange}
            />
            <span className="eye-icon" onClick={() => setShowConfirm(!showConfirm)}>
              {showConfirm ? <FaEyeSlash /> : <FaEye />}
            </span>
          </div>
          {errors.confirmPassword && <p className="error-text">{errors.confirmPassword}</p>}

          <div className="input-group">
            <FaBirthdayCake className="input-icon" />
            <input type="date" name="birth" value={formData.birth} onChange={handleChange} />
          </div>
          {errors.birth && <p className="error-text">{errors.birth}</p>}

          <div className="radio-group">
            <label>
              <input type="radio" name="gender" value="남성" checked={formData.gender === '남성'} onChange={handleChange} />
              <span className="custom-radio" /> 남
            </label>
            <label>
              <input type="radio" name="gender" value="여성" checked={formData.gender === '여성'} onChange={handleChange} />
              <span className="custom-radio" /> 여
            </label>
          </div>
          {errors.gender && <p className="error-text">{errors.gender}</p>}

          <div className="input-group">
            <FaEnvelope className="input-icon" />
            <input type="text" name="email" placeholder="이메일" value={formData.email} onChange={handleChange} />
          </div>
          {errors.email && <p className="error-text">{errors.email}</p>}
  
          <div className="input-group">
            <FaPhone className="input-icon" />
            <input type="text" name="phone" placeholder="휴대폰 번호 (숫자만)" value={formData.phone} onChange={handleChange} />
          </div>
          {errors.phone && <p className="error-text">{errors.phone}</p>}

          <button className="signup-btn" type="submit">회원가입</button>
        </form>
        <p className="login-link">이미 계정이 있으신가요? <span onClick={() => navigate('/login')}>로그인</span></p>
      </div>
    </div>
  );
}

export default SignUpForm;
