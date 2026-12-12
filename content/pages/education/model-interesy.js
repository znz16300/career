// Простенька модель: за інтересами підказує професії
const ideas = {
  people: ['вчитель', 'психолог', 'лікар'],
  tech: ['електрик', 'програміст', 'інженер-будівельник'],
  art: ['дизайнер', 'кухар'],
  nature: ['агроном', 'еколог'],
  numbers: ['програміст', 'економіст', 'інженер-будівельник'],
}

const result = document.getElementById('result')
document.querySelectorAll('.quiz input').forEach((box) => {
  box.addEventListener('change', () => {
    const chosen = [...document.querySelectorAll('.quiz input:checked')].map((b) => b.value)
    const list = [...new Set(chosen.flatMap((c) => ideas[c]))]
    result.textContent = list.length
      ? 'Тобі можуть підійти професії: ' + list.join(', ') + '.'
      : 'Познач хоча б один пункт.'
  })
})
