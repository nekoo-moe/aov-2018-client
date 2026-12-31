import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const revision = '0356594ce912f008cd08ccafd9e92a451f3717cc';
const repository = 'https://github.com/AoV-IndeX/avix-data';
const rawRoot = 'https://raw.githubusercontent.com/AoV-IndeX/avix-data/' + revision;
const workspace = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const sourceDirectory = process.argv[2] ? resolve(process.argv[2]) : null;
assert(process.argv.length <= 3, 'Usage: node game-data/tools/build-vietnamese-terms.mjs [cached-source-directory]');

const datasets = [
  {
    category: 'heroes', idField: 'heroId', count: 131,
    en: '45e70911d3cf0f2b000ccb18ca93173a6e3763c9ca745a8d30cbba5116933700',
    vi: '40b5d22d3cdf187f780823d6e3d18e9abb5f09938941fbd3eef527bfe1ee6a9d',
  },
  {
    category: 'equipments', idField: 'equipmentId', count: 125,
    en: '3bbb7acdcc8a0a7b0ebe0f71a78f2f67f4ea116b67165ca98ea4f6749fddecda',
    vi: '76c7d91d1f4e161566176355ca948111e9a0334ad99c2613e4dd04d36df7329c',
  },
  {
    category: 'arcanas', idField: 'arcanaId', count: 30,
    en: 'b30086b4acb20dcad3baba6cb0d83acf6df4f85c55e98f4e2d03b6aee3c3c679',
    vi: '703a6936cfb5ae059c58de7989a5ffdb5cb8644bdfe77b8ce208c4ea82c2ec3b',
  },
  {
    category: 'talents', idField: 'talentId', count: 10,
    en: 'be689a3a82b9222b4ad8e7f269855be16985723ecd3914b34b8f5ed3be60fafc',
    vi: 'cb0ebad3f72e77b9162023f4953afb2ee74545594757deaf420efe8eedabb9b2',
  },
];

const editorialCorrections = [
  {
    category: 'equipments', id: 'frostys-revenge',
    sourceVietnamese: 'Trương Băng', vietnamese: 'Trượng băng',
    reason: 'Project-authored spelling correction agreed during Vietnamese terminology integration.',
    reference: 'https://raw.githubusercontent.com/MLuc24/lien-quan-data/d1e0292ea6747e2a887ef132112c6951072679de/data/items.json',
  },
];

async function loadSource(dataset, locale) {
  const relativePath = 'distribution/data/' + locale + '/' + dataset.category + '.json';
  const url = rawRoot + '/' + relativePath;
  let contents;
  if (sourceDirectory) {
    const localPath = locale === 'en'
      ? join(sourceDirectory, 'en', dataset.category + '.json')
      : join(sourceDirectory, dataset.category + '.json');
    contents = await readFile(localPath);
  } else {
    const response = await fetch(url);
    assert(response.ok, 'Source request failed with HTTP ' + response.status + ': ' + url);
    contents = Buffer.from(await response.arrayBuffer());
  }
  const sha256 = createHash('sha256').update(contents).digest('hex');
  assert.equal(sha256, dataset[locale], 'Pinned source content differs: ' + url);
  const records = JSON.parse(contents.toString('utf8'));
  assert.equal(records.length, dataset.count, 'Unexpected record count: ' + url);
  const byId = new Map(records.map((row) => [row[dataset.idField], row]));
  assert.equal(byId.size, records.length, 'Duplicate entity IDs: ' + url);
  return { category: dataset.category, locale, url, sha256, byId };
}

const sources = await Promise.all(datasets.flatMap((dataset) =>
  ['en', 'vi'].map((locale) => loadSource(dataset, locale))));
const groupedNames = new Map();
for (const dataset of datasets) {
  const english = sources.find((source) => source.category === dataset.category && source.locale === 'en');
  const vietnamese = sources.find((source) => source.category === dataset.category && source.locale === 'vi');
  for (const [id, record] of english.byId) {
    assert(vietnamese.byId.has(id), 'Missing Vietnamese entity: ' + dataset.category + '/' + id);
    const name = record.name.trim();
    const sourceName = vietnamese.byId.get(id).name.trim();
    assert(name && sourceName, 'Empty entity name: ' + dataset.category + '/' + id);
    assert([...name].every((character) => character.charCodeAt(0) >= 32 && character.charCodeAt(0) <= 126), 'English comparison requires ASCII names: ' + name);
    const correction = editorialCorrections.find((entry) => entry.category === dataset.category && entry.id === id);
    if (correction) assert.equal(sourceName, correction.sourceVietnamese);
    const pair = {
      category: dataset.category, id, english: name,
      vietnamese: correction ? correction.vietnamese : sourceName,
    };
    const normalized = name.toUpperCase();
    if (!groupedNames.has(normalized)) groupedNames.set(normalized, []);
    groupedNames.get(normalized).push(pair);
  }
}

const terms = [];
const identityPairs = [];
const exclusions = [];
for (const [normalized, pairs] of groupedNames) {
  const targets = new Set(pairs.map((pair) => pair.vietnamese));
  const english = pairs[0].english;
  const entities = pairs.map(({ category, id }) => ({ category, id }));
  if (normalized === 'ASSASSIN' || targets.size > 1) {
    const reason = normalized === 'ASSASSIN'
      ? 'This English label also identifies the hero class in the native UI.'
      : 'Distinct entity IDs give this English name different Vietnamese names.';
    exclusions.push({ english, reason, entities: pairs });
  } else if (english === pairs[0].vietnamese) {
    identityPairs.push({ english, entities });
  } else {
    terms.push({ english, vietnamese: pairs[0].vietnamese, entities });
  }
}

const compareNames = (first, second) => {
  const left = first.english.toUpperCase();
  const right = second.english.toUpperCase();
  return left < right ? -1 : left > right ? 1 : 0;
};
terms.sort(compareNames);
identityPairs.sort(compareNames);
exclusions.sort(compareNames);
const categoryCounts = Object.fromEntries(datasets.map((dataset) => [dataset.category, {
  matchedEntityIds: dataset.count,
  translatedEntityIds: terms.flatMap((term) => term.entities).filter((entry) => entry.category === dataset.category).length,
  identityEntityIds: identityPairs.flatMap((term) => term.entities).filter((entry) => entry.category === dataset.category).length,
  excludedEntityIds: exclusions.flatMap((term) => term.entities).filter((entry) => entry.category === dataset.category).length,
}]));
const result = {
  schemaVersion: 1,
  repository, revision,
  matching: { trim: true, comparison: 'OrdinalIgnoreCase', scope: 'whole-string' },
  coverage: {
    categories: categoryCounts, runtimeTerms: terms.length,
    identityNames: identityPairs.length, excludedEnglishNames: exclusions.length,
  },
  sources: sources.map(({ category, locale, url, sha256 }) => ({ category, locale, url, sha256 })),
  editorialCorrections, exclusions, identityPairs, terms,
};

const csharpString = (value) => JSON.stringify(value);
const englishArray = terms.map((term) => '            ' + csharpString(term.english) + ',');
const vietnameseArray = terms.map((term) => '            ' + csharpString(term.vietnamese) + ', // ' + term.english);
const csharp = [
  '// Generated by game-data/tools/build-vietnamese-terms.mjs.',
  '// Source revision ' + revision + '. See game-data/vietnamese-sources.md.',
  'using System;',
  '',
  'namespace Aov.PcClient',
  '{',
  '    public static class VietnameseTerms',
  '    {',
  '        private static readonly string[] EnglishNames = new string[]',
  '        {',
  ...englishArray,
  '        };',
  '',
  '        private static readonly string[] VietnameseNames = new string[]',
  '        {',
  ...vietnameseArray,
  '        };',
  '',
  '        public static bool TryTranslate(string text, out string translated)',
  '        {',
  '            translated = text;',
  '            if (string.IsNullOrEmpty(text)) return false;',
  '            int index = Array.BinarySearch(EnglishNames, text.Trim(), StringComparer.OrdinalIgnoreCase);',
  '            if (index < 0) return false;',
  '            translated = VietnameseNames[index];',
  '            return true;',
  '        }',
  '    }',
  '}',
  '',
].join('\n');

await writeFile(join(workspace, 'android-compat/client/VietnameseTerms.cs'), csharp, 'utf8');
await writeFile(join(workspace, 'game-data/vietnamese-terms.json'), JSON.stringify(result, null, 2) + '\n', 'utf8');
console.log(JSON.stringify(result.coverage, null, 2));
