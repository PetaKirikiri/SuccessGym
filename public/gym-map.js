(() => {
  // Coordinates share the 1000-unit gym-plan.svg canvas. Photo numbers < 1000
  // refer to the LINE album. Larger numbers refer to the DSC gallery.
  // LINE 13/79 fix the cardio opening and 30/93 place the dumbbells along
  // that same front wall. DSC 2449 looks across the two parallel dividers.
  const areas = [
    {
      name: 'Cardio room', label: [577, 829], bounds: [245, 756, 651, 204],
      place: 'Front · Between reception and the agility lane',
      photos: [2, 13, 11, 23, 7, 2419],
      items: ['Treadmills along the windows', 'Curved treadmills', 'Spin bikes & recumbent bikes', 'Stair climbers', 'Ellipticals', 'Ski trainers by the turnstile'],
    },
    {
      name: 'Reception', label: [189, 906], bounds: [130, 755, 111, 205],
      place: 'Front · Beside the cardio room', photos: [96, 106, 13],
      items: ['Front desk', 'Entry turnstile'],
    },
    {
      name: 'Bistro', title: 'Muscle Bistro', label: [72, 852], bounds: [20, 755, 105, 205],
      place: 'Front · Beside reception', photos: [106, 2414, 102],
      items: ['Food & drink counter', 'Dining tables'],
    },
    {
      name: 'Agility', title: 'Agility lane', label: [226, 675], bounds: [95, 594, 229, 152],
      place: 'Main hall · From the cardio doorway towards the turf',
      photos: [2426, 79, 13, 27],
      items: ['Footwork ladder', 'Stepping dots & agility grids', 'Resistance bands', 'Back extension benches along the side wall', 'Lockers below the cardio window'],
    },
    {
      name: 'Changing', title: 'Changing rooms', label: [99, 477], bounds: [21, 376, 155, 210],
      place: 'Left side · Approximate position', photos: [84, 88, 2426],
      items: ['Lockers', 'Showers', 'Sauna', 'Toilets'],
    },
    {
      name: 'Curls', title: 'Curl stations', label: [368, 669], bounds: [328, 615, 87, 123],
      place: 'Main hall · Along the footwork ladder', photos: [24, 30, 2426],
      items: ['EZ curl bars', 'Fixed-weight straight bars', 'Preacher curl bench', 'Plate-loaded curl machine'],
    },
    {
      name: 'Dumbbells', label: [672, 709], bounds: [421, 676, 490, 70],
      place: 'Main hall · Front mirror beside the cardio window', photos: [2422, 94, 97, 30],
      items: ['Two-tier dumbbell racks', 'Flat benches', 'Adjustable incline benches'],
    },
    {
      name: 'Cables', title: 'Cable stations', label: [649, 645], bounds: [420, 616, 489, 57],
      place: 'Main hall · Behind the dumbbell benches', photos: [2440, 39, 2453, 2445],
      items: ['Cable crossovers', 'Lat pulldowns', 'Seated row station', 'Straight & curved cable attachments'],
    },
    {
      name: 'Machines', title: 'Plate-loaded machines', label: [500, 578], bounds: [322, 566, 411, 49],
      place: 'Main hall · Along the first mirror divider', photos: [28, 2445, 2449],
      items: ['Lever presses', 'Plate-loaded pulling machines', 'Weight plates & storage trees'],
    },
    {
      name: 'Bench press', label: [517, 507], bounds: [308, 438, 425, 116],
      place: 'Main hall · Between the mirror dividers', photos: [2437, 2436, 2449],
      items: ['Barbell bench presses', 'Incline benches', 'Barbells & weight plates'],
    },
    {
      name: 'Racks', title: 'Racks & platforms', label: [849, 423], bounds: [799, 319, 116, 239],
      place: 'Main hall · Right mirror wall', photos: [95, 43, 2436, 2453],
      items: ['Squat racks', 'Power rack', 'Lifting platforms', 'Barbells & bumper plates'],
    },
    {
      name: 'Core', title: 'Core machines', label: [932, 498], bounds: [920, 432, 58, 128],
      place: 'Right side · Recess beside the racks', photos: [42, 2453],
      items: ['Abdominal crunch machine', 'Padded core stations'],
    },
    {
      name: 'Leg press', label: [658, 389], bounds: [520, 321, 267, 103],
      place: 'Main hall · Rear mirror beside the turf', photos: [2451, 2458, 52],
      items: ['Incline leg press', 'Plate-loaded squat machine', 'Weight plates & storage trees'],
    },
    {
      name: 'Leg machines', label: [278, 379], bounds: [153, 318, 360, 109],
      place: 'Behind the second divider · Along the green strip', photos: [57, 61, 76, 52],
      items: ['Leg extensions', 'Seated leg curls', 'Hip machines', 'Seated leg press'],
    },
    // LINE 52 and 78 show the same opening from opposite sides. The ball
    // shelf between the doors in 62 and 71 is also visible next to the rig.
    {
      name: 'Turf & rig', label: [405, 273], bounds: [149, 198, 542, 110],
      place: 'Rear · Across the two studio doors', photos: [78, 52, 56, 55, 77, 62],
      items: ['Sled & battle ropes', 'Pull-up rig & rings', 'Suspension straps & bands', 'Kettlebells & stability ball', 'Medicine balls between the doors'],
    },
    {
      name: 'Stretching', title: 'Stretching & boxing', label: [272, 96], bounds: [149, 18, 247, 171],
      place: 'Rear · Left sliding door off the turf', photos: [76, 75, 73, 2473, 2471, 62],
      items: ['Matted stretching floor', 'Rowing machines', 'Air bikes', 'Heavy bags & teardrop bag', 'Boxing pads & plyometric boxes'],
    },
    {
      name: 'Weights', title: 'Weights room', label: [545, 94], bounds: [404, 18, 286, 171],
      place: 'Rear · Right doorway off the turf', photos: [62, 2466, 2467, 71, 2468],
      items: ['Dumbbell racks', 'Adjustable benches', 'Pec deck', 'Weight-stack machines', 'Weighted bags & medicine balls'],
    },
  ]

  const photoUrl = id => id < 1000 ? '/gallery/line-' + id + '.jpg' : '/gallery/gym-' + id + '.webp'
  const mapButton = ({ name, title, label: [x, y], bounds: [left, top, w, h] }) =>
    `<button type="button" aria-label="${title || name}" style="left:${left / 10}%;top:${top / 10}%;width:${w / 10}%;height:${h / 10}%">
      <span style="left:${100 * (x - left) / w}%;top:${100 * (y - top) / h}%">${name}</span>
    </button>`

  customElements.define('gym-map', class extends HTMLElement {
    connectedCallback() {
      if (this.firstElementChild) return
      this.innerHTML = `
        <div class="floor-main">
          <div class="floor-viewport">
            <div class="floor-plan" role="group" aria-label="Gym rooms and equipment">
              <img src="/gym-plan.svg" width="1000" height="1000" alt="" draggable="false">
              ${areas.map(mapButton).join('')}
            </div>
          </div>
          <div class="floor-tools">
            <button type="button" aria-label="Zoom out">−</button>
            <button type="button" aria-label="Show whole gym">100%</button>
            <button type="button" aria-label="Zoom in">+</button>
          </div>
          <div class="floor-key"><span>Mirror</span><span>Turf</span><span>Glass</span></div>
        </div>
        <section class="floor-detail">
          <div class="floor-info" aria-live="polite" aria-atomic="true"></div>
          <div class="floor-views">
            <button class="floor-photo" type="button" aria-label="Enlarge photo">
              <img width="900" height="600" alt=""><span aria-hidden="true">⤢</span>
            </button>
            <div class="floor-strip"></div>
          </div>
          <ul></ul>
        </section>
        <dialog aria-label="Gym photos">
          <img alt="">
          <div><button type="button" aria-label="Previous photo">←</button><span></span><button type="button" aria-label="Next photo">→</button><button type="button" aria-label="Close">×</button></div>
        </dialog>`

      const viewport = this.querySelector('.floor-viewport')
      const plan = this.querySelector('.floor-plan')
      const controls = [...plan.querySelectorAll('button')]
      const [minus, reset, plus] = this.querySelectorAll('.floor-tools button')
      const info = this.querySelector('.floor-info')
      const list = this.querySelector('.floor-detail ul')
      const strip = this.querySelector('.floor-strip')
      const photo = this.querySelector('.floor-photo')
      const dialog = this.querySelector('dialog')
      const [previous, next, close] = dialog.querySelectorAll('button')
      let area = areas[0]
      let current = 0
      let zoom = 1

      function setZoom(value) {
        zoom = value
        plan.style.width = zoom * 100 + '%'
        reset.textContent = zoom * 100 + '%'
        minus.disabled = zoom === 1
        plus.disabled = zoom === 3
        const [x, y] = area.label
        viewport.scrollLeft = plan.offsetWidth * x / 1000 - viewport.clientWidth / 2
        viewport.scrollTop = plan.offsetHeight * y / 1000 - viewport.clientHeight / 2
      }
      minus.onclick = () => setZoom(zoom - 0.5)
      plus.onclick = () => setZoom(zoom + 0.5)
      reset.onclick = () => setZoom(1)
      setZoom(1)

      function showPhoto(index) {
        const { photos, title, name } = area
        current = (index + photos.length) % photos.length
        const alt = (title || name) + ' · ' + (current + 1) + ' / ' + photos.length
        for (const img of [photo.firstElementChild, dialog.querySelector('img')]) {
          img.src = photoUrl(photos[current])
          img.alt = alt
        }
        dialog.querySelector('span').textContent = alt
        Array.from(strip.children).forEach((button, i) => button.setAttribute('aria-pressed', String(i === current)))
      }
      photo.onclick = () => dialog.showModal()
      previous.onclick = () => showPhoto(current - 1)
      next.onclick = () => showPhoto(current + 1)
      close.onclick = () => dialog.close()
      dialog.onkeydown = event => {
        if (event.key === 'ArrowLeft') previous.click()
        if (event.key === 'ArrowRight') next.click()
      }
      dialog.onclick = event => { if (event.target === dialog) dialog.close() }

      function select(selected) {
        area = selected
        controls.forEach((button, i) => button.setAttribute('aria-pressed', String(areas[i] === area)))
        info.innerHTML = `<h3>${area.title || area.name}</h3><p>${area.place}</p>`
        list.innerHTML = area.items.map(item => `<li>${item}</li>`).join('')
        strip.replaceChildren(...area.photos.map((id, index) => {
          const button = document.createElement('button')
          button.type = 'button'
          button.setAttribute('aria-label', (area.title || area.name) + ' photo ' + (index + 1))
          button.innerHTML = `<img alt="" src="${photoUrl(id)}" loading="lazy">`
          button.onclick = () => showPhoto(index)
          return button
        }))
        showPhoto(0)
      }
      controls.forEach((button, i) => { button.onclick = () => select(areas[i]) })
      // Do not download the room gallery on unrelated pages.
      const observer = new IntersectionObserver(entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          if (!info.firstElementChild) select(area)
          observer.disconnect()
        }
      })
      observer.observe(this)
    }
  })
})()
