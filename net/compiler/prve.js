import { ResonantFragment, EntangledNode, Attractor, tensor, collapse, linkEntanglement, route } from '../../resolang/assembly/index.js';

class PRVE {
  constructor() {
    this.variables = new Map();
  }

  execute(ast) {
    for (const statement of ast) {
      this.executeStatement(statement);
    }
  }

  executeStatement(statement) {
    switch (statement.type) {
      case 'assignment':
        this.executeAssignment(statement);
        break;
      case 'function_call':
        this.executeFunctionCall(statement);
        break;
      default:
        throw new Error(`Unknown statement type: ${statement.type}`);
    }
  }

  executeAssignment(statement) {
    const value = this.evaluateExpression(statement.expression);
    this.variables.set(statement.identifier, value);
  }

  executeFunctionCall(statement) {
    const args = statement.arguments.map(arg => this.evaluateExpression(arg));
    const funcName = statement.identifier;
    const func = this.getFunction(funcName);

    // This is not ideal, but it's the simplest way to handle the spread operator issue
    // without more complex type checking.
    switch (funcName) {
      case 'encode':
        return func(args[0]);
      case 'generateNode':
        return func(args[0], args[1], args[2]);
      case 'createAttractor':
        return func(args[0], args[1]);
      case 'tensor':
        return func(args[0], args[1]);
      case 'collapse':
        return func(args[0]);
      case 'link':
        return func(args[0], args[1]);
      case 'route':
        return func(args[0], args[1], args[2]);
      default:
        throw new Error(`Unknown function: ${funcName}`);
    }
  }

  evaluateExpression(expression) {
    switch (expression.type) {
      case 'string':
      case 'number':
        return expression.value;
      case 'identifier':
        return this.variables.get(expression.value);
      default:
        throw new Error(`Unknown expression type: ${expression.type}`);
    }
  }

  getFunction(identifier) {
    switch (identifier) {
      case 'encode':
        return ResonantFragment.encode;
      case 'generateNode':
        return EntangledNode.generateNode;
      case 'createAttractor':
        return Attractor.create;
      case 'tensor':
        return tensor;
      case 'collapse':
        return collapse;
      case 'link':
        return linkEntanglement;
      case 'route':
        return route;
      default:
        throw new Error(`Unknown function: ${identifier}`);
    }
  }
}

export default PRVE;