import Compiler from '../compiler/index.js';
import assert from 'assert';

const compiler = new Compiler();

const code = `
  x = encode("hello")
  y = encode("world")
  z = tensor(x, y)
`;

const ast = compiler.compile(code);
compiler.prve.execute(ast);

const z = compiler.prve.variables.get('z');

assert.ok(z, 'z should be defined');
assert.ok(z.coeffs, 'z.coeffs should be defined');
assert.ok(z.center, 'z.center should be defined');
assert.ok(z.entropy, 'z.entropy should be defined');