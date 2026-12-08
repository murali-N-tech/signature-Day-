const rollOrder = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' })

export function orderRoster(roster) {
  return [...roster].sort((first, second) => rollOrder.compare(first.rollNumber, second.rollNumber))
}

function searchText(value) {
  return value.normalize('NFC').toLocaleLowerCase()
}

export function findClassmates(roster, query) {
  const term = searchText(query.trim())
  if (!term) return roster
  const exact = []
  const partial = []

  for (const classmate of roster) {
    const roll = searchText(classmate.rollNumber)
    if (roll === term) exact.push(classmate)
    else if (roll.includes(term) || searchText(classmate.fullName).includes(term)) partial.push(classmate)
  }
  return [...exact, ...partial]
}

export function firstName(classmate) {
  return classmate.fullName.trim().split(/\s+/)[0]
}

export function nextUnsigned(roster, afterId, signedIds) {
  const start = roster.findIndex((classmate) => classmate.id === afterId) + 1
  const inOrder = [...roster.slice(start), ...roster.slice(0, start)]
  return inOrder.find((classmate) => !signedIds.has(classmate.id))
}
