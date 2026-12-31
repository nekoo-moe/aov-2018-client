import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

function buildGuides() {
  const outputDirectory = resolve(dirname(fileURLToPath(import.meta.url)), '..');
  const workspace = resolve(outputDirectory, '..');
  const nativeDirectory = join(workspace, 'analysis/native-data');
  const readNative = (name) => JSON.parse(readFileSync(join(nativeDirectory, name + '.json'), 'utf8'));
  const heroTable = readNative('hero');
  const equipmentTable = readNative('equipment');
  const recommendationTable = readNative('recommendations');
  const skinTable = readNative('skins');
  const manifestPath = join(workspace, 'analysis/offline-original/ResourcePackerInfoSetXML.bytes');
  const manifest = readFileSync(manifestPath, 'utf8');
  const languagePath = join(nativeDirectory, 'EN_Garena_SG/languageMap.txt');
  const heroAdvice = JSON.parse(readFileSync(join(outputDirectory, 'tools/hero-notes.json'), 'utf8'));
  const languageMap = new Map();
  for (const line of readFileSync(languagePath, 'utf8').split(/\r?\n/)) {
    const separator = line.indexOf(' = ');
    if (separator > 0) languageMap.set(line.slice(0, separator).trim(), line.slice(separator + 3).trim());
  }
  const localize = (token) => languageMap.get(token) ?? token;
  const hash = (path) => createHash('sha256').update(readFileSync(path)).digest('hex');
  const roleNames = { 1: 'Đỡ đòn', 2: 'Đấu sĩ', 3: 'Sát thủ', 4: 'Pháp sư', 5: 'Xạ thủ', 6: 'Trợ thủ' };
  const nameAliases = {
    177: 'Lindis', 180: 'Max', 186: 'TeeMee', 187: 'Arum', 190: 'Tulen',
    506: 'Omen', 507: 'The Flash', 508: 'Wisp', 510: 'Liliana',
  };
  const itemAliases = {
    1125: 'Gươm Uriel', 1137: 'Thương Longinus', 1126: 'Kiếm Fafnir', 1133: 'Thánh kiếm',
    1127: 'Kiếm Muramasa', 1132: 'Quỷ kiếm', 1134: 'Phức hợp kiếm', 1136: 'Song đao bão táp',
    1138: 'Nanh Fenrir', 1142: 'Gươm sấm sét', 11361: 'Vuốt hung tàn', 11210: 'Đao truy hồn',
    11271: 'Liềm đoạt mệnh', 1144: 'Thương xuyên phá', 1231: 'Trượng hỗn mang',
    1233: 'Trượng bùng nổ', 1232: 'Vương miện Hecate', 1237: 'Ngọc đại pháp sư',
    1227: 'Quyền trượng Rhea', 1228: 'Thập tự kiếm', 1234: 'Trượng băng',
    1235: 'Mặt nạ Berith', 1236: 'Gươm tận thế', 1239: 'Gươm hiền triết',
    1238: 'Sách thánh', 1240: 'Dây chuyền lục bảo', 12211: 'Sách truy hồn',
    1326: 'Khiên Asterion', 1327: 'Giáp thống khổ', 1328: 'Nanh Hercules',
    1331: 'Áo choàng thần Ra', 1336: 'Khiên thất truyền', 1333: 'Khiên huyền thoại',
    1334: 'Giáp Gaia', 1335: 'Huân chương Troy', 1332: 'Huyết giáp',
    1128: 'Rìu Hyoga', 1337: 'Giáp hộ mệnh', 1338: 'Giáp cuồng nộ',
    13310: 'Áo choàng băng giá', 1339: 'Phù chú trường sinh',
    1421: 'Giày hộ vệ', 1422: 'Giày kiên cường', 1423: 'Giày thuật sĩ',
    1424: 'Giày phù thủy', 1425: 'Giày du mục', 1426: 'Giày Hermes',
    1521: 'Gươm hiến tế', 1522: 'Rìu Gnoll', 1523: 'Đao truy kích',
    1531: 'Gươm Loki', 1532: 'Rìu Leviathan', 1533: 'Kiếm truy hồn',
  };
  const tagNames = {
    survivor: 'Chống chịu', survival: 'Chống chịu', 'crowd control': 'Khống chế',
    damage: 'Sát thương', dps: 'Sát thương duy trì', dot: 'Sát thương theo thời gian',
    jungle: 'Đi rừng', burst: 'Dồn sát thương', 'burst damage': 'Dồn sát thương',
    support: 'Hỗ trợ', farmer: 'Tích lũy trang bị', finisher: 'Kết liễu',
    buff: 'Tăng hiệu quả đồng đội', 'team buff': 'Tăng hiệu quả đồng đội',
    assasin: 'Áp sát chủ lực', initiator: 'Mở giao tranh', pusher: 'Đẩy công trình',
    renegerate: 'Hồi phục', sustain: 'Hồi phục',
  };
  const declaredResources = new Set([...manifest.matchAll(/FullPathInResourcesWithoutExtension="([^"]+)"/g)]
    .map((match) => match[1].toLowerCase()));
  const baseSkins = new Set(skinTable.records.filter((skin) => skin.dwSkinID === 0).map((skin) => skin.dwHeroID));
  const candidates = heroTable.records.filter((hero) => hero.dwCfgID >= 100 && hero.dwCfgID < 600 &&
    roleNames[hero.bJob] && baseSkins.has(hero.dwCfgID));
  const roster = candidates.filter((hero) => declaredResources.has(hero.szCharacterInfo.toLowerCase()))
    .sort((first, second) => first.dwCfgID - second.dwCfgID);
  const validItems = new Map(equipmentTable.records.filter((item) => item.bInvalid === 0).map((item) => [item.wID, item]));
  const referencedItems = new Set();
  const heroes = roster.map((hero) => {
    const builds = recommendationTable.records.filter((row) => row.wHeroID === hero.dwCfgID)
      .sort((first, second) => first.wCombinationID - second.wCombinationID)
      .map((row) => {
        assert.equal(row.RecommendEquipID.length, 6);
        assert(row.RecommendEquipID.every((id) => id !== 0 && validItems.has(id)), `Invalid item for hero ${hero.dwCfgID}`);
        const nativePurpose = localize(row.szCombinationDesc);
        const purposes = nativePurpose.split(',').map((value) => {
          const tag = value.trim().toLowerCase();
          assert(tagNames[tag], `Missing purpose translation ${tag}`);
          return tagNames[tag];
        });
        const items = row.RecommendEquipID.map((id) => validItems.get(id));
        for (const id of row.RecommendEquipID) referencedItems.add(id);
        return {
          combinationId: row.wCombinationID,
          name: purposes.join(' / '),
          nativeName: localize(row.szCombinationName),
          nativePurpose,
          roleCode: row.bJob,
          role: roleNames[row.bJob],
          itemIds: row.RecommendEquipID,
          itemNames: items.map((item) => itemAliases[item.wID] ?? localize(item.szName)),
          nativeItemNames: items.map((item) => localize(item.szName)),
          totalBuyPrice: items.reduce((sum, item) => sum + item.dwBuyPrice, 0),
          requiresPunish: items.some((item) => item.bNeedPunish !== 0),
        };
      });
    assert.deepEqual(builds.map((build) => build.combinationId), [1, 2, 3]);
    assert(heroAdvice[hero.dwCfgID], `Missing advice for ${hero.dwCfgID}`);
    return {
      heroId: hero.dwCfgID,
      name: nameAliases[hero.dwCfgID] ?? localize(hero.szName).trim(),
      nativeName: localize(hero.szName),
      nativeNameToken: hero.szName,
      internalName: hero.szNamePinYin,
      nameSource: nameAliases[hero.dwCfgID] ? 'editorial-aov-alias' : 'native-english-localization',
      primaryRoleCode: hero.bJob,
      primaryRole: roleNames[hero.bJob],
      secondaryRoleCode: hero.bSecondJob,
      secondaryRole: roleNames[hero.bSecondJob] ?? null,
      actorResource: hero.szCharacterInfo,
      nativeSymbolRecommendationId: hero.dwSymbolRcmdID,
      runePresetId: `native-symbol-${hero.dwSymbolRcmdID}`,
      defaultRuneLevel: 3,
      advice: heroAdvice[hero.dwCfgID],
      builds,
    };
  });
  const equipment = [...referencedItems].sort((first, second) => first - second).map((id) => {
    const item = validItems.get(id);
    return {
      itemId: id,
      name: itemAliases[id] ?? localize(item.szName),
      nativeName: localize(item.szName),
      nativeNameToken: item.szName,
      nameSource: itemAliases[id] ? 'editorial-vietnamese-alias' : 'native-english-localization',
      nativeLevel: item.bLevel,
      nativeUsage: item.bUsage,
      buyPrice: item.dwBuyPrice,
      requiresPunish: item.bNeedPunish !== 0,
      recipeItemIds: item.PreEquipID.filter((recipeId) => recipeId !== 0),
    };
  });
  const source = (path, nativeType) => ({ path, nativeType, sha256: hash(join(workspace, path)) });
  const dataset = {
    schemaVersion: 1,
    gameVersion: '1.19.1.1',
    language: 'vi',
    scope: 'heroes-with-native-actor-resources',
    coverage: {
      heroTableRecordCount: heroTable.recordCount,
      configuredHeroCandidates: candidates.length,
      heroesWithActorResources: heroes.length,
      buildsPerHero: 3,
      publishedBuildCount: heroes.length * 3,
      nativeRecommendationRecordCount: recommendationTable.recordCount,
      nativeEquipmentRecordCount: equipmentTable.recordCount,
      referencedEquipmentCount: equipment.length,
      selectionRule: 'Hero ID 100..599, native job 1..6, skin 0 present, exact case-insensitive actorResource path in ResourcePackerInfoSetXML.',
      individualHeroBattleValidation: 'pending',
    },
    provenance: {
      suppliedApk: 'AOV_Offline_Local_1.19.1.1.apk',
      suppliedApkSha256: 'd895ea6e5ab67581b67b60c90821e442ab3bf4d5ee0bb8202c7910d33115ddee',
      extraction: 'Native app extracts its supplied nifs archive. ExtractNative invokes the supplied Assembly-CSharp-firstpass.dll ResData unpackers, disables network endian conversion, and verifies full record consumption.',
      sources: [
        source('analysis/native-data/Databin/Client/Actor/hero.bytes', 'ResHeroCfgInfo'),
        source('analysis/native-data/Databin/Client/Actor/heroSkin.bytes', 'ResHeroSkin'),
        source('analysis/native-data/Databin/Client/Battle/EquipInBattle.bytes', 'ResEquipInBattle'),
        source('analysis/native-data/Databin/Client/Battle/RecommendEquipInBattle.bytes', 'ResRecommendEquipInBattle'),
        source('analysis/offline-original/ResourcePackerInfoSetXML.bytes', 'CResourcePackerInfoSet'),
        source('analysis/native-data/EN_Garena_SG/languageMap.txt', 'Localization'),
      ],
      editorialNotes: 'Vietnamese item aliases, nine hero aliases, tactical advice, and translations of native build purpose tags were written for this guide. All six item IDs and their order come from the native table.',
    },
    enchantments: { availableInThisClient: false, guide: 'runes.md' },
    equipment,
    heroes,
    configuredHeroesWithoutActorResources: candidates.filter((hero) => !declaredResources.has(hero.szCharacterInfo.toLowerCase()))
      .sort((first, second) => first.dwCfgID - second.dwCfgID)
      .map((hero) => ({ heroId: hero.dwCfgID, internalName: hero.szNamePinYin, actorResource: hero.szCharacterInfo })),
  };
  assert.equal(new Set(heroes.map((hero) => hero.heroId)).size, heroes.length);
  assert.equal(heroes.length, 66, 'Review asset roster before publishing a different version');
  writeFileSync(join(outputDirectory, 'hero-presets.json'), JSON.stringify(dataset, null, 2) + '\n');
  const markdown = [
    '# Trang bị cho toàn bộ tướng có tài nguyên trong AOV 1.19.1.1', '',
    `Bộ dữ liệu bao phủ **${heroes.length} tướng**, **${heroes.length * 3} bộ trang bị** và **${equipment.length} món được sử dụng**. Mỗi tướng có ba bộ gồm sáu ID trang bị theo đúng thứ tự trong bảng RecommendEquipInBattle của APK được cung cấp. Hướng dẫn chiến thuật và các tên Việt do dự án biên soạn.`, '',
    'Danh sách dùng đồng thời dữ liệu tướng, trang phục gốc và tài nguyên actor của APK. Có 165 bản ghi trong hero.bytes, 126 bản ghi thỏa ID từ 100 đến 599, nghề từ 1 đến 6 và có trang phục gốc. Trong nhóm này, 66 đường dẫn actor khớp manifest tài nguyên. Phụ lục JSON ghi lại 60 bản ghi còn lại để việc kiểm tra phạm vi có thể lặp lại.', '',
    'Các tên Lindis, Max, TeeMee, Arum, Tulen, Omen, The Flash, Wisp và Liliana là tên AOV quen thuộc do dự án gắn cho mã tướng của tài nguyên. Bảng ngôn ngữ EN đi kèm đang chứa 0, tên thử nghiệm hoặc cách viết khác ở chín mã này. JSON lưu cả tên nguồn, mã nội bộ và nguồn đặt tên để đối chiếu.', '',
    '## Cách dùng', '',
    'Chọn tướng trong mục lục, đối chiếu vai trò và đọc ba mục đích của bộ trang bị. Dãy mũi tên biểu diễn sáu ô đề cử theo thứ tự nguồn. Chọn bộ phù hợp nhiệm vụ của mình và nguồn sát thương bên kia. Một số bộ giữ trang bị rừng cấp hai theo cấu hình gốc.', '',
    'Các bộ có ghi Trừng trị chứa món yêu cầu phép bổ trợ này trong cấu hình client. Vàng trong bảng là tổng giá mua đầy đủ của sáu món, dùng để so quy mô trang bị. Giá nâng cấp trong trận còn phụ thuộc các mảnh đã sở hữu.', '',
    'Mỗi tướng liên kết bảng ngọc native-symbol tương ứng trong [hướng dẫn ngọc](runes.md) và [dữ liệu ngọc](rune-presets.json). Cấp III là bộ mẫu, dữ liệu ngọc có thêm cấp I và II để đối chiếu. Hệ thống phù hiệu của các bản Liên Quân đời sau có trạng thái hỗ trợ trong hướng dẫn ngọc theo kết quả kiểm tra client này.', '',
    'Các ghi chú chiến thuật là hướng dẫn khởi đầu dựa trên vai trò và cơ chế tướng. Các bộ trang bị là đề cử đi kèm bản client, có thể điều chỉnh trong trận theo đội hình và tình hình thực tế.', '',
    '## Mục lục tướng', '',
    '| ID | Tướng | Vai trò chính | Bảng ngọc |', '| --- | --- | --- | --- |',
    ...heroes.map((hero) => `| ${hero.heroId} | [${hero.name}](#tuong-${hero.heroId}) | ${hero.primaryRole} | ${hero.runePresetId} |`), '',
    '## Các bộ trang bị',
  ];
  for (const hero of heroes) {
    markdown.push('', `<a id="tuong-${hero.heroId}"></a>`, '', `### ${hero.name} · ${hero.heroId}`, '',
      `${hero.primaryRole}${hero.secondaryRole ? ' / ' + hero.secondaryRole : ''}. Bảng ngọc ${hero.runePresetId}, mẫu cấp III.`, '',
      hero.advice, '', '| Bộ | Mục đích theo cấu hình | Thứ tự sáu trang bị | Tổng vàng |', '| --- | --- | --- | --- |');
    for (const build of hero.builds) {
      markdown.push(`| ${build.combinationId} | ${build.name}${build.requiresPunish ? ' · Trừng trị' : ''} | ${build.itemNames.join(' → ')} | ${build.totalBuyPrice} |`);
    }
  }
  markdown.push('', '## Đối chiếu tên và ID trang bị', '',
    'Tên Việt là tên đối chiếu do dự án biên soạn. Tên EN lấy trực tiếp từ languageMap của APK. Cột cấp giữ nguyên bLevel của dữ liệu gốc.', '',
    '| ID | Tên Việt | Tên EN nguồn | Cấp nguồn | Giá mua |', '| --- | --- | --- | --- | --- |',
    ...equipment.map((item) => `| ${item.itemId} | ${item.name} | ${item.nativeName} | ${item.nativeLevel} | ${item.buyPrice} |`), '',
    '## Nguồn và tái tạo', '',
    'Nguồn là APK AOV_Offline_Local_1.19.1.1.apk được cung cấp trong workspace, với SHA-256 d895ea6e5ab67581b67b60c90821e442ab3bf4d5ee0bb8202c7910d33115ddee. JSON lưu SHA-256 riêng cho từng tệp nguồn.', '',
    'Ứng dụng trích tài nguyên gốc từ game_resources.png ra thư mục Resources. Các tệp Databin đã trích được giữ trong analysis/native-data, manifest ở analysis/offline-original. Đây là dữ liệu phân tích cục bộ dùng để tái tạo hướng dẫn.', '',
    'Công cụ ExtractNative dùng chính bộ unpack ResData của DLL được cung cấp, đọc header 140 byte rồi kiểm tra toàn bộ chiều dài của từng bản ghi. Chạy các lệnh từ thư mục gốc dự án sau khi có tài nguyên native đã trích.', '',
    '~~~powershell',
    'dotnet build game-data/tools/ExtractNative.csproj',
    'dotnet game-data/tools/bin/Debug/net10.0/ExtractNative.dll analysis/apk/assets/bin/Data/Managed analysis/native-data/Databin/Client/Actor/hero.bytes ResHeroCfgInfo analysis/native-data/hero.json',
    'dotnet game-data/tools/bin/Debug/net10.0/ExtractNative.dll analysis/apk/assets/bin/Data/Managed analysis/native-data/Databin/Client/Actor/heroSkin.bytes ResHeroSkin analysis/native-data/skins.json',
    'dotnet game-data/tools/bin/Debug/net10.0/ExtractNative.dll analysis/apk/assets/bin/Data/Managed analysis/native-data/Databin/Client/Battle/EquipInBattle.bytes ResEquipInBattle analysis/native-data/equipment.json',
    'dotnet game-data/tools/bin/Debug/net10.0/ExtractNative.dll analysis/apk/assets/bin/Data/Managed analysis/native-data/Databin/Client/Battle/RecommendEquipInBattle.bytes ResRecommendEquipInBattle analysis/native-data/recommendations.json',
    'node game-data/tools/build-hero-guides.mjs', '~~~', '',
    'Bước tạo hướng dẫn kiểm tra đủ ba bộ cho từng tướng, đủ sáu món mỗi bộ, ID món tồn tại và bInvalid bằng 0. Việc kiểm tra dữ liệu đã hoàn tất cho toàn bộ 198 bộ. Việc chơi một trận riêng bằng từng tướng còn chờ kiểm tra thực tế.', '',
    'Trong APK vá, HeroPresets.GetDefaultRecommendEquipInfo đọc cấu hình server hợp lệ trước rồi lấy cấu hình native khi cần. ActorServerDataProvider và CCustomRcmdEquipInfo dùng đường đọc mặc định này để truyền đề cử vào trận và hiển thị trong sảnh.', '');
  writeFileSync(join(outputDirectory, 'README.md'), markdown.join('\n'));
  console.log(JSON.stringify({ heroes: heroes.length, builds: heroes.length * 3, referencedItems: equipment.length, missingActorResources: dataset.configuredHeroesWithoutActorResources.length }));
}

buildGuides();
