#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { diffJson, formatOutput } = require('../lib/differ');

const args = process.argv.slice(2);

function showHelp() {
  console.log(`
JSON Diff CLI - Compare JSON files with beautiful output

Usage:
  json-diff <file1> <file2> [options]

Options:
  --format <type>    Output format: pretty, compact, json (default: pretty)
  --no-color         Disable colored output
  --ignore-order     Ignore array order when comparing
  --depth <n>        Maximum depth to compare
  --help             Show this help message
  --version          Show version

Examples:
  json-diff file1.json file2.json
  json-diff old.json new.json --format compact
  echo '{"a":1}' | json-diff - file2.json
  curl https://api.example.com | json-diff - expected.json
`);
}

function showVersion() {
  const pkg = require('../package.json');
  console.log(`json-diff-cli v${pkg.version}`);
}

function parseArgs(args) {
  const options = {
    file1: null,
    file2: null,
    format: 'pretty',
    color: true,
    ignoreOrder: false,
    depth: Infinity
  };

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    
    if (arg === '--help' || arg === '-h') {
      showHelp();
      process.exit(0);
    } else if (arg === '--version' || arg === '-v') {
      showVersion();
      process.exit(0);
    } else if (arg === '--format') {
      options.format = args[++i];
    } else if (arg === '--no-color') {
      options.color = false;
    } else if (arg === '--ignore-order') {
      options.ignoreOrder = true;
    } else if (arg === '--depth') {
      options.depth = parseInt(args[++i], 10);
    } else if (!options.file1) {
      options.file1 = arg;
    } else if (!options.file2) {
      options.file2 = arg;
    }
  }

  if (!options.file1 || !options.file2) {
    console.error('Error: Two files required');
    showHelp();
    process.exit(1);
  }

  return options;
}

async function readJson(filePath) {
  if (filePath === '-') {
    // Read from stdin
    return new Promise((resolve, reject) => {
      let data = '';
      process.stdin.on('data', chunk => data += chunk);
      process.stdin.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (err) {
          reject(new Error(`Invalid JSON from stdin: ${err.message}`));
        }
      });
      process.stdin.on('error', reject);
    });
  }

  const content = fs.readFileSync(filePath, 'utf8');
  try {
    return JSON.parse(content);
  } catch (err) {
    throw new Error(`Invalid JSON in ${filePath}: ${err.message}`);
  }
}

async function main() {
  try {
    const options = parseArgs(args);
    
    const json1 = await readJson(options.file1);
    const json2 = await readJson(options.file2);
    
    const diff = diffJson(json1, json2, options);
    const output = formatOutput(diff, options);
    
    console.log(output);
    
    // Exit with code 1 if there are differences
    if (diff.changes.length > 0) {
      process.exit(1);
    }
  } catch (err) {
    console.error(`Error: ${err.message}`);
    process.exit(1);
  }
}

main();
