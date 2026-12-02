const BASE_URL = 'https://jsonplaceholder.typicode.com/todos';

// 画面に出すTodoの一覧（ブラウザ側で持つ配列）
let todos = [];

// 共通のレスポンスチェック
function checkResponse(response) {
  if (!response.ok) {
    throw new Error(`HTTPエラー: ${response.status}`);
  }
  return response;
}

// 共通のエラー表示
function handleError(error) {
  console.error('エラーが発生しました:', error.message);
}

function getTodos(limit = 10) {
  return fetch(`${BASE_URL}?_limit=${limit}`)
    .then(checkResponse)
    .then(response => response.json())
    .then(todos => {
      console.log(`--- Todo一覧（${todos.length}件） ---`);
      todos.forEach(todo => {
        const status = todo.completed ? '✅' : '⬜';
        console.log(`${status} [${todo.id}] ${todo.title}`);
      });
      return todos;
    });
}

// 配列 todos から、一覧の画面を描き直す
function renderTodos() {
  const list = document.querySelector('.task-list');
  list.textContent = '';  // いったん空にする

  todos.forEach(todo => {
    const card = document.createElement('li');
    card.classList.add('task-card');

    const status = document.createElement('span');
    status.classList.add('task-card__status');
    if (todo.completed) {
      status.classList.add('task-card__status--done');
      status.textContent = '完了';
    } else {
      status.classList.add('task-card__status--todo');
      status.textContent = '未着手';
    }

    const title = document.createElement('h2');
    title.classList.add('task-card__title');
    title.textContent = todo.title;
    

    // 編集ボタン
    const editButton = document.createElement('button');
    editButton.textContent = '編集';
    editButton.addEventListener('click', () => {
      const newTitle = prompt('新しいタイトル', todo.title);
      if (!newTitle) return;  // キャンセルか空なら何もしない
      updateTodo(todo.id, { ...todo, title: newTitle })
        .then(updatedTodo => {
          todo.title = updatedTodo.title;  // APIが成功してから配列を直す
          renderTodos();
        })
        .catch(handleError);
    });

    // 削除ボタン
    const deleteButton = document.createElement('button');
    deleteButton.textContent = '削除';
    deleteButton.addEventListener('click', () => {
      deleteTodo(todo.id)
        .then(() => {
          todos = todos.filter(t => t !== todo);  // このカードのTodoだけを外す
          renderTodos();
        })
        .catch(handleError);
    });

    // 完了の切り替えボタン
    const toggleButton = document.createElement('button');
    toggleButton.textContent = todo.completed ? '未完了に戻す' : '完了にする';
    toggleButton.addEventListener('click', () => {
      toggleComplete(todo.id, todo.completed)
        .then(updatedTodo => {
          todo.completed = updatedTodo.completed;  // APIが成功してから配列を直す
          renderTodos();
        })
        .catch(handleError);
    });

    card.appendChild(status);
    card.appendChild(title);
    card.appendChild(editButton);
    card.appendChild(deleteButton);
    card.appendChild(toggleButton);
    list.appendChild(card);
  });

  const remaining = todos.filter(todo => !todo.completed).length;
  document.querySelector('.header__count').textContent = `全${todos.length}件（未完了${remaining}件）`;
}

// 「追加」ボタン
document.querySelector('.task-form__button').addEventListener('click', () => {
  const input = document.querySelector('.task-form__input');
  const title = input.value.trim();
  if (title === '') return;  // 空なら何もしない
  createTodo(title)
    .then(newTodo => {
      todos.push(newTodo);  // APIが成功してから配列に足す
      renderTodos();
      input.value = '';
    })
    .catch(handleError);
});

// 最初の一覧を読み込んで描く
getTodos(5)
  .then(list => {
    todos = list;
    renderTodos();
  })
  .catch(handleError);

function createTodo(title, userId = 1) {
  return fetch(BASE_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title,  // title: title と同じ
      completed: false,
      userId  // userId: userId と同じ
    })
  })
    .then(checkResponse)
    .then(response => response.json())
    .then(newTodo => {
      console.log('新しいTodoを作成しました:');
      console.log(`  ID: ${newTodo.id}`);
      console.log(`  タイトル: ${newTodo.title}`);
      console.log(`  完了: ${newTodo.completed}`);
      return newTodo;
    });
}

function updateTodo(id, updates) {
  return fetch(`${BASE_URL}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updates)
  })
    .then(checkResponse)
    .then(response => response.json())
    .then(updatedTodo => {
      console.log(`Todo #${id} を更新しました:`);
      console.log(`  タイトル: ${updatedTodo.title}`);
      console.log(`  完了: ${updatedTodo.completed}`);
      return updatedTodo;
    });
}

function deleteTodo(id) {
  return fetch(`${BASE_URL}/${id}`, {
    method: 'DELETE'
  })
    .then(checkResponse)
    .then(() => {
      console.log(`Todo #${id} を削除しました`);
      return { deleted: true, id };
    });
}

// 完了状態を切り替える
function toggleComplete(id, currentStatus) {
  return fetch(`${BASE_URL}/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      completed: !currentStatus  // 反転させる
    })
  })
    .then(response => {
      if (!response.ok) {
        throw new Error(`HTTPエラー: ${response.status}`);
      }
      return response.json();
    })
    .then(todo => {
      const icon = todo.completed ? '✅' : '⬜';
      console.log(`${icon} Todo #${todo.id}: ${todo.title}`);
      console.log(`  状態: ${todo.completed ? '完了' : '未完了'} に変更しました`);
      return todo;
    });
}