let eagleplug = async (m, { conn, text, reply, prefix, command }) => {
  if (!text) return reply(`🔢 Calculate math expressions.\n\nUsage: ${prefix + command} 5+3*2`)

  let expression = text.trim()

  if (expression.length > 100) {
    return reply('❌ Expression too long. Max 100 characters.')
  }

  if (!/^[0-9+\-*/().%^ \t]+$/.test(expression)) {
    return reply('❌ Invalid expression. Only numbers and math operators (+, -, *, /, %, ^, parentheses) are allowed.')
  }

  try {
    let result = safeEval(expression)

    if (typeof result !== 'number' || !isFinite(result)) {
      return reply('❌ Invalid calculation result.')
    }

    reply(`🔢 *Calculator*\n\n📝 *Expression:* ${expression}\n✅ *Result:* ${result}`)
  } catch (err) {
    reply('❌ Invalid math expression. Please check your input.')
  }
}

function safeEval(expr) {
  expr = expr.replace(/\s+/g, '')
  return parseExpression(expr, { pos: 0 })
}

function parseExpression(expr, state) {
  let left = parseTerm(expr, state)
  while (state.pos < expr.length && (expr[state.pos] === '+' || expr[state.pos] === '-')) {
    let op = expr[state.pos++]
    let right = parseTerm(expr, state)
    left = op === '+' ? left + right : left - right
  }
  return left
}

function parseTerm(expr, state) {
  let left = parsePower(expr, state)
  while (state.pos < expr.length && (expr[state.pos] === '*' || expr[state.pos] === '/' || expr[state.pos] === '%')) {
    let op = expr[state.pos++]
    let right = parsePower(expr, state)
    if (op === '*') left = left * right
    else if (op === '/') { if (right === 0) throw new Error('Division by zero'); left = left / right }
    else left = left % right
  }
  return left
}

function parsePower(expr, state) {
  let base = parseFactor(expr, state)
  if (state.pos < expr.length && (expr[state.pos] === '^')) {
    state.pos++
    let exp = parsePower(expr, state)
    if (exp > 1000) throw new Error('Exponent too large')
    base = Math.pow(base, exp)
  }
  return base
}

function parseFactor(expr, state) {
  if (expr[state.pos] === '-') {
    state.pos++
    return -parseFactor(expr, state)
  }
  if (expr[state.pos] === '(') {
    state.pos++
    let result = parseExpression(expr, state)
    if (expr[state.pos] === ')') state.pos++
    return result
  }
  let start = state.pos
  while (state.pos < expr.length && (expr[state.pos] >= '0' && expr[state.pos] <= '9' || expr[state.pos] === '.')) {
    state.pos++
  }
  if (start === state.pos) throw new Error('Unexpected character')
  return parseFloat(expr.substring(start, state.pos))
}

eagleplug.help = ['calc <expression>', 'math <expression>']
eagleplug.tags = ['tools']
eagleplug.command = ['calc', 'calculate', 'math']

module.exports = eagleplug
