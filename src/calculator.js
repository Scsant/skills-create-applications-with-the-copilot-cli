// Operacoes suportadas: addition (+), subtraction (-), multiplication (*), division (/), modulo (%), power e squareRoot.

function modulo(a, b) {
  if (!Number.isFinite(a) || !Number.isFinite(b)) {
    throw new TypeError('informe dois numeros finitos validos.');
  }
  if (b === 0) {
    throw new RangeError('modulo por zero nao e permitido.');
  }
  return a % b;
}

function power(base, exponent) {
  if (!Number.isFinite(base) || !Number.isFinite(exponent)) {
    throw new TypeError('informe dois numeros finitos validos.');
  }
  const result = base ** exponent;
  if (Number.isNaN(result)) {
    throw new RangeError('o resultado nao e um numero real valido.');
  }
  if (!Number.isFinite(result)) {
    throw new RangeError('o resultado excede o limite numerico suportado.');
  }
  return result;
}

function squareRoot(n) {
  if (!Number.isFinite(n)) {
    throw new TypeError('informe um numero finito valido.');
  }
  if (n < 0) {
    throw new RangeError('raiz quadrada de numero negativo nao e permitida.');
  }
  return Math.sqrt(n);
}

function main(args) {
  const usage = 'Uso: node src/calculator.js <addition|subtraction|multiplication|division|modulo|power> <numero1> <numero2>\n'
    + '     node src/calculator.js squareRoot <numero>';

  const [operation, first, second] = args;
  const unary = operation === 'squareRoot';
  if (args.length !== (unary ? 2 : 3)) {
    console.error(usage);
    process.exitCode = 1;
    return;
  }

  const left = Number(first);
  const right = unary ? undefined : Number(second);

  if (!first.trim() || !Number.isFinite(left)
    || (!unary && (!second.trim() || !Number.isFinite(right)))) {
    console.error(unary ? 'Erro: informe um numero finito valido.' : 'Erro: informe dois numeros finitos validos.');
    process.exitCode = 1;
    return;
  }

  let result;

  switch (operation) {
    case 'addition':
      result = left + right;
      break;
    case 'subtraction':
      result = left - right;
      break;
    case 'multiplication':
      result = left * right;
      break;
    case 'division':
      if (right === 0) {
        console.error('Erro: divisao por zero nao e permitida.');
        process.exitCode = 1;
        return;
      }
      result = left / right;
      break;
    case 'modulo':
    case 'power':
    case 'squareRoot':
      try {
        result = operation === 'modulo' ? modulo(left, right)
          : operation === 'power' ? power(left, right)
            : squareRoot(left);
      } catch (error) {
        console.error(`Erro: ${error.message}`);
        process.exitCode = 1;
        return;
      }
      break;
    default:
      console.error(`Erro: operacao invalida "${operation}".\n${usage}`);
      process.exitCode = 1;
      return;
  }

  if (!Number.isFinite(result)) {
    console.error('Erro: o resultado excede o limite numerico suportado.');
    process.exitCode = 1;
    return;
  }

  console.log(result);
}

if (require.main === module) {
  main(process.argv.slice(2));
}

module.exports = { main, modulo, power, squareRoot };
