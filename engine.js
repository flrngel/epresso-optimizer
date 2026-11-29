/** One change for the next cup, using only settings the user can reproduce. */
const tastes = {
  sour: {
    sign: 1, opposite: 'bitter',
    en: 'A little more espresso in the cup can soften a sharp finish.',
    ko: '조금 더 추출하면 날카로운 신맛이 부드러워질 수 있어요.'
  },
  bitter: {
    sign: -1, opposite: 'sour',
    en: 'Stopping a little earlier can take the dry edge off the finish.',
    ko: '조금 일찍 멈추면 입안에 남는 씁쓸하고 떫은 맛을 줄일 수 있어요.'
  },
  weak: {
    sign: -1, opposite: 'strong',
    en: 'A shorter pour concentrates the same dose into a smaller drink.',
    ko: '같은 양의 원두로 덜 추출하면 한 모금의 농도가 진해져요.'
  },
  strong: {
    sign: 1, opposite: 'weak',
    en: 'A longer pour gives the same dose a gentler concentration.',
    ko: '같은 양의 원두로 조금 더 추출하면 농도가 옅어져요.'
  }
}

function tip(kind, title, detail, koTitle, koDetail, action = {}) {
  return { kind, title, detail, ko: { title: koTitle, detail: koDetail }, ...action }
}

function number(value) {
  if (typeof value !== 'number' && (typeof value !== 'string' || !value.trim())) return null
  const n = Number(value)
  return Number.isFinite(n) ? n : null
}

function amount(value) {
  const n = number(value)
  return n > 0 ? n : null
}

function grindLabel(value) {
  return String(value ?? '').trim().toLowerCase()
}

function supports(machine, control) {
  return machine?.controls?.some(name => control.test(name))
}

function repeatTasting(closed) {
  if (closed) {
    return tip('prep', 'Stir and taste again',
      'Stir this espresso from the bottom of the cup. Taste again before changing the drink setting.',
      '지금 뽑은 샷을 저어 맛보기', '잔 바닥부터 골고루 섞어 다시 맛보세요. 머신 설정은 그대로 두세요.')
  }
  return tip('prep', 'Even out the grounds',
    'Spread the grounds level across the basket before your usual tamp. An uneven coffee bed can taste both sour and bitter.',
    '탬핑 전에 원두 고르게 펴기', '바스켓 한쪽에 가루가 몰리면 신맛과 쓴맛이 함께 날 수 있어요. 표면을 고르게 편 뒤 평소처럼 탬핑하세요.')
}

function otherCoffee(shot, machine) {
  const capsule = machine?.brew === 'capsule'
  const name = capsule ? 'capsule' : 'coffee'
  const koName = capsule ? '캡슐' : '원두'
  const lighter = shot.taste === 'bitter' || shot.taste === 'strong'
  return tip('coffee', `Try a ${lighter ? 'lighter' : 'fuller'} ${name}`,
    `Keep the same drink settings and compare a ${name} with a ${lighter ? 'milder, lighter-roasted' : 'rounder, more developed'} flavor profile.`,
    `${lighter ? '부드러운' : '묵직한'} 맛의 ${koName}로 비교하기`,
    `같은 설정을 쓰고 ${lighter ? '조금 연하게 볶은' : '조금 더 깊게 볶은'} ${koName}로 맛의 차이를 확인하세요.`)
}

function matchingHistory(shot, history) {
  return history.filter(past =>
    past && past !== shot && (!shot.id || past.id !== shot.id) &&
    ['beanId', 'machineId', 'grinderId', 'basket'].every(key => (past[key] ?? '') === (shot[key] ?? ''))
  ).sort((a, b) => String(b.createdAt ?? '').localeCompare(String(a.createdAt ?? '')))
}

// Match measured controls before attributing a taste change to one adjustment.
function sameDose(a, b) {
  const first = amount(a.dose), second = amount(b.dose)
  return first !== null && second !== null && Math.abs(first - second) <= 0.25
}

function sameYield(a, b) {
  const first = amount(a.yield), second = amount(b.yield)
  return first !== null && second !== null && Math.abs(first - second) <= 0.5
}

function nativeGrind(grinder, value) {
  if (grinder?.type !== 'stepped' || !['lower', 'higher'].includes(grinder.finer)) return false
  const min = number(grinder.min), max = number(grinder.max), step = amount(grinder.step)
  if ([min, max, step, value].includes(null) || min >= max || value < min || value > max) return false
  const position = (value - min) / step
  return Math.abs(position - Math.round(position)) < 0.00001
}

function grindMove(shot, grinder, records) {
  if (!grinder || !['sour', 'bitter'].includes(shot.taste)) return null
  const finer = shot.taste === 'sour'
  const direction = finer ? 'finer' : 'coarser'
  const koDirection = finer ? '곱게' : '굵게'
  const detail = finer
    ? 'Keep the dose and cup weight the same. A finer grind can slow the flow and soften the sharpness.'
    : 'Keep the dose and cup weight the same. A coarser grind can ease the flow and reduce the dry finish.'
  const koDetail = finer
    ? '원두량과 추출량은 그대로 두세요. 가늘게 갈면 추출 흐름이 느려지면서 신맛이 누그러질 수 있어요.'
    : '원두량과 추출량은 그대로 두세요. 굵게 갈면 흐름이 빨라지면서 떫은 끝맛이 줄어들 수 있어요.'
  const current = number(shot.grind)
  if (nativeGrind(grinder, current)) {
    const sign = (grinder.finer === 'higher') === finer ? 1 : -1
    const target = Number((current + sign * grinder.step).toFixed(5))
    if (!nativeGrind(grinder, target)) return null
    if (records.some(p => sameDose(shot, p) && sameYield(shot, p) && number(p.grind) === target && p.taste !== 'balanced')) return null
    return tip('grind', `Set the grind to ${target}`, detail,
      `분쇄 눈금 ${target}에 맞추기`, koDetail,
      { field: 'grind', value: target, direction })
  }
  // An incompatible numeric entry is not a usable reference point for a bounded dial.
  if (current !== null && grinder.type === 'stepped' && number(grinder.min) !== null && number(grinder.max) !== null) return null
  const clicked = grinder.type === 'stepped'
  const title = clicked ? `Go one click ${direction}` : `Nudge the grind ${direction}`
  return tip('grind', title, detail,
    `분쇄도를 ${clicked ? '한 칸' : '조금'} 더 ${koDirection}`, koDetail, { direction })
}

function cupMove(shot, records, closed) {
  const taste = tastes[shot.taste]
  const longer = taste.sign > 0
  const current = amount(shot.yield)
  if (closed || current === null) {
    const title = closed
      ? `Choose a slightly ${longer ? 'larger' : 'smaller'} cup volume`
      : `Stop the shot a little ${longer ? 'later' : 'earlier'}`
    return tip('yield', title, taste.en,
      closed ? `머신의 음료량을 조금 ${longer ? '늘려보세요' : '줄여보세요'}` : `조금 더 ${longer ? '길게' : '짧게'} 뽑아보세요`,
      taste.ko)
  }
  const comparable = records.filter(p => sameDose(shot, p) && grindLabel(shot.grind) === grindLabel(p.grind) && amount(p.yield) !== null)
  const ahead = comparable.filter(p => (p.yield - current) * taste.sign > 0)
  const opposing = ahead.filter(p => p.taste === taste.opposite)
    .sort((a, b) => (a.yield - b.yield) * taste.sign)[0]
  const upperDistance = opposing ? Math.abs(opposing.yield - current) : Infinity
  const exploredDistance = Math.max(0, ...ahead.filter(p => p.taste === shot.taste)
    .map(p => Math.abs(p.yield - current)).filter(d => d < upperDistance))
  const frontier = current + exploredDistance * taste.sign
  let target
  if (opposing) {
    // Only suggest an interior weight that the user can distinguish on a gram scale.
    target = Math.round((frontier + Number(opposing.yield)) / 2)
    if ((target - frontier) * taste.sign <= 0 || (opposing.yield - target) * taste.sign <= 0) return null
  } else {
    const increment = Math.min(5, Math.max(1, Math.round(current * 0.1)))
    target = Math.round(frontier + increment * taste.sign)
  }
  // Outside a conventional short-to-long espresso range, try another variable.
  const dose = amount(shot.dose)
  if (target <= 0 || (dose && (longer ? target / dose > 4 : target / dose < 1))) return null
  const detail = opposing ? 'Your two pours landed on opposite sides of your taste. Keep the dose and grind the same and try this weight between them.' : taste.en + ' Keep the same dose and grind.'
  const koDetail = opposing ? '이전 두 샷의 맛이 서로 반대였어요. 원두량과 분쇄도를 유지하고 두 추출량의 중간을 맛보세요.' : taste.ko + ' 원두량과 분쇄도는 그대로 두세요.'
  return tip('yield', `Stop at ${target} g`, detail, `${target} g에서 추출 멈추기`, koDetail, { field: 'yield', value: target, basis: opposing ? 'bracket' : 'first-step' })
}

function balancedRecipe(shot, records, grinder, canGrind, canSetYield) {
  for (const past of records) {
    if (past.taste !== 'balanced' || !sameDose(shot, past)) continue
    const oldWeight = amount(past.yield)
    if (canSetYield && oldWeight && amount(shot.yield) && !sameYield(shot, past) && grindLabel(shot.grind) === grindLabel(past.grind)) {
      return tip('yield', `Return to ${oldWeight} g`, 'This cup weight worked for this coffee at the same dose. Leave the grind where it is.',
        `추출량을 ${oldWeight} g으로 되돌리기`, '같은 양의 원두로 맛이 좋았던 추출량이에요. 분쇄도는 유지하세요.',
        { field: 'yield', value: oldWeight })
    }
    const oldGrind = number(past.grind), currentGrind = number(shot.grind)
    if (canGrind && sameYield(shot, past) && nativeGrind(grinder, oldGrind) && nativeGrind(grinder, currentGrind) && oldGrind !== currentGrind) {
      const finer = (oldGrind > currentGrind) === (grinder.finer === 'higher')
      return tip('grind', `Return to grind ${oldGrind}`, 'You liked this setting with the same recorded dose and cup weight.',
        `분쇄 눈금 ${oldGrind} 다시 쓰기`, '같은 원두량과 추출량에서 맛이 좋았던 분쇄 눈금이에요.',
        { field: 'grind', value: oldGrind, direction: finer ? 'finer' : 'coarser' })
    }
  }
  return null
}

export function recommend(shot, { machine, grinder, history = [] } = {}) {
  if (shot.taste === 'balanced') return tip('hold', 'Keep this recipe',
    'You liked this shot. Use the same settings next time you brew this coffee.',
    '이 레시피 그대로 쓰기', '입맛에 맞는 샷이에요. 이 원두를 다시 쓸 때 같은 설정으로 추출하세요.')

  const closed = ['auto', 'capsule'].includes(machine?.brew)
  if (shot.taste === 'mixed') return repeatTasting(closed || !machine)
  if (!Object.hasOwn(tastes, shot.taste)) return tip('taste', 'Taste the espresso',
    'Stir the cup and choose the taste you would like to change.',
    '에스프레소 맛보기', '잔을 저어 한 모금 맛본 뒤 바꾸고 싶은 맛을 골라 주세요.')

  const basket = shot.basket && shot.basket !== 'unknown' ? shot.basket : machine?.basket
  const canGrind = Boolean(grinder && !closed && basket === 'unpressurized')
  const canSetYield = !machine || supports(machine, /shot volume|manual stop|cup size|drink volume|yield/i)
  const records = matchingHistory(shot, history)
  if (!closed) {
    const known = balancedRecipe(shot, records, grinder, canGrind, canSetYield)
    if (known) return known
  }
  if (closed && ['weak', 'strong'].includes(shot.taste) && supports(machine, /aroma strength|coffee strength/i)) {
    const up = shot.taste === 'weak'
    return tip('strength', `Set drink strength one level ${up ? 'higher' : 'lower'}`,
      'Keep the drink volume the same and compare the next espresso.',
      `커피 강도를 한 단계 ${up ? '높이기' : '낮추기'}`, '음료량은 그대로 두고 다음 에스프레소의 농도를 비교하세요.')
  }
  const dose = amount(shot.dose), output = amount(shot.yield), time = amount(shot.time)
  const ratio = dose && output ? output / dose : null
  const typicalDouble = ratio >= 1.6 && ratio <= 2.6 && machine?.brew === 'semi'
  const flowSupportsGrind = typicalDouble && time && ((shot.taste === 'sour' && time < 22) || (shot.taste === 'bitter' && time > 38))
  const cup = canSetYield ? cupMove(shot, records, closed) : null
  if (cup?.basis === 'bracket') return cup
  if (canGrind && flowSupportsGrind) {
    const grind = grindMove(shot, grinder, records)
    if (grind) return grind
  }
  if (cup) return cup
  if (canGrind && !flowSupportsGrind) {
    const grind = grindMove(shot, grinder, records)
    if (grind) return grind
  }
  return otherCoffee(shot, machine)
}
