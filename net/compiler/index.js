import nearley from 'nearley';
import grammar from './grammar.js';
import PRVE from './prve.js';
import moo from 'moo';

const lexer = moo.compile({
  ws: /[ \t]+/,
  nl: { match: /\n/, lineBreaks: true },
  lparen: '(',
  rparen: ')',
  comma: ',',
  equals: '=',
  string: /"(?:\\["\\]|[^\n"\\])*"/,
  number: /[0-9]+(?:\.[0-9]+)?/,
  identifier: /[a-zA-Z_][a-zA-Z0-9_]*/,
});

class Compiler {
  constructor() {
    this.parser = new nearley.Parser(nearley.Grammar.fromCompiled(grammar));
    this.prve = new PRVE();
  }

  compile(code) {
    lexer.reset(code);
    const tokens = [];
    let token;
    while (token = lexer.next()) {
      if (token.type !== 'ws' && token.type !== 'nl') {
        tokens.push(token);
      }
    }
    this.parser.feed(tokens);
    return this.parser.results[0];
  }

  run(code) {
    const ast = this.compile(code);
    return this.prve.execute(ast);
  }
}

export default Compiler;