// Operacoes suportadas: addition (+), subtraction (-), multiplication (*) e division (/).
// Novas operacoes: modulo (%), power (**) e sqrt (raiz quadrada).

function modulo(a, b) {
  if (b === 0) {
    throw new RangeError('Erro: modulo com divisor zero nao e permitido.');
  }
  return a % b;
}

function power(base, exponent) {
  const result = base ** exponent;
  if (Number.isNaN(result)) {
    throw new RangeError('Erro: a potencia nao possui resultado real.');
  }
  return result;
}

function squareRoot(n) {
  if (n < 0) {
    throw new RangeError('Erro: raiz quadrada de numero negativo nao e permitida.');
  }
  return Math.sqrt(n);
}

function main(args) {
  const usage = 'Uso: node src/calculator.js <addition|subtraction|multiplication|division|modulo|power> <numero1> <numero2>\n'
    + '     node src/calculator.js sqrt <numero>';
  const [operation, first, second] = args;
  const unary = operation === 'sqrt';

  if (args.length !== (unary ? 2 : 3)) {
    console.error(usage);
    process.exitCode = 1;
    return;
  }

  const left = Number(first);
  const right = Number(second);

  if (!first.trim() || !Number.isFinite(left)
    || (!unary && (!second.trim() || !Number.isFinite(right)))) {
    console.error(unary
      ? 'Erro: informe um numero finito valido.'
      : 'Erro: informe dois numeros finitos validos.');
    process.exitCode = 1;
    return;
  }

  let result;

  try {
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
        result = modulo(left, right);
        break;
      case 'power':
        result = power(left, right);
        break;
      case 'sqrt':
        result = squareRoot(left);
        break;
      default:
        console.error(`Erro: operacao invalida "${operation}".\n${usage}`);
        process.exitCode = 1;
        return;
    }
  } catch (error) {
    console.error(error.message);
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
