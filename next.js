(() => {
  'use strict';

  const CARDS = window.FORTUNE_CARDS || [];
  const $ = (selector) => document.querySelector(selector);
  let toastTimer = null;

  function showToast(message) {
    const toast = $('#toast');
    if (!toast) return;

    toast.textContent = message;
    toast.classList.add('show');

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('show');
    }, 2400);
  }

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

  function getSelectedCard() {
    const params = new URLSearchParams(window.location.search);
    const cardId = params.get('card');

    if (!cardId) return null;
    return CARDS.find((item) => item.id === cardId) || null;
  }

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

  function saveCardImage(card) {
    if (!card) {
      showToast('저장할 카드가 없습니다.');
      return;
    }

    const imagePath = `cards/${card.id}.webp`;
    const fileName = `하루한장_운세카드_${card.id}_${card.series}.webp`;

    if (window.location.protocol === 'file:') {
      $('#overlay-preview').src = imagePath;
      $('#img-overlay').hidden = false;
      return;
    }

    const link = document.createElement('a');
    link.href = imagePath;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('카드 이미지를 저장했습니다!');
  }

  function buildShareText(card) {
    return [
      `[하루 한장 - 오늘의 운세]`,
      `카드: No.${card.id} ${card.series} (${card.color})`,
      `• 학업운: ${card.study}`,
      `• 연애운: ${card.love}`,
      `• 우정운: ${card.friend}`
    ].join('\n');
  }

  async function copyFromElement(element) {
    if (!element) return false;
    const text = element.value;

    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (e) {
      // fallback 실행
    }

    element.focus();
    element.select();
    element.setSelectionRange(0, text.length);
    try {
      return document.execCommand('copy');
    } catch (err) {
      return false;
    }
  }

  async function shareResult(card) {
    if (!card) {
      showToast('공유할 카드가 없습니다.');
      return;
    }

    const shareText = buildShareText(card);
    const shareUrl = window.location.href;

    const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    if (isMobile && navigator.share) {
      try {
        await navigator.share({
          title: `오늘의 운세 - ${card.series}`,
          text: shareText,
          url: shareUrl
        });
        return;
      } catch (err) {
        if (err.name === 'AbortError') return;
      }
    }

    const shareOverlay = $('#share-overlay');
    const shareBox = $('#share-text-box');
    const urlBox = $('#share-url-box');

    shareBox.rows = 7;
    shareBox.value = shareText;
    urlBox.value = shareUrl;
    shareOverlay.hidden = false;
  }

  function init() {
    makeSky();

    const selectedCard = getSelectedCard();
    renderResult(selectedCard);

    $('#btn-retry').addEventListener('click', () => {
      window.location.href = 'index.html?retry=1';
    });

    $('#btn-home').addEventListener('click', () => {
      window.location.href = 'index.html';
    });
    
    $('#btn-save').addEventListener('click', () => {
      saveCardImage(selectedCard);
    });

    $('#btn-share').addEventListener('click', () => {
      shareResult(selectedCard);
    });

    $('#btn-close-overlay').addEventListener('click', () => {
      $('#img-overlay').hidden = true;
    });

    $('#btn-copy-share').addEventListener('click', async () => {
      const ok = await copyFromElement($('#share-text-box'));
      showToast(ok ? '운세 결과가 복사되었습니다!' : '텍스트를 직접 선택해 복사해 주세요.');
    });

    $('#btn-copy-url').addEventListener('click', async () => {
      const ok = await copyFromElement($('#share-url-box'));
      showToast(ok ? '결과 페이지 링크가 복사되었습니다!' : '링크를 직접 선택해 복사해 주세요.');
    });

    $('#btn-close-share').addEventListener('click', () => {
      $('#share-overlay').hidden = true;
    });
  }

  init();
})();