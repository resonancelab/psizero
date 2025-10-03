// Generated automatically by nearley, version 2.20.1
// http://github.com/Hardmath123/nearley
(function () {
function id(x) { return x[0]; }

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
var grammar = {
    Lexer: lexer,
    ParserRules: [
    {"name": "main", "symbols": ["statements"]},
    {"name": "statements$ebnf$1$subexpression$1", "symbols": ["_", "statements"]},
    {"name": "statements$ebnf$1", "symbols": ["statements$ebnf$1$subexpression$1"], "postprocess": id},
    {"name": "statements$ebnf$1", "symbols": [], "postprocess": function(d) {return null;}},
    {"name": "statements", "symbols": ["statement", "statements$ebnf$1"], "postprocess": 
        (d) => {
          if (d[1]) {
            return [d[0], ...d[1][1]];
          }
          return [d[0]];
        }
        },
    {"name": "statement", "symbols": ["assignment"]},
    {"name": "statement", "symbols": ["function_call"]},
    {"name": "assignment", "symbols": ["identifier", "__", {"literal":"="}, "__", "expression"], "postprocess": 
        (d) => ({
          type: 'assignment',
          identifier: d[0],
          expression: d[4]
        })
        },
    {"name": "function_call$ebnf$1$subexpression$1$ebnf$1", "symbols": []},
    {"name": "function_call$ebnf$1$subexpression$1$ebnf$1$subexpression$1", "symbols": [{"literal":","}, "__", "expression"]},
    {"name": "function_call$ebnf$1$subexpression$1$ebnf$1", "symbols": ["function_call$ebnf$1$subexpression$1$ebnf$1", "function_call$ebnf$1$subexpression$1$ebnf$1$subexpression$1"], "postprocess": function arrpush(d) {return d[0].concat([d[1]]);}},
    {"name": "function_call$ebnf$1$subexpression$1", "symbols": ["expression", "function_call$ebnf$1$subexpression$1$ebnf$1"]},
    {"name": "function_call$ebnf$1", "symbols": ["function_call$ebnf$1$subexpression$1"], "postprocess": id},
    {"name": "function_call$ebnf$1", "symbols": [], "postprocess": function(d) {return null;}},
    {"name": "function_call", "symbols": ["identifier", "__", {"literal":"("}, "__", "function_call$ebnf$1", "__", {"literal":")"}], "postprocess": 
        (d) => ({
          type: 'function_call',
          identifier: d[0],
          arguments: d[4] ? [d[4][0], ...d[4][1].map(arg => arg[2])] : []
        })
        },
    {"name": "expression", "symbols": ["string"]},
    {"name": "expression", "symbols": ["number"]},
    {"name": "expression", "symbols": ["identifier"]},
    {"name": "identifier$ebnf$1", "symbols": []},
    {"name": "identifier$ebnf$1", "symbols": ["identifier$ebnf$1", /[a-zA-Z0-9_]/], "postprocess": function arrpush(d) {return d[0].concat([d[1]]);}},
    {"name": "identifier", "symbols": [/[a-zA-Z_]/, "identifier$ebnf$1"], "postprocess": (d) => d[0] + d[1].join('')},
    {"name": "string$ebnf$1", "symbols": []},
    {"name": "string$ebnf$1", "symbols": ["string$ebnf$1", /[^"]/], "postprocess": function arrpush(d) {return d[0].concat([d[1]]);}},
    {"name": "string", "symbols": [{"literal":"\""}, "string$ebnf$1", {"literal":"\""}], "postprocess": (d) => d[1].join('')},
    {"name": "number$ebnf$1", "symbols": [/[0-9]/]},
    {"name": "number$ebnf$1", "symbols": ["number$ebnf$1", /[0-9]/], "postprocess": function arrpush(d) {return d[0].concat([d[1]]);}},
    {"name": "number$ebnf$2$subexpression$1$ebnf$1", "symbols": [/[0-9]/]},
    {"name": "number$ebnf$2$subexpression$1$ebnf$1", "symbols": ["number$ebnf$2$subexpression$1$ebnf$1", /[0-9]/], "postprocess": function arrpush(d) {return d[0].concat([d[1]]);}},
    {"name": "number$ebnf$2$subexpression$1", "symbols": [{"literal":"."}, "number$ebnf$2$subexpression$1$ebnf$1"]},
    {"name": "number$ebnf$2", "symbols": ["number$ebnf$2$subexpression$1"], "postprocess": id},
    {"name": "number$ebnf$2", "symbols": [], "postprocess": function(d) {return null;}},
    {"name": "number", "symbols": ["number$ebnf$1", "number$ebnf$2"], "postprocess": (d) => parseFloat(d[0].join('') + (d[1] ? '.' + d[1][1].join('') : ''))},
    {"name": "_", "symbols": [{"literal":" "}]},
    {"name": "_", "symbols": [{"literal":"\t"}]},
    {"name": "_", "symbols": [{"literal":"\n"}]},
    {"name": "__$ebnf$1", "symbols": ["_"]},
    {"name": "__$ebnf$1", "symbols": ["__$ebnf$1", "_"], "postprocess": function arrpush(d) {return d[0].concat([d[1]]);}},
    {"name": "__", "symbols": ["__$ebnf$1"]}
]
  , ParserStart: "main"
}
if (typeof module !== 'undefined'&& typeof module.exports !== 'undefined') {
   module.exports = grammar;
} else {
   window.grammar = grammar;
}
})();
