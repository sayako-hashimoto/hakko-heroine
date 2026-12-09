
// カードデータ
import { cards } from './cards.js';
import lastScenes from './data/lastScenes.json' with { type: 'json' };

const scene = lastScenes[
  Math.floor(Math.random() * lastScenes.length)
];

const drawButton = document.getElementById('drawButton');
const cardsContainer = document.getElementById('cardsContainer');
const resultButton = document.getElementById('resultButton');
const storyResult = document.getElementById('storyResult');
const againButton = document.getElementById('againButton');
const storyTitle = document.getElementById('storyTitle');
const storyCards = document.getElementById('storyCards');
const storyText = document.getElementById('storyText');

// 5つのカテゴリーから1枚ずつ引く
function drawCards() {
  const categories = [
    'heroine',
    'hero',
    'tragedy',
    'stage',
    'fate'
  ];

  return categories.map(category => {
    const categoryCards = cards.filter(
      card => card.category === category
    );

    const randomIndex = Math.floor(
      Math.random() * categoryCards.length
    );

    return categoryCards[randomIndex];
  });
}

function showCards(selectedCards) {
  cardsContainer.innerHTML = '';
  resultButton.classList.add('hidden');

  selectedCards.forEach((card) => {
    const cardElement = document.createElement('div');
    cardElement.className = 'playing-card';

    // キーボードでもめくれるようにする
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

    // カードをめくる
    function flipCard() {
      if (cardElement.classList.contains('flipped')) {
        return;
      }

      cardElement.classList.add('flipped');

      // 全部めくったら結果ボタンを表示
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


// ボタンを押したら5枚引く
drawButton.addEventListener('click', () => {
  currentCards = drawCards();
  showCards(currentCards);
});

// 結果ボタンを押したとき

let currentCards = [];

function showStory() {
  // 結果画面を表示
  cardsContainer.classList.add('hidden');
  resultButton.classList.add('hidden');
  storyResult.classList.remove('hidden');

  // 5枚のカードの合計ポイント
  const totalPower = currentCards.reduce((total, card) => {
    return total + card.power;
  }, 0);
// ランク判定
let rank = '';

if (totalPower >= 1000) {
  rank = '伝説の薄幸';
} else if (totalPower >= 800) {
  rank = '悲劇のヒロイン';
} else if (totalPower >= 500) {
  rank = '薄幸の乙女';
} else {
  rank = '平凡な悲劇';
}

// ランク表示
const rankElement = document.getElementById('totalRank');
rankElement.textContent = rank;

// ランクに応じて演出を変更
const rankStyles = {
  '平凡な悲劇': 'rank-normal',
  '薄幸の乙女': 'rank-sad',
  '悲劇のヒロイン': 'rank-heroine',
  '伝説の薄幸': 'rank-legend'
};

rankElement.className = rankStyles[rank];

  // タイトルを仮に作る
  const heroine = currentCards.find(card => card.category === 'ヒロイン');

  storyTitle.textContent = heroine
    ? `${heroine.name}の最後の物語`
    : '運命に翻弄された五枚の物語';

  // 引いたカードを表示
  storyCards.innerHTML = '';

  currentCards.forEach(card => {
    const item = document.createElement('span');
    item.textContent = card.name;
    storyCards.appendChild(item);
  });

  // 仮の物語
storyText.textContent =
  '春の光が差し込む午後。\n' +
  '彼女の運命は、静かに動き始めた。\n\n' +
  '5枚のカードが導いた先に、どんな結末が待っているのだろう。';

// 合計ポイントを表示
const score = document.getElementById('totalPower');
score.textContent = `${totalPower} pt`;

}

resultButton.addEventListener('click', showStory);

// もう一度引く
againButton.addEventListener('click', () => {
  storyResult.classList.add('hidden');
  cardsContainer.classList.remove('hidden');

  const selectedCards = drawCards();
  currentCards = selectedCards;
  showCards(selectedCards);
});

