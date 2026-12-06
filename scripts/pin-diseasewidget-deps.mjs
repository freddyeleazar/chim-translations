import fs from 'node:fs';

const file = 'src/vcpkg.json';
const json = JSON.parse(fs.readFileSync(file, 'utf8'));

json.dependencies = (json.dependencies ?? []).map((dep) => {
  if (dep && typeof dep === 'object' && dep.name === 'spdlog') {
    return { name: 'spdlog', features: ['wchar'] };
  }
  if (dep && typeof dep === 'object' && dep.name === 'fmt') {
    return { name: 'fmt' };
  }
  return dep;
});

json.overrides = [
  { name: 'spdlog', version: '1.15.3' },
  { name: 'fmt', version: '11.2.0' },
];

fs.writeFileSync(file, JSON.stringify(json, null, 2) + '\n', 'utf8');
console.log({ dependencies: json.dependencies.length, overrides: json.overrides });
