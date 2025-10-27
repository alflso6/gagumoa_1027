// src/components/ProductReviews/ProductReviews.js

import React from 'react';

function ProductReviews({ reviews }) {
  if (!reviews || reviews.length === 0) {
    return <p>아직 등록된 리뷰가 없습니다.</p>;
  }

  // 리뷰 제목과 본문을 분리하는 로직을 수정
  const getTitleAndBody = (comment) => {
    // 첫 문장을 제목으로 가정합니다.
    const firstSentenceEnd = comment.indexOf('.');
    let title = comment;
    let body = '';
    
    if (firstSentenceEnd !== -1) {
      title = comment.substring(0, firstSentenceEnd + 1);
      body = comment.substring(firstSentenceEnd + 1).trim();
    } else {
      title = comment;
    }
    
    return { title, body };
  };

  return (
    <div className="review-section">
      <h3>고객 리뷰 ({reviews.length}개)</h3>
      {/* ⭐⭐⭐ review-filter-bar div가 제거되었습니다. ⭐⭐⭐ */}
      
      {reviews.map((review, index) => {
        const { title, body } = getTitleAndBody(review.comment);
        // 별점 로직을 위한 반올림 값 계산 및 백엔드 연동
        const roundedRating = Math.round(review.rating);
        
        return (
          <div key={index} className="review-card">
            <div className="review-header">
              <div className="review-rating">
                {/* 별점 렌더링 로직: 채워진 별과 빈 별을 조합하여 5점 만점 시각화 */}
                <span className="stars">
                  <span className="filled-stars">{"★".repeat(roundedRating)}</span>
                  <span className="empty-stars">{"☆".repeat(5 - roundedRating)}</span>
                </span>
                <span className="rating-text">{review.rating} / 5</span>
              </div>
              <span className="review-date">{review.date}</span>
            </div>
            {title && <h4 className="review-title">{title}</h4>}
            {body && <p className="review-comment">{body}</p>}
            <div className="review-meta">
              <span className="reviewer-author">{review.author}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default ProductReviews;