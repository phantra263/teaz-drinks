const drinks = [
  { id: 'matcha', label: 'Matcha', title: 'Trà xanh Matcha', note: 'Vị trà đậm, hậu ngọt thanh.', price: 35000, color: '#84b539', paper: '#c6e983', ink: '#142e1c' },
  { id: 'peach', label: 'Đào', title: 'Trà đào', note: 'Hương đào chín, vị ngọt dịu.', price: 32000, color: '#e97473', paper: '#ffc3b6', ink: '#671f25' },
  { id: 'yuzu', label: 'Yuzu', title: 'Trà cam Yuzu', note: 'Chua nhẹ, thơm mát vị cam Nhật.', price: 38000, color: '#f6b121', paper: '#ffe077', ink: '#63340c' }
]
const foods = [
  { id: 'croissant', label: 'Croissant', word: 'BUTTER', title: 'Croissant bơ', note: 'Vỏ giòn, ruột mềm thơm bơ.', price: 28000, color: '#c77928', paper: '#ffd6a0', ink: '#673411' },
  { id: 'cookie', label: 'Cookie', title: 'Cookie sô-cô-la', note: 'Bánh mềm, sô-cô-la tan chảy.', price: 25000, color: '#8a4826', paper: '#e6c2a2', ink: '#4a2717' },
  { id: 'tart', label: 'Tart dâu', word: 'BERRY', title: 'Tart dâu tươi', note: 'Dâu chín mọng, kem vani dịu ngọt.', price: 42000, color: '#c53946', paper: '#ffb7ca', ink: '#761b38' }
]
const products = [...drinks, ...foods]
const $ = selector => document.querySelector(selector)
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const stage = $('.stage')
const orbit = $('.orbit')
const word = $('.word')
const bag = $('dialog')
const money = value => value.toLocaleString('vi-VN') + ' ₫'
let selected = 0
let category = 0
const lastSelected = [0, drinks.length]
let angle = 0
let transition
let drag
const quantities = products.map(() => 0)

function asset(drink, type, className) {
  const image = new Image()
  image.src = 'assets/' + drink.id + '-' + type + '.webp'
  image.alt = ''
  image.className = className
  image.draggable = false
  return image
}

const panels = products.map((drink, index) => {
  const panel = document.createElement('div')
  if (index < drinks.length) {
    panel.className = 'drink ' + drink.id
    panel.append(asset(drink, 'fruit0', 'fruit'), asset(drink, 'can0', 'can'), asset(drink, 'fruit1', 'slice'))
    if (index === 0) panel.append(asset(drink, 'fruit0', 'small-leaf'))
    orbit.append(panel)
  } else {
    panel.className = 'dish ' + drink.id
    panel.style.setProperty('--crumb', drink.color)
    panel.append(asset(drink, 'food', ''))
    for (let i = 0; i < 12; i++) {
      const crumb = document.createElement('span')
      crumb.className = 'crumb'
      const angle = i * Math.PI / 6
      crumb.style.left = 49 + Math.cos(angle) * (54 + i % 3 * 4) + '%'
      crumb.style.top = 49 + Math.sin(angle) * (44 + i % 4 * 4) + '%'
      panel.append(crumb)
    }
    $('.bakery').append(panel)
  }
  return panel
})

const choices = products.map((drink, index) => {
  const button = document.createElement('button')
  button.setAttribute('aria-pressed', index === 0)
  button.style.setProperty('--color', drink.color)
  button.append(document.createElement('i'), drink.label)
  button.onclick = () => select(index)
  button.hidden = index >= drinks.length
  $('.choices').append(button)
  return button
})
const categories = [...document.querySelectorAll('.categories button')]
categories.forEach((button, index) => {
  button.onclick = () => select(lastSelected[index])
})

function placePanels() {
  const radius = Math.min(stage.clientHeight * .67, stage.clientWidth * .5)
  gsap.set(orbit, {z: -radius})
  panels.slice(0, drinks.length).forEach((panel, index) => {
    const radians = index * 2 * Math.PI / drinks.length
    gsap.set(panel, {rotationY: index * 120, x: Math.sin(radians) * radius, z: Math.cos(radians) * radius})
  })
}
placePanels()
window.addEventListener('resize', placePanels)

function updateText() {
  const drink = products[selected]
  word.textContent = drink.word || drink.id.toUpperCase()
  $('h1').textContent = drink.title
  $('.description p').textContent = drink.note
  $('#add span').textContent = money(drink.price)
}

function select(index) {
  if (index === selected) return
  const previous = selected
  const nextCategory = index < drinks.length ? 0 : 1
  const switching = category !== nextCategory
  const direction = (index - selected + drinks.length) % drinks.length === 1 ? 1 : -1
  selected = index
  category = nextCategory
  lastSelected[category] = index
  stage.classList.toggle('food', category === 1)
  const drink = products[index]
  categories.forEach((button, i) => button.setAttribute('aria-pressed', i === category))
  choices.forEach((button, i) => {
    button.hidden = (i < drinks.length) !== (category === 0)
    button.setAttribute('aria-pressed', i === selected)
  })
  transition?.kill()
  const duration = reduced.matches ? .2 : .85
  $('#add span').textContent = money(drink.price)
  transition = gsap.timeline({defaults: {duration, ease: 'power3.inOut'}})
  transition.to(document.documentElement, {'--paper': drink.paper, '--ink': drink.ink}, 0)
    .to([word, '.description'], {opacity: 0, y: -16, duration: duration * .35}, 0)
    .call(updateText, [], duration * .35)
    .fromTo([word, '.description'], {y: 18}, {opacity: 1, y: 0, duration: duration * .65}, duration * .35)
  if (category === 0) {
    if (!switching) angle -= direction * 120
    transition.to(orbit, {rotationY: angle}, 0)
    transition.to(panels[index], {opacity: 1}, 0)
    if (switching) transition.fromTo(orbit, {scale: .65}, {scale: 1}, 0)
  } else {
    const dish = panels[index]
    const crumbs = dish.querySelectorAll('.crumb')
    transition.fromTo(dish, {
      y: reduced.matches ? 0 : 100, rotationX: reduced.matches ? 0 : -52,
      rotationZ: reduced.matches ? 0 : -15, scale: .65, opacity: 0
    }, {y: 0, rotationX: 0, rotationZ: 0, scale: 1, opacity: 1, ease: 'back.out(1.55)'}, 0)
    transition.fromTo(crumbs, {scale: 0, opacity: 0, xPercent: -100, yPercent: 120}, {
      scale: i => .6 + i % 4 * .22, opacity: 1, xPercent: 0, yPercent: 0,
      rotation: i => i * 35, duration: duration * .65, stagger: .018, ease: 'back.out(2)'
    }, duration * .2)
    transition.fromTo('.shadow', {scaleX: .45, opacity: .3}, {scaleX: 1, opacity: 1, ease: 'power2.out'}, 0)
  }
  panels.forEach((panel, i) => {
    if (i !== index) transition.to(panel, {opacity: 0, duration: duration * .4}, 0)
  })
  if (previous >= drinks.length) transition.to(panels[previous], {y: -60, scale: .75, rotationZ: 12, duration: duration * .4}, 0)
}

function step(direction) {
  const start = category === 0 ? 0 : drinks.length
  const length = category === 0 ? drinks.length : foods.length
  select(start + (selected - start + direction + length) % length)
}
$('#prev').onclick = () => step(-1)
$('#next').onclick = () => step(1)
document.addEventListener('keydown', event => {
  if (bag.open) return
  if (event.key === 'ArrowLeft') step(-1)
  if (event.key === 'ArrowRight') step(1)
})

const tiltX = gsap.quickTo('.scene', 'rotationX', {duration: .65, ease: 'power3.out'})
const tiltY = gsap.quickTo('.scene', 'rotationY', {duration: .65, ease: 'power3.out'})
stage.onpointermove = event => {
  if (event.pointerType !== 'mouse') return
  const rect = stage.getBoundingClientRect()
  tiltY(((event.clientX - rect.left) / rect.width - .5) * 26)
  tiltX((.5 - (event.clientY - rect.top) / rect.height) * 18)
}
stage.onpointerleave = () => {
  tiltX(0)
  tiltY(0)
}
stage.onpointerdown = event => {
  if (!event.isPrimary || event.button !== 0) return
  drag = event.clientX
  stage.setPointerCapture(event.pointerId)
}
stage.onpointerup = event => {
  if (drag === undefined) return
  const distance = event.clientX - drag
  drag = undefined
  if (Math.abs(distance) > 36) step(distance < 0 ? 1 : -1)
}
stage.onpointercancel = () => { drag = undefined }

gsap.set(panels, {opacity: 0})
gsap.set(panels[0], {opacity: 1})
gsap.set('.can', {rotation: 12})
const motion = gsap.matchMedia()
motion.add('(prefers-reduced-motion: no-preference)', () => {
  gsap.from('.scene', {y: 60, scale: .82, opacity: 0, duration: 1.1, ease: 'power3.out'})
  gsap.from(word, {scale: .9, opacity: 0, duration: .9, ease: 'power2.out'})
  gsap.to('.can', {y: -12, rotation: 9, duration: 2.8, repeat: -1, yoyo: true, ease: 'sine.inOut'})
  gsap.to('.fruit', {y: 16, rotation: -12, duration: 3.5, repeat: -1, yoyo: true, ease: 'sine.inOut'})
  gsap.to('.slice, .small-leaf', {y: -17, rotation: '+=12', duration: 3, repeat: -1, yoyo: true, ease: 'sine.inOut'})
  gsap.to('.shadow', {scaleX: .9, opacity: .7, duration: 2.8, repeat: -1, yoyo: true, ease: 'sine.inOut'})
})

function updateBag() {
  const count = quantities.reduce((sum, n) => sum + n, 0)
  $('#count').textContent = count
  const items = $('#items')
  items.replaceChildren()
  let total = 0
  products.forEach((drink, i) => {
    if (!quantities[i]) return
    total += drink.price * quantities[i]
    const row = document.createElement('div')
    row.className = 'item'
    const details = document.createElement('div')
    const price = document.createElement('small')
    price.textContent = money(drink.price)
    details.append(drink.title, price)
    row.append(asset(drink, i < drinks.length ? 'can0' : 'food', ''), details)
    for (const change of [-1, 1]) {
      const button = document.createElement('button')
      button.textContent = change === 1 ? '+' : '−'
      button.setAttribute('aria-label', (change === 1 ? 'Thêm ' : 'Bớt ') + drink.title)
      button.onclick = () => {
        quantities[i] += change
        updateBag()
      }
      row.append(button)
      if (change === -1) row.append(String(quantities[i]))
    }
    items.append(row)
  })
  if (!count) items.textContent = 'Giỏ hàng đang trống.'
  $('#total').textContent = money(total)
}
$('#add').onclick = () => {
  quantities[selected]++
  updateBag()
  if (!reduced.matches) gsap.fromTo('#count', {scale: 1.45}, {scale: 1, duration: .45, ease: 'back.out(2)'})
}
$('#bag').onclick = () => {
  updateBag()
  bag.showModal()
  if (!reduced.matches) gsap.from(bag, {y: 24, opacity: 0, duration: .3, ease: 'power2.out'})
}
$('#close').onclick = $('#continue').onclick = () => bag.close()
bag.onclick = event => {
  if (event.target === bag && !bag.contains(document.elementFromPoint(event.clientX, event.clientY))) bag.close()
}
