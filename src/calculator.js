// Operacoes suportadas: addition (+), subtraction (-), multiplication (*) e division (/).

function main(args) {
  const usage = 'Uso: node src/calculator.js <addition|subtraction|multiplication|division> <numero1> <numero2>';

  if (args.length !== 3) {
    console.error(usage);
    process.exitCode = 1;
    return;
  }

  const [operation, first, second] = args;
  const left = Number(first);
  const right = Number(second);

  if (!first.trim() || !second.trim() || !Number.isFinite(left) || !Number.isFinite(right)) {
    console.error('Erro: informe dois numeros finitos validos.');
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

module.exports = { main };
