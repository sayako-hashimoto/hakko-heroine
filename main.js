
// カードデータ
import { cards } from './cards.js';
import lastScenes from './data/lastScenes.json' with { type: 'json' };

const drawButton = document.getElementById('drawButton');
const cardsContainer = document.getElementById('cardsContainer');
const resultButton = document.getElementById('resultButton');
const storyResult = document.getElementById('storyResult');
const againButton = document.getElementById('againButton');
const storyTitle = document.getElementById('storyTitle');
const storyCards = document.getElementById('storyCards');
const storyText = document.getElementById('storyText');

let currentCards = [];

// 男性・アイテム・状況から1枚ずつ引く
function drawCards() {
  const categories = [
    'hero',
    'item',
    'tragedy'
  ];

  return categories.map(category => {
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
  resultButton.classList.add('hidden');

  selectedCards.forEach((card) => {
    const cardElement = document.createElement('div');
    cardElement.className = 'playing-card';

    cardElement.setAttribute('role', 'button');
    cardElement.setAttribute('tabindex', '0');
    cardElement.setAttribute('aria-label', '裏向きのカード。クリックしてめくる');

    cardElement.innerHTML = `
      <div class="card-inner">
        <div class="card-front">
          <span>✧</span>
          <p>薄幸ヒロイン幻想</p>
        </div>
        <div class="card-back rarity-${card.rarity}">
          ${card.image ? `<img src="${card.image}" alt="${card.name}">` : ''}
          <small>${card.rarity}</small>
          <h2>${card.name}</h2>
          <p>${card.description}</p>
          <strong>${card.power} pt</strong>
        </div>
      </div>
    `;

    function flipCard() {
      if (cardElement.classList.contains('flipped')) {
        return;
      }

      cardElement.classList.add('flipped');

      const flippedCards =
        cardsContainer.querySelectorAll('.playing-card.flipped');

      if (flippedCards.length === selectedCards.length) {
        resultButton.classList.remove('hidden');
      }
    }

    cardElement.addEventListener('click', flipCard);

    cardElement.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        flipCard();
      }
    });

    cardsContainer.appendChild(cardElement);
  });
}

// 3枚引く
drawButton.addEventListener('click', () => {
  currentCards = drawCards();
  showCards(currentCards);
});

// 結果画面
function showStory() {
  cardsContainer.classList.add('hidden');
  resultButton.classList.add('hidden');
  storyResult.classList.remove('hidden');

  // 3枚の合計ポイント
  const totalPower = currentCards.reduce((total, card) => {
    return total + card.power;
  }, 0);

  // ランク判定（3枚用）
  let rank = '';

  if (totalPower >= 600) {
    rank = '伝説の薄幸';
  } else if (totalPower >= 450) {
    rank = '悲劇のヒロイン';
  } else if (totalPower >= 250) {
    rank = '薄幸の乙女';
  } else {
    rank = '平凡な悲劇';
  }

  const rankElement = document.getElementById('totalRank');
  rankElement.textContent = rank;

  const rankStyles = {
    '平凡な悲劇': 'rank-normal',
    '薄幸の乙女': 'rank-sad',
    '悲劇のヒロイン': 'rank-heroine',
    '伝説の薄幸': 'rank-legend'
  };

  rankElement.className = rankStyles[rank];

  // タイトル
  const hero = currentCards.find(card => card.category === 'hero');

  storyTitle.textContent = hero
    ? `${hero.name}の物語`
    : '運命の三枚が導く物語';

  // 引いたカードを表示
  storyCards.innerHTML = '';

  currentCards.forEach(card => {
    const item = document.createElement('span');
    item.textContent = card.name;
    storyCards.appendChild(item);
  });

  // 仮の物語
  storyText.textContent =
    '三枚のカードが出会った。\n' +
    'そこから、ひとつの物語が始まる。\n\n' +
    'どんな結末が待っているのだろう。';

  // 合計ポイント
  const score = document.getElementById('totalPower');
  score.textContent = `${totalPower} pt`;
}

resultButton.addEventListener('click', showStory);

// もう一度引く
againButton.addEventListener('click', () => {
  storyResult.classList.add('hidden');
  cardsContainer.classList.remove('hidden');

  currentCards = drawCards();
  showCards(currentCards);
});
