---
title: Приклад інтерактивних вставок
description: Як на сторінці показати інтерактивну модель, тест, форму чи код вставки з іншого сайту.
order: 999
hidden: так
---

Ця сторінка прихована зі списку розділу й показує всі способи вставок.
Як їх робити, описано в інструкції (розділ «Інтерактивні вставки»).

## 1. Код вставки з іншого сайту (iframe)

Код, який дає сайт кнопкою «Поділитися → Вставити» (PhET, GeoGebra,
LearningApps, Google Форми, Wordwall…), можна вставити просто в текст:

<iframe src="https://phet.colorado.edu/sims/html/build-an-atom/latest/build-an-atom_uk.html" width="800" height="600" allowfullscreen></iframe>

## 2. Свій HTML і JavaScript прямо в сторінці

```вставка
назва: Скільки годин на тиждень
<p><b>Скільки годин на тиждень ти готовий(-а) вчитися новому?</b></p>
<input id="h" type="range" min="0" max="20" value="5" style="width:100%">
<p id="out"></p>
<script>
  const h = document.getElementById('h')
  const out = document.getElementById('out')
  function show() {
    const n = Number(h.value)
    const year = n * 52
    out.textContent = n + ' год на тиждень — це ' + year + ' год на рік. ' +
      (year >= 200 ? 'Цього вистачить, щоб опанувати основи нової професії!' : 'Спробуй додати ще трохи 🙂')
  }
  h.addEventListener('input', show)
  show()
</script>
```

## 3. Модель з окремого файлу

Файли `model-interesy.html` і `model-interesy.js` лежать у тій самій теці,
що й ця сторінка.

```вставка
файл: model-interesy.html
```
