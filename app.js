
(() => {
  'use strict';

  // cards.js에 저장된 카드 정보 불러오기
  const CARDS = window.FORTUNE_CARDS;

  const $ = (selector) => document.querySelector(selector);

  let chosen = false;

  // 화면 전환
  function showScreen(name) {
    $('#screen-start').hidden = name !== 'start';
    $('#screen-pick').hidden = name !== 'pick';

    window.scrollTo(0, 0);
  }

  // 밤하늘 별 생성
  function makeSky() {
    const sky = $('#sky');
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

  // 카드 순서 무작위로 섞기
  function shuffled(array) {
    const result = [...array];

    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));

      [result[i], result[j]] = [result[j], result[i]];
    }

    return result;
  }

  // 카드 선택 화면 만들기
  function deal() {
    chosen = false;

    showScreen('pick');

    const deck = $('#deck');
    const title = $('#pick-title');
    const actions = $('#pick-actions');

    deck.innerHTML = '';
    actions.hidden = true;

    title.textContent = '마음이 가는 카드 한 장을 골라 주세요';

    const cards = shuffled(CARDS);

    cards.forEach((card, index) => {
      const button = document.createElement('button');

      button.type = 'button';
      button.className = 'card';
      button.setAttribute('aria-label', `${index + 1}번째 카드`);

      button.innerHTML = `
        <span class="card-inner">
          <span class="card-face card-back"></span>
          <span class="card-face card-front"></span>
        </span>
      `;

      button.addEventListener('click', () => {
        choose(button, card);
      });

      deck.appendChild(button);
    });
  }

  // 카드 한 장 선택 및 뒤집기
  function choose(selectedElement, card) {
    if (chosen) return;

    chosen = true;

    const cards = document.querySelectorAll('.card');

    // 선택하지 않은 카드 흐리게 만들기
    cards.forEach((element) => {
      element.disabled = true;

      if (element !== selectedElement) {
        element.classList.add('is-dimmed');
      }
    });

    // 카드 앞면 이미지는 표시하지 않고 뒤집기만 실행
    selectedElement.classList.add('is-flipped');

    // 안내 문구 변경
    $('#pick-title').textContent = '당신이 선택한 카드를 확인하고 있습니다';

    // 뒤집기 애니메이션이 끝난 후 다음 페이지로 이동
    setTimeout(() => {
      window.location.href =
        `next.html?card=${encodeURIComponent(card.id)}`;
    }, 900);
  }

  // 다시 뽑기
  function redo() {
    deal();
  }

  // 처음 화면으로 돌아가기
  function goHome() {
    chosen = false;
    showScreen('start');
  }

  // 초기 실행
  function init() {
    if (!CARDS || CARDS.length !== 16) {
      $('#pick-title').textContent = '카드 정보를 불러오지 못했습니다.';
      return;
    }

    makeSky();

    // 시작 버튼
    $('#btn-start').addEventListener('click', deal);

    // 다시 뽑기 버튼
    $('#btn-redo').addEventListener('click', redo);

    // 처음으로 버튼
    $('#btn-home').addEventListener('click', goHome);

    // 카드 뒷면 이미지 미리 불러오기
    const backImage = new Image();
    backImage.src = window.FORTUNE_BACK || 'cards/back.webp';

    // 첫 화면 표시
    showScreen('start');
  }

  init();
})();

