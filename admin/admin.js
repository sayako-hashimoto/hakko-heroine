
import { cards } from '../cards/data/cards.js';
import { categories } from '../cards/data/categories.js';
import { specialStories } from '../cards/data/specialStories.js';

const adminContent = document.getElementById('adminContent');

const cardMenuButton = document.getElementById('cardMenuButton');
const storyMenuButton = document.getElementById('storyMenuButton');


let workingStories = [...specialStories];

try {
  const savedStories = localStorage.getItem('adminStories');
  if (savedStories) {
    workingStories = JSON.parse(savedStories);
  }
} catch (error) {
  console.error('物語データの読み込みに失敗しました', error);
}

// 登録カードを読み込む
let workingCards = [...cards];

try {
  const savedCards = localStorage.getItem('adminCards');
  if (savedCards) {
    workingCards = JSON.parse(savedCards);
  }
} catch (error) {
  console.error('カードデータの読み込みに失敗しました', error);
}

// カード一覧を表示
function showCardList() {
  adminContent.innerHTML = `
    <h2>カード管理</h2>
    <p>登録カード：${workingCards.length}枚</p>

    <button id="addCardButton">新しいカードを登録</button>

    <div id="cardList"></div>
    <div id="cardFormArea"></div>
  `;

  const cardList = document.getElementById('cardList');

  categories.forEach(category => {
    const categoryCards = workingCards.filter(
      card => card.category === category.id
    );

    if (categoryCards.length === 0) return;

    const section = document.createElement('section');
    const heading = document.createElement('h3');

    heading.textContent = `${category.name}（${categoryCards.length}枚）`;
    section.appendChild(heading);

    categoryCards.forEach(card => {
      const item = document.createElement('p');
      item.textContent = `${card.name} / ${card.rarity} / ${card.power}pt`;
      section.appendChild(item);
    });

    cardList.appendChild(section);
  });

document.getElementById('addCardButton')
  .addEventListener('click', () => {
    console.log('カード登録ボタンをクリック');
    showCardForm();
  });
}

// 新規カード登録フォーム
function showCardForm() {
  const area = document.getElementById('cardFormArea');

  area.innerHTML = `
    <h3>新しいカード</h3>

    <form id="cardForm">
      <p>
        カード名<br>
        <input name="name" required>
      </p>

      <p>
        カテゴリー<br>
        <select name="category">
          ${categories.map(category =>
            `<option value="${category.id}">${category.name}</option>`
          ).join('')}
        </select>
      </p>

      <p>
        レアリティ<br>
        <select name="rarity">
          <option>R</option>
          <option>SR</option>
          <option>SSR</option>
          <option>UR</option>
        </select>
      </p>

      <p>
        ポイント<br>
        <input name="power" type="number" value="100" required>
      </p>

      <p>
        説明文<br>
        <textarea name="description" required></textarea>
      </p>

      <p>
        画像パス<br>
        <input name="image" placeholder="images/example.webp" required>
      </p>

      <button type="submit">カードを登録</button>
    </form>
  `;

  document.getElementById('cardForm')
    .addEventListener('submit', event => {
      event.preventDefault();

      const form = event.currentTarget;
      const data = new FormData(form);

      const category = data.get('category');
      const newCard = {
        id: `${category}_${Date.now()}`,
        name: data.get('name').trim(),
        category,
        rarity: data.get('rarity'),
        power: Number(data.get('power')),
        description: data.get('description').trim(),
        image: data.get('image').trim()
      };

      workingCards.push(newCard);

      localStorage.setItem(
        'adminCards',
        JSON.stringify(workingCards)
      );

      showCardList();
    });
}

// 物語管理
// 物語管理
function showStoryList() {
  adminContent.innerHTML = `
    <h2>物語管理</h2>
    <p>登録物語：${workingStories.length}作品</p>

    <button id="addStoryButton">新しい物語を登録</button>

    <div id="storyList"></div>
    <div id="storyFormArea"></div>
  `;

  const storyList = document.getElementById('storyList');

  workingStories.forEach(story => {
    const item = document.createElement('section');

    const title = document.createElement('h3');
    title.textContent = story.title;

    const text = document.createElement('p');
    text.textContent = story.story;

    const cardCount = document.createElement('p');
    cardCount.textContent = `必要カード：${story.requiredCards.length}枚`;

    const editButton = document.createElement('button');
    editButton.textContent = '編集';
    editButton.addEventListener('click', () => {
      showStoryForm(story.id);
    });

    item.append(title, text, cardCount, editButton);
    storyList.appendChild(item);

  });

  document.getElementById('addStoryButton')
    .addEventListener('click', showStoryForm);
}


function showStoryForm(storyId = null) {
  const area = document.getElementById('storyFormArea');

  const editingStory = workingStories.find(
    story => story.id === storyId
  );

  area.innerHTML = `
    <h3>新しい物語</h3>

    <form id="storyForm">
      <p>
        物語のタイトル<br>
        <input name="title" required>
      </p>

      <p>
        物語の本文<br>
        <textarea name="story" rows="8" required></textarea>
      </p>

      <p>物語に必要なカード（複数選択できます）</p>
      <div id="requiredCardList"></div>

      <button type="submit">物語を登録</button>
    </form>
  `;


const requiredCardList = document.getElementById('requiredCardList');

categories.forEach(category => {
  const categoryCards = workingCards.filter(
    card => card.category === category.id
  );

  if (categoryCards.length === 0) return;

  const section = document.createElement('section');

  const heading = document.createElement('h4');
  heading.textContent = category.name;
  section.appendChild(heading);

  categoryCards.forEach(card => {
    const label = document.createElement('label');
    label.style.display = 'block';

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.name = 'requiredCards';
    checkbox.value = card.id;

    label.append(
      checkbox,
      document.createTextNode(` ${card.name}`)
    );

    section.appendChild(label);
  });

  requiredCardList.appendChild(section);
});


  document.getElementById('storyForm')
    .addEventListener('submit', event => {
      event.preventDefault();

      const form = event.currentTarget;
      const data = new FormData(form);

      const requiredCards = data.getAll('requiredCards');

      if (requiredCards.length < 3) {
        alert('物語に必要なカードを3枚以上選んでください。');
        return;
      }

      const newStory = {
        id: `story_${Date.now()}`,
        title: data.get('title').trim(),
        requiredCards,
        story: data.get('story').trim()
      };

      workingStories.push(newStory);

      localStorage.setItem(
        'adminStories',
        JSON.stringify(workingStories)
      );

      showStoryList();
    });
}



cardMenuButton.addEventListener('click', showCardList);
storyMenuButton.addEventListener('click', showStoryList);
