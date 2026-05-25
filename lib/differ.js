const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  gray: '\x1b[90m'
};

function colorize(text, color, enabled = true) {
  if (!enabled) return text;
  return `${colors[color]}${text}${colors.reset}`;
}

function diffJson(obj1, obj2, options = {}) {
  const changes = [];
  const stats = {
    unchanged: 0,
    added: 0,
    removed: 0,
    modified: 0
  };

  function compare(val1, val2, path = '') {
    const type1 = getType(val1);
    const type2 = getType(val2);

    if (type1 !== type2) {
      changes.push({
        type: 'modified',
        path,
        oldValue: val1,
        newValue: val2
      });
      stats.modified++;
      return;
    }

    if (type1 === 'object') {
      const keys1 = Object.keys(val1);
      const keys2 = Object.keys(val2);
      const allKeys = new Set([...keys1, ...keys2]);

      for (const key of allKeys) {
        const newPath = path ? `${path}.${key}` : key;
        const hasKey1 = keys1.includes(key);
        const hasKey2 = keys2.includes(key);

        if (hasKey1 && hasKey2) {
          compare(val1[key], val2[key], newPath);
        } else if (hasKey2) {
          changes.push({
            type: 'added',
            path: newPath,
            value: val2[key]
          });
          stats.added++;
        } else {
          changes.push({
            type: 'removed',
            path: newPath,
            value: val1[key]
          });
          stats.removed++;
        }
      }
    } else if (type1 === 'array') {
      if (options.ignoreOrder) {
        // Simple set comparison for arrays
        const set1 = new Set(val1.map(v => JSON.stringify(v)));
        const set2 = new Set(val2.map(v => JSON.stringify(v)));
        
        for (const item of set2) {
          if (!set1.has(item)) {
            changes.push({
              type: 'added',
              path: `${path}[]`,
              value: JSON.parse(item)
            });
            stats.added++;
          }
        }
        
        for (const item of set1) {
          if (!set2.has(item)) {
            changes.push({
              type: 'removed',
              path: `${path}[]`,
              value: JSON.parse(item)
            });
            stats.removed++;
          }
        }
      } else {
        const maxLen = Math.max(val1.length, val2.length);
        for (let i = 0; i < maxLen; i++) {
          const newPath = `${path}[${i}]`;
          if (i >= val1.length) {
            changes.push({
              type: 'added',
              path: newPath,
              value: val2[i]
            });
            stats.added++;
          } else if (i >= val2.length) {
            changes.push({
              type: 'removed',
              path: newPath,
              value: val1[i]
            });
            stats.removed++;
          } else {
            compare(val1[i], val2[i], newPath);
          }
        }
      }
    } else {
      if (val1 === val2) {
        stats.unchanged++;
      } else {
        changes.push({
          type: 'modified',
          path,
          oldValue: val1,
          newValue: val2
        });
        stats.modified++;
      }
    }
  }

  compare(obj1, obj2);
  return { changes, stats };
}

function getType(val) {
  if (val === null) return 'null';
  if (Array.isArray(val)) return 'array';
  return typeof val;
}

function formatValue(val) {
  if (typeof val === 'string') return `"${val}"`;
  if (val === null) return 'null';
  if (typeof val === 'object') return JSON.stringify(val);
  return String(val);
}

function formatOutput(diff, options) {
  const { changes, stats } = diff;
  const { format, color } = options;

  if (format === 'json') {
    return JSON.stringify(diff, null, 2);
  }

  if (format === 'compact') {
    return changes.map(change => {
      const prefix = change.type === 'added' ? '+' : change.type === 'removed' ? '-' : '~';
      const line = change.type === 'modified'
        ? `${prefix} ${change.path}: ${formatValue(change.oldValue)} → ${formatValue(change.newValue)}`
        : `${prefix} ${change.path}: ${formatValue(change.value)}`;
      
      const colorMap = { added: 'green', removed: 'red', modified: 'yellow' };
      return colorize(line, colorMap[change.type], color);
    }).join('\n');
  }

  // Pretty format (default)
  let output = [];
  
  output.push(colorize('\nJSON Diff Report', 'blue', color));
  output.push(colorize('═'.repeat(50), 'gray', color));
  output.push('');
  
  // Stats
  output.push(colorize(`✓ Unchanged: ${stats.unchanged} properties`, 'gray', color));
  if (stats.added > 0) {
    output.push(colorize(`+ Added: ${stats.added} properties`, 'green', color));
  }
  if (stats.removed > 0) {
    output.push(colorize(`- Removed: ${stats.removed} properties`, 'red', color));
  }
  if (stats.modified > 0) {
    output.push(colorize(`~ Modified: ${stats.modified} properties`, 'yellow', color));
  }
  
  if (changes.length === 0) {
    output.push('');
    output.push(colorize('No differences found!', 'green', color));
  } else {
    output.push('');
    output.push(colorize('Changes:', 'blue', color));
    output.push(colorize('─'.repeat(50), 'gray', color));
    
    for (const change of changes) {
      let line = '';
      if (change.type === 'added') {
        line = `  ${colorize('+', 'green', color)} ${change.path}: ${colorize(formatValue(change.value), 'green', color)}`;
      } else if (change.type === 'removed') {
        line = `  ${colorize('-', 'red', color)} ${change.path}: ${colorize(formatValue(change.value), 'red', color)}`;
      } else {
        line = `  ${colorize('~', 'yellow', color)} ${change.path}: ${formatValue(change.oldValue)} ${colorize('→', 'yellow', color)} ${formatValue(change.newValue)}`;
      }
      output.push(line);
    }
  }
  
  output.push('');
  return output.join('\n');
}

module.exports = { diffJson, formatOutput };
