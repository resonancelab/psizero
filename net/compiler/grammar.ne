@{%
const lexer = {
  next: function() {
    return this.tokenIndex < this.tokens.length ? this.tokens[this.tokenIndex++] : undefined;
  },
  save: function() {
    return this.tokenIndex;
  },
  reset: function(index) {
    this.tokenIndex = index;
  },
  formatError: function(token) {
    return `Unexpected token: ${token.type} (${token.value}) at line ${token.line}, col ${token.col}`;
  },
  has: function(tokenType) {
    return true;
  }
};
%}

@lexer lexer

# Grammar starts here
main -> statements

statements -> statement (_ statements):? {%
  (d) => {
    if (d[1]) {
      return [d[0], ...d[1][1]];
    }
    return [d[0]];
  }
%}

statement -> assignment | function_call

assignment -> identifier __ "=" __ expression {%
  (d) => ({
    type: 'assignment',
    identifier: d[0],
    expression: d[4]
  })
%}

function_call -> identifier __ "(" __ (expression ("," __ expression):*):? __ ")" {%
  (d) => ({
    type: 'function_call',
    identifier: d[0],
    arguments: d[4] ? [d[4][0], ...d[4][1].map(arg => arg[2])] : []
  })
%}

expression -> string | number | identifier

identifier -> [a-zA-Z_] [a-zA-Z0-9_]:* {% (d) => d[0] + d[1].join('') %}
string -> "\"" [^"]:* "\"" {% (d) => d[1].join('') %}
number -> [0-9]:+ ("." [0-9]:+):? {% (d) => parseFloat(d[0].join('') + (d[1] ? '.' + d[1][1].join('') : '')) %}

_ -> " " | "\t" | "\n"
__ -> _:+