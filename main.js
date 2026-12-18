// カードデータ
import { cards } from './cards/data/cards.js';
import { categories } from './cards/data/categories.js';
import { specialStories } from './cards/data/specialStories.js';

const drawButton = document.getElementById('drawButton');
const cardsContainer = document.getElementById('cardsContainer');
const resultButton = document.getElementById('resultButton');
const storyResult = document.getElementById('storyResult');
const againButton = document.getElementById('againButton');
const storyTitle = document.getElementById('storyTitle');
const storyCards = document.getElementById('storyCards');
const storyText = document.getElementById('storyText');

let currentCards = [];

// 今回引くカテゴリー
const drawCategories = categories
  .filter(category =>
    ['hero', 'item', 'situation'].includes(category.id)
  )
  .map(category => category.id);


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


function findSpecialStory(selectedCards) {
  const selectedIds = selectedCards.map(card => card.id);

  return specialStories.find(story => {
    return story.requiredCards.length === selectedIds.length &&
      story.requiredCards.every(id => selectedIds.includes(id));
  });
}


// 結果画面
function showStory() {
  cardsContainer.classList.add('hidden');
  resultButton.classList.add('hidden');
  storyResult.classList.remove('hidden');

  // 選んだカードの合計ポイント
  const totalPower = currentCards.reduce((total, card) => {
    return total + card.power;
  }, 0);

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


  // 特別な物語を検索
  const specialStory = findSpecialStory(currentCards);

  if (specialStory) {
    storyTitle.textContent = specialStory.title;
    storyText.textContent = specialStory.story;
  } else {
    storyTitle.textContent = '物語はまだ生まれない';
    storyText.textContent = 'この組み合わせに特別な物語はありません。';
  }

}

resultButton.addEventListener('click', showStory);

// もう一度引く
againButton.addEventListener('click', () => {
  storyResult.classList.add('hidden');
  cardsContainer.classList.remove('hidden');

  currentCards = drawCards();
  showCards(currentCards);
});
