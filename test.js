const { diffJson, formatOutput } = require('./lib/differ');

// Test cases
function runTests() {
  console.log('Running tests...\n');
  
  let passed = 0;
  let failed = 0;

  function test(name, fn) {
    try {
      fn();
      console.log(`✓ ${name}`);
      passed++;
    } catch (err) {
      console.log(`✗ ${name}`);
      console.log(`  Error: ${err.message}`);
      failed++;
    }
  }

  function assert(condition, message) {
    if (!condition) {
      throw new Error(message || 'Assertion failed');
    }
  }

  // Test 1: Detect added properties
  test('Detect added properties', () => {
    const obj1 = { a: 1 };
    const obj2 = { a: 1, b: 2 };
    const result = diffJson(obj1, obj2);
    assert(result.stats.added === 1, 'Should detect 1 added property');
    assert(result.changes[0].type === 'added', 'Change type should be added');
  });

  // Test 2: Detect removed properties
  test('Detect removed properties', () => {
    const obj1 = { a: 1, b: 2 };
    const obj2 = { a: 1 };
    const result = diffJson(obj1, obj2);
    assert(result.stats.removed === 1, 'Should detect 1 removed property');
  });

  // Test 3: Detect modified properties
  test('Detect modified properties', () => {
    const obj1 = { a: 1 };
    const obj2 = { a: 2 };
    const result = diffJson(obj1, obj2);
    assert(result.stats.modified === 1, 'Should detect 1 modified property');
  });

  // Test 4: Nested objects
  test('Handle nested objects', () => {
    const obj1 = { user: { name: 'John', age: 25 } };
    const obj2 = { user: { name: 'John', age: 26 } };
    const result = diffJson(obj1, obj2);
    assert(result.stats.modified === 1, 'Should detect nested modification');
    assert(result.changes[0].path === 'user.age', 'Path should be user.age');
  });

  // Test 5: Arrays
  test('Handle arrays', () => {
    const obj1 = { items: [1, 2, 3] };
    const obj2 = { items: [1, 2, 3, 4] };
    const result = diffJson(obj1, obj2);
    assert(result.stats.added === 1, 'Should detect added array item');
  });

  // Test 6: No differences
  test('Detect no differences', () => {
    const obj1 = { a: 1, b: 2 };
    const obj2 = { a: 1, b: 2 };
    const result = diffJson(obj1, obj2);
    assert(result.changes.length === 0, 'Should have no changes');
  });

  // Test 7: Type changes
  test('Detect type changes', () => {
    const obj1 = { value: 'string' };
    const obj2 = { value: 123 };
    const result = diffJson(obj1, obj2);
    assert(result.stats.modified === 1, 'Should detect type change');
  });

  // Test 8: Format output - compact
  test('Format compact output', () => {
    const obj1 = { a: 1 };
    const obj2 = { a: 2 };
    const result = diffJson(obj1, obj2);
    const output = formatOutput(result, { format: 'compact', color: false });
    assert(output.includes('~'), 'Compact output should include ~ prefix');
    assert(output.includes('a:'), 'Should include property name');
  });

  // Test 9: Format output - JSON
  test('Format JSON output', () => {
    const obj1 = { a: 1 };
    const obj2 = { a: 2 };
    const result = diffJson(obj1, obj2);
    const output = formatOutput(result, { format: 'json', color: false });
    const parsed = JSON.parse(output);
    assert(parsed.changes, 'JSON output should have changes property');
    assert(parsed.stats, 'JSON output should have stats property');
  });

  // Test 10: Deep nested structures
  test('Handle deep nested structures', () => {
    const obj1 = { 
      level1: { 
        level2: { 
          level3: { 
            value: 'old' 
          } 
        } 
      } 
    };
    const obj2 = { 
      level1: { 
        level2: { 
          level3: { 
            value: 'new' 
          } 
        } 
      } 
    };
    const result = diffJson(obj1, obj2);
    assert(result.stats.modified === 1, 'Should detect deep nested change');
    assert(result.changes[0].path === 'level1.level2.level3.value', 'Path should be correct');
  });

  console.log(`\n${passed} passed, ${failed} failed`);
  process.exit(failed > 0 ? 1 : 0);
}

runTests();
