const { spawnSync } = require('node:child_process');
const path = require('node:path');
const { main, modulo, power, squareRoot } = require('../calculator');

describe('new arithmetic functions', () => {
  test.each([
    [10, 3, 1],
    [-10, 3, -1],
    [10, -3, 1],
    [0, 3, 0],
    [5.5, 2, 1.5],
  ])('modulo(%s, %s) returns %s', (a, b, expected) => {
    expect(modulo(a, b)).toBe(expected);
  });

  test.each([0, -0])('modulo rejects divisor %s', (zero) => {
    expect(() => modulo(10, zero)).toThrow(RangeError);
    expect(() => modulo(10, zero)).toThrow('modulo com divisor zero');
  });

  test.each([
    [2, 3, 8],
    [2, 0, 1],
    [2, -2, 0.25],
    [-2, 3, -8],
    [-2, 2, 4],
    [9, 0.5, 3],
    [0, 3, 0],
    [0, 0, 1],
  ])('power(%s, %s) returns %s', (base, exponent, expected) => {
    expect(power(base, exponent)).toBe(expected);
  });

  test('power rejects a non-real result', () => {
    expect(() => power(-4, 0.5)).toThrow('potencia nao possui resultado real');
  });

  test.each([
    [25, 5],
    [0, 0],
    [0.25, 0.5],
    [2, Math.SQRT2],
  ])('squareRoot(%s) returns %s', (n, expected) => {
    expect(squareRoot(n)).toBeCloseTo(expected, 12);
  });

  test.each([-1, -0.25])('squareRoot rejects %s', (n) => {
    expect(() => squareRoot(n)).toThrow(RangeError);
    expect(() => squareRoot(n)).toThrow('raiz quadrada de numero negativo');
  });
});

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
      ['10', '3', 1],
    ]],
    ['power', [
      ['2', '3', 8],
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

  test('sqrt accepts a single operand', () => {
    main(['sqrt', '25']);

    expect(log).toHaveBeenCalledWith(5);
    expect(error).not.toHaveBeenCalled();
    expect(process.exitCode).toBeUndefined();
  });

  test.each([
    [['modulo', '10', '0'], 'modulo com divisor zero'],
    [['modulo', '10', '-0'], 'modulo com divisor zero'],
    [['sqrt', '-1'], 'raiz quadrada de numero negativo'],
    [['power', '-4', '0.5'], 'potencia nao possui resultado real'],
  ])('reports domain error for %j', (args, message) => {
    main(args);

    expect(error).toHaveBeenCalledWith(expect.stringContaining(message));
    expect(log).not.toHaveBeenCalled();
    expect(process.exitCode).toBe(1);
  });

  test.each(['abc', '', '  ', 'NaN', 'Infinity'])('sqrt rejects invalid operand %j', (value) => {
    main(['sqrt', value]);

    expect(error).toHaveBeenCalledWith('Erro: informe um numero finito valido.');
    expect(log).not.toHaveBeenCalled();
    expect(process.exitCode).toBe(1);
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
    [['sqrt']],
    [['sqrt', '25', '2']],
    [['modulo', '10']],
    [['power', '2']],
  ])('rejects incorrect argument count: %j', (args) => {
    main(args);

    expect(error).toHaveBeenCalledWith(expect.stringContaining('Uso: node src/calculator.js'));
    expect(log).not.toHaveBeenCalled();
    expect(process.exitCode).toBe(1);
  });

  test.each(['factorial', 'log', '', 'Addition'])('rejects unsupported operation %j', (operation) => {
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
    ['power', '0', '-1'],
  ])('rejects numeric overflow for %s', (operation, left, right) => {
    main([operation, left, right]);

    expect(error).toHaveBeenCalledWith('Erro: o resultado excede o limite numerico suportado.');
    expect(log).not.toHaveBeenCalled();
    expect(process.exitCode).toBe(1);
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
    [['modulo', '10', '3'], '1'],
    [['power', '2', '3'], '8'],
    [['sqrt', '25'], '5'],
  ])('runs the new operation %j', (args, expected) => {
    const result = spawnSync(process.execPath, [calculatorPath, ...args], { encoding: 'utf8' });

    expect(result.error).toBeUndefined();
    expect(result.status).toBe(0);
    expect(result.stdout.trim()).toBe(expected);
    expect(result.stderr).toBe('');
  });

  test.each([
    [['modulo', '10', '0'], 'modulo com divisor zero'],
    [['sqrt', '-25'], 'raiz quadrada de numero negativo'],
  ])('returns a failing exit code for %j', (args, message) => {
    const result = spawnSync(process.execPath, [calculatorPath, ...args], { encoding: 'utf8' });

    expect(result.error).toBeUndefined();
    expect(result.status).toBe(1);
    expect(result.stdout).toBe('');
    expect(result.stderr).toContain(message);
  });
});
