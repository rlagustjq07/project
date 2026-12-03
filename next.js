(() => {
  'use strict';

  const CARDS = window.FORTUNE_CARDS || [];
  const $ = (selector) => document.querySelector(selector);

  // 밤하늘 별 배경 생성
  function makeSky() {
    const sky = $('#sky');
    if (!sky) return;

    let html = '';
    for (let i = 0; i < 70; i++) {
      const big = i % 9 === 0 ? 'big' : '';
      const left = Math.random() * 100;
      const top = Math.random() * 100;
      const delay = Math.random() * 4;
      const duration = 3 + Math.random() * 4;

      html += `
        <i class="${big}"
           style="left:${left}%;
                  top:${top}%;
                  animation-delay:${delay}s;
                  animation-duration:${duration}s">
        </i>
      `;
    }
    sky.innerHTML = html;
  }

  // 주소창(?card=01)에서 선택한 카드 번호 찾기
  function getSelectedCard() {
    const params = new URLSearchParams(window.location.search);
    const cardId = params.get('card');

    if (!cardId) return null;
    return CARDS.find((item) => item.id === cardId) || null;
  }

  // 카드 앞면 이미지와 상세 운세 화면에 그리기
  function renderResult(card) {
    const resultEl = $('#result');

    if (!card) {
      resultEl.innerHTML = `
        <p class="revisit">선택된 카드 정보를 찾을 수 없습니다</p>
        <h2 class="result-title">카드를 먼저 선택해 주세요</h2>
        <p class="result-color">메인 화면으로 돌아가 카드를 뽑아 보세요.</p>
      `;
      return;
    }

    const imagePath = `cards/${card.id}.webp`;

    resultEl.innerHTML = `
      <span class="revisit">No.${card.id} · 오늘 당신이 선택한 카드</span>

      <img
        class="result-card"
        src="${imagePath}"
        alt="${card.series} - ${card.color} 운세 카드"
      >

      <h2 class="result-title">${card.series}</h2>

      <p class="result-color">
        <span class="swatch" style="background-color: ${card.hex};" aria-hidden="true"></span>
        오늘의 행운색 : ${card.color}
      </p>

      <div class="panel">
        <ul class="areas">
          <li>
            <b>학업운</b>
            <span>${card.study}</span>
          </li>
          <li>
            <b>연애운</b>
            <span>${card.love}</span>
          </li>
          <li>
            <b>우정운</b>
            <span>${card.friend}</span>
          </li>
        </ul>
      </div>
    `;
  }

  function init() {
    makeSky();

    const selectedCard = getSelectedCard();
    renderResult(selectedCard);

    // 다시 뽑기 버튼 누르면 첫 화면으로 이동
    $('#btn-retry').addEventListener('click', () => {
      window.location.href = 'index.html';
    });
  }

  init();
})();
