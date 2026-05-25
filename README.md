# JSON Diff CLI

A lightweight command-line tool for comparing JSON files and objects with beautiful, human-readable output.

## Features

- 🔍 Deep comparison of JSON structures
- 🎨 Color-coded diff output (added/removed/modified)
- 📊 Multiple output formats (pretty, compact, JSON)
- 🔄 Support for arrays, objects, and nested structures
- 📝 Detailed change reports with paths
- 🚀 Fast and lightweight (no heavy dependencies)

## Installation

```bash
npm install -g json-diff-cli
```

Or use directly with npx:

```bash
npx json-diff-cli file1.json file2.json
```

## Usage

### Compare two JSON files

```bash
json-diff file1.json file2.json
```

### Compare with different output formats

```bash
# Pretty format (default)
json-diff file1.json file2.json

# Compact format
json-diff file1.json file2.json --format compact

# JSON output
json-diff file1.json file2.json --format json
```

### Compare JSON from stdin

```bash
echo '{"a":1}' | json-diff - file2.json
curl https://api.example.com/v1 | json-diff - v2.json
```

### Options

- `--format <type>` - Output format: pretty, compact, json (default: pretty)
- `--no-color` - Disable colored output
- `--ignore-order` - Ignore array order when comparing
- `--depth <n>` - Maximum depth to compare (default: unlimited)
- `--help` - Show help message
- `--version` - Show version

## Examples

### API Response Comparison

```bash
# Compare two API versions
curl https://api.example.com/v1/users/1 > v1.json
curl https://api.example.com/v2/users/1 > v2.json
json-diff v1.json v2.json
```

### Configuration File Changes

```bash
# Check what changed in config
json-diff config.old.json config.new.json
```

### CI/CD Integration

```bash
# Fail build if API contract changed
json-diff expected-schema.json actual-schema.json || exit 1
```

## Output Example

```
Comparing file1.json → file2.json

✓ Unchanged: 5 properties
+ Added: 2 properties
- Removed: 1 property
~ Modified: 3 properties

Changes:
  + user.email: "new@example.com"
  - user.phone: "555-1234"
  ~ user.age: 25 → 26
  ~ settings.theme: "light" → "dark"
  + settings.notifications.email: true
```

## Use Cases

- API contract testing and validation
- Configuration file comparison
- Database schema migration verification
- JSON schema evolution tracking
- Debugging API responses
- CI/CD pipeline validation

## License

MIT

## Author

Created by Jerrytriple8
