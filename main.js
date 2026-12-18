// カードデータ
import { cards } from './cards/data/cards.js';
import { categories } from './cards/data/categories.js';
import { specialStories } from './cards/data/specialStories.js';

const drawButton = document.getElementById('drawButton');
const cardsContainer = document.getElementById('cardsContainer');
const resultButton = document.getElementById('resultButton');
const againButton = document.getElementById('againButton');
const hint = document.getElementById('hint');
const cardOverlay = document.getElementById('cardOverlay');
const overlayCard = document.getElementById('overlayCard');
const storyResult = document.getElementById('storyResult');
const storyTitle = document.getElementById('storyTitle');
const storyText = document.getElementById('storyText');

let currentCards = [];

// 今回引くカテゴリー（男性・アイテム・状況）
const drawCategories = categories
  .filter(category =>
    ['hero', 'item', 'situation'].includes(category.id)
  )
  .map(category => category.id);

const categoryName = id =>
  (categories.find(category => category.id === id) || {}).name || id;

// ボタンは常に画面下の同じ場所。状態で出し分けるだけ
function setAction(state) {
  drawButton.classList.toggle('hidden', state !== 'draw');
  resultButton.classList.toggle('hidden', state !== 'result');
  againButton.classList.toggle('hidden', state !== 'again');
}

// カードを引く
function drawCards() {
  return drawCategories.map(category => {
    const categoryCards = cards.filter(
      card => card.category === category
    );

    if (categoryCards.length === 0) {
      console.error(`カテゴリー「${category}」のカードがありません`);
      return null;
    }

    const randomIndex = Math.floor(
      Math.random() * categoryCards.length
    );

    return categoryCards[randomIndex];
  }).filter(Boolean);
}

function showCards(selectedCards) {
  cardsContainer.innerHTML = '';
  storyResult.classList.add('hidden');
  setAction('none');
  hint.textContent = 'カードをタップしてめくってください';

  selectedCards.forEach((card) => {
    const slot = document.createElement('div');
    slot.className = 'card-slot';

    const cardElement = document.createElement('div');
    cardElement.className = 'playing-card';
    cardElement.setAttribute('role', 'button');
    cardElement.setAttribute('tabindex', '0');
    cardElement.setAttribute('aria-label', '裏向きのカード。クリックしてめくる');

    // カードの上は絵だけ。名前とレアリティはカードの下
    cardElement.innerHTML = `
      <div class="card-inner">
        <div class="card-front">
          <span class="moon">☾</span>
          <p>${categoryName(card.category)}</p>
        </div>
        <div class="card-back rarity-${card.rarity}">
          ${card.image ? `<img src="${card.image}" alt="${card.name}" onerror="this.remove()">` : ''}
          <span class="no-image-name">${card.name}</span>
        </div>
      </div>
    `;

    const caption = document.createElement('div');
    caption.className = 'card-caption hidden';
    caption.innerHTML = `
      <div class="card-name">${card.name}</div>
      <div class="card-meta">${categoryName(card.category)}／${card.rarity}</div>
    `;

    function flipCard() {
      if (cardElement.classList.contains('flipped')) {
        // めくり済みのカードは、タップで大きく見られる
        openOverlay(card, cardElement);
        return;
      }

      cardElement.classList.add('flipped');
      caption.classList.remove('hidden');

      const flippedCards =
        cardsContainer.querySelectorAll('.playing-card.flipped');

      if (flippedCards.length === selectedCards.length) {
        hint.textContent = '';
        setAction('result');
      }
    }

    cardElement.addEventListener('click', flipCard);

    cardElement.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        flipCard();
      }
    });

    slot.appendChild(cardElement);
    slot.appendChild(caption);
    cardsContainer.appendChild(slot);
  });
}

// カードを全画面近くまで大きくして、タップで元の位置に戻す
let overlaySource = null;

function openOverlay(card, sourceElement) {
  overlaySource = sourceElement;
  overlayCard.innerHTML = `
    ${card.image ? `<img src="${card.image}" alt="${card.name}" onerror="this.remove()">` : ''}
    <span class="no-image-name">${card.name}</span>
    <div id="overlayCaption">
      <div class="card-name">${card.name}</div>
      <div class="card-meta">${categoryName(card.category)}／${card.rarity}／${card.power} pt</div>
      ${card.description ? `<p class="card-description">${card.description}</p>` : ''}
    </div>
  `;

  // まず元のカードとまったく同じ位置・大きさに置く
  const rect = sourceElement.getBoundingClientRect();
  overlayCard.style.transition = 'none';
  overlayCard.style.left = `${rect.left}px`;
  overlayCard.style.top = `${rect.top}px`;
  overlayCard.style.width = `${rect.width}px`;
  overlayCard.style.height = `${rect.height}px`;
  cardOverlay.classList.remove('hidden');
  cardOverlay.classList.remove('open');

  // 次の瞬間に画面中央の大きなサイズへ動かす
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      const maxWidth = Math.min(window.innerWidth * 0.92, 480);
      const maxHeight = window.innerHeight * 0.62;
      const width = Math.min(maxWidth, maxHeight * 2 / 3);
      const height = width * 3 / 2;
      overlayCard.style.transition = '';
      overlayCard.style.left = `${(window.innerWidth - width) / 2}px`;
      overlayCard.style.top = `${(window.innerHeight - height) / 2 - 60}px`;
      overlayCard.style.width = `${width}px`;
      overlayCard.style.height = `${height}px`;
      cardOverlay.classList.add('open');
    });
  });
}

function closeOverlay() {
  if (!overlaySource) {
    cardOverlay.classList.add('hidden');
    return;
  }

  // 元のカードの位置へ縮みながら戻る
  const rect = overlaySource.getBoundingClientRect();
  overlayCard.style.left = `${rect.left}px`;
  overlayCard.style.top = `${rect.top}px`;
  overlayCard.style.width = `${rect.width}px`;
  overlayCard.style.height = `${rect.height}px`;
  cardOverlay.classList.remove('open');

  setTimeout(() => {
    cardOverlay.classList.add('hidden');
    overlaySource = null;
  }, 480);
}

cardOverlay.addEventListener('click', closeOverlay);

function findSpecialStory(selectedCards) {
  const selectedIds = selectedCards.map(card => card.id);

  return specialStories.find(story => {
    return story.requiredCards.length === selectedIds.length &&
      story.requiredCards.every(id => selectedIds.includes(id));
  });
}

// 結果はカードを残したまま下に出す
function showStory() {
  setAction('again');
  storyResult.classList.remove('hidden');

  const hero = currentCards.find(card => card.category === 'hero');
  const specialStory = findSpecialStory(currentCards);

  if (specialStory) {
    storyTitle.textContent = specialStory.title;
    storyText.textContent = specialStory.story;
  } else {
    storyTitle.textContent = hero
      ? `${hero.name}の物語`
      : '運命の三枚が導く物語';
    storyText.textContent = 'この組み合わせの物語は、まだ生まれていない。';
  }

  storyResult.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function startDraw() {
  currentCards = drawCards();
  showCards(currentCards);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

drawButton.addEventListener('click', startDraw);
againButton.addEventListener('click', startDraw);
resultButton.addEventListener('click', showStory);
