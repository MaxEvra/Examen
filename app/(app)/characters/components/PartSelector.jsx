import React from 'react';

function PartSelector({ partKey, onPrev, onNext, currentIndex, totalCount }) {
  return (
    <div className="selector-item">
      <h3>{partKey.toUpperCase()}</h3>
      <div className="selector-nav">
        <button onClick={onPrev}>{'<'}</button>
        <span>{currentIndex} / {totalCount}</span>
        <button onClick={onNext}>{'>'}</button>
      </div>
    </div>
  );
}

export default PartSelector;
