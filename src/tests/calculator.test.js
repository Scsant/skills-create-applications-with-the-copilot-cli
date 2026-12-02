const { spawnSync } = require('node:child_process');
const path = require('node:path');
const { main, modulo, power, squareRoot } = require('../calculator');

describe('calculator', () => {
  let log;
  let error;
  let previousExitCode;

  beforeEach(() => {
    previousExitCode = process.exitCode;
    process.exitCode = undefined;
    log = vi.spyOn(console, 'log').mockImplementation(() => {});
    error = vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
    process.exitCode = previousExitCode;
  });

  describe.each([
    ['addition', [
      ['2', '3', 5],
      ['-2', '-3', -5],
      ['-2', '3', 1],
      ['0', '0', 0],
      ['2.5', '1.25', 3.75],
      ['0.1', '0.2', 0.3],
    ]],
    ['subtraction', [
      ['10', '4', 6],
      ['4', '10', -6],
      ['-10', '-4', -6],
      ['10', '-4', 14],
      ['0', '0', 0],
      ['3.5', '1.25', 2.25],
    ]],
    ['multiplication', [
      ['45', '2', 90],
      ['-4', '3', -12],
      ['-4', '-3', 12],
      ['0', '45', 0],
      ['45', '0', 0],
      ['1.5', '2.5', 3.75],
    ]],
    ['division', [
      ['20', '5', 4],
      ['-20', '5', -4],
      ['-20', '-5', 4],
      ['20', '-5', -4],
      ['0', '5', 0],
      ['1', '4', 0.25],
      ['7.5', '2.5', 3],
      ['1', '3', 1 / 3],
    ]],
    ['modulo', [
      ['5', '2', 1],
      ['-5', '2', -1],
      ['5', '-2', 1],
      ['5.5', '2', 1.5],
      ['0', '2', 0],
    ]],
    ['power', [
      ['2', '3', 8],
      ['2', '-2', 0.25],
      ['-2', '3', -8],
      ['9', '0.5', 3],
      ['0', '0', 1],
    ]],
  ])('%s', (operation, cases) => {
    test.each(cases)('%s and %s produces %s', (left, right, expected) => {
      main([operation, left, right]);

      expect(log).toHaveBeenCalledTimes(1);
      expect(log.mock.calls[0][0]).toBeCloseTo(expected, 12);
      expect(error).not.toHaveBeenCalled();
      expect(process.exitCode).toBeUndefined();
    });
  });

  test.each(['0', '-0', '0.0'])('rejects division by %s', (zero) => {
    main(['division', '20', zero]);

    expect(error).toHaveBeenCalledWith('Erro: divisao por zero nao e permitida.');
    expect(log).not.toHaveBeenCalled();
    expect(process.exitCode).toBe(1);
  });

  test('rejects zero divided by zero', () => {
    main(['division', '0', '0']);

    expect(error).toHaveBeenCalledWith('Erro: divisao por zero nao e permitida.');
    expect(log).not.toHaveBeenCalled();
    expect(process.exitCode).toBe(1);
  });

  test.each(['abc', '12abc', '', '   ', 'NaN', 'Infinity', '-Infinity', '1e309'])(
    'rejects invalid operand %j in either position',
    (value) => {
      main(['addition', value, '2']);
      main(['addition', '2', value]);

      expect(error).toHaveBeenCalledTimes(2);
      expect(error).toHaveBeenNthCalledWith(1, 'Erro: informe dois numeros finitos validos.');
      expect(error).toHaveBeenNthCalledWith(2, 'Erro: informe dois numeros finitos validos.');
      expect(log).not.toHaveBeenCalled();
      expect(process.exitCode).toBe(1);
    },
  );

  test.each([
    [[]],
    [['addition']],
    [['addition', '2']],
    [['addition', '2', '3', '4']],
  ])('rejects incorrect argument count: %j', (args) => {
    main(args);

    expect(error).toHaveBeenCalledWith(expect.stringContaining('Uso: node src/calculator.js'));
    expect(log).not.toHaveBeenCalled();
    expect(process.exitCode).toBe(1);
  });

  test.each(['unknown', '', 'Addition'])('rejects unsupported operation %j', (operation) => {
    main([operation, '2', '3']);

    expect(error).toHaveBeenCalledWith(expect.stringContaining('operacao invalida'));
    expect(log).not.toHaveBeenCalled();
    expect(process.exitCode).toBe(1);
  });

  test.each([
    ['addition', '1e308', '1e308'],
    ['subtraction', '-1e308', '1e308'],
    ['multiplication', '1e308', '10'],
    ['division', '1e308', '1e-308'],
    ['power', '1e308', '2'],
  ])('rejects numeric overflow for %s', (operation, left, right) => {
    main([operation, left, right]);

    expect(error).toHaveBeenCalledWith('Erro: o resultado excede o limite numerico suportado.');
    expect(log).not.toHaveBeenCalled();
    expect(process.exitCode).toBe(1);
  });

  test.each(['0', '-0', '0.0'])('rejects modulo by %s', (zero) => {
    main(['modulo', '5', zero]);

    expect(error).toHaveBeenCalledWith('Erro: modulo por zero nao e permitido.');
    expect(log).not.toHaveBeenCalled();
    expect(process.exitCode).toBe(1);
  });

  test.each([
    ['16', 4],
    ['0', 0],
    ['2.25', 1.5],
    ['2', Math.sqrt(2)],
  ])('calculates squareRoot of %s', (value, expected) => {
    main(['squareRoot', value]);

    expect(log).toHaveBeenCalledWith(expected);
    expect(error).not.toHaveBeenCalled();
    expect(process.exitCode).toBeUndefined();
  });

  test.each([
    [['squareRoot', '-1'], 'raiz quadrada de numero negativo'],
    [['squareRoot', ''], 'numero finito valido'],
    [['squareRoot', 'Infinity'], 'numero finito valido'],
    [['power', '-2', '0.5'], 'numero real valido'],
    [['power', '0', '-1'], 'limite numerico'],
  ])('rejects invalid input or result for %j', (args, message) => {
    main(args);

    expect(error).toHaveBeenCalledWith(expect.stringContaining(message));
    expect(log).not.toHaveBeenCalled();
    expect(process.exitCode).toBe(1);
  });

  test.each([
    [['squareRoot']],
    [['squareRoot', '16', '2']],
  ])('rejects incorrect squareRoot argument count: %j', (args) => {
    main(args);

    expect(error).toHaveBeenCalledWith(expect.stringContaining('Uso: node src/calculator.js'));
    expect(log).not.toHaveBeenCalled();
    expect(process.exitCode).toBe(1);
  });
});

describe('exported operations', () => {
  test('returns results for valid numeric inputs', () => {
    expect(modulo(5, 2)).toBe(1);
    expect(power(2, 3)).toBe(8);
    expect(squareRoot(16)).toBe(4);
    expect(Object.is(squareRoot(-0), -0)).toBe(true);
  });

  test('rejects invalid operands and results', () => {
    expect(() => modulo(5, -0)).toThrow(RangeError);
    expect(() => modulo(Infinity, 2)).toThrow(TypeError);
    expect(() => modulo(5, '2')).toThrow(TypeError);
    expect(() => power(2, NaN)).toThrow(TypeError);
    expect(() => power(-2, 0.5)).toThrow(RangeError);
    expect(() => power(0, -1)).toThrow(RangeError);
    expect(() => squareRoot(-1)).toThrow(RangeError);
    expect(() => squareRoot(Infinity)).toThrow(TypeError);
  });
});

describe('CLI', () => {
  const calculatorPath = path.join(__dirname, '..', 'calculator.js');

  test.each([
    ['addition', '2', '3', '5'],
    ['subtraction', '10', '4', '6'],
    ['multiplication', '45', '2', '90'],
    ['division', '20', '5', '4'],
  ])('runs the image example for %s', (operation, left, right, expected) => {
    const result = spawnSync(process.execPath, [calculatorPath, operation, left, right], {
      encoding: 'utf8',
    });

    expect(result.error).toBeUndefined();
    expect(result.status).toBe(0);
    expect(result.stdout.trim()).toBe(expected);
    expect(result.stderr).toBe('');
  });

  test('returns a failing exit code for division by zero', () => {
    const result = spawnSync(process.execPath, [calculatorPath, 'division', '20', '0'], {
      encoding: 'utf8',
    });

    expect(result.error).toBeUndefined();
    expect(result.status).toBe(1);
    expect(result.stdout).toBe('');
    expect(result.stderr).toContain('divisao por zero');
  });

  test.each([
    [['modulo', '5', '2'], '1'],
    [['power', '2', '3'], '8'],
    [['squareRoot', '16'], '4'],
  ])('runs extended operation %j', (args, expected) => {
    const result = spawnSync(process.execPath, [calculatorPath, ...args], { encoding: 'utf8' });

    expect(result.status).toBe(0);
    expect(result.stdout.trim()).toBe(expected);
    expect(result.stderr).toBe('');
  });

  test.each([
    [['modulo', '5', '0'], 'modulo por zero'],
    [['power', '-2', '0.5'], 'numero real valido'],
    [['squareRoot', '-1'], 'raiz quadrada de numero negativo'],
  ])('returns a failing exit code for %j', (args, message) => {
    const result = spawnSync(process.execPath, [calculatorPath, ...args], { encoding: 'utf8' });

    expect(result.status).toBe(1);
    expect(result.stdout).toBe('');
    expect(result.stderr).toContain(message);
  });
});
