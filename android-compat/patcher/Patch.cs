using dnlib.DotNet;
using dnlib.DotNet.Emit;
using dnlib.DotNet.Writer;

string workspace = Path.GetFullPath(Path.Combine(AppContext.BaseDirectory, "../../../../../"));
string source = Path.Combine(workspace, "analysis/apk/assets/bin/Data/Managed");
string output = Path.Combine(workspace, "android-compat/managed");
using var client = ModuleDefMD.Load(Path.Combine(source, "Assembly-CSharp.dll"));
using var firstpass = ModuleDefMD.Load(Path.Combine(source, "Assembly-CSharp-firstpass.dll"));
using var helper = ModuleDefMD.Load(Path.Combine(output, "AovPcClient.dll"));
TypeDef connection = helper.GetTypes().Single(type => type.FullName == "Aov.PcClient.PcConnectionUI");
TypeDef vietnamese = helper.GetTypes().Single(type => type.FullName == "Aov.PcClient.VietnameseLocalization");
TypeDef playerDefaults = helper.GetTypes().Single(type => type.FullName == "Aov.PcClient.PlayerDefaults");

IMethod Import(ModuleDef destination, TypeDef type, string method) =>
    destination.Import(type.Methods.Single(member => member.Name == method));

void Prefix(MethodDef method, IMethod call)
{
    method.Body.Instructions.Insert(0, Instruction.Create(OpCodes.Call, call));
    method.Body.MaxStack = Math.Max(method.Body.MaxStack, (ushort)8);
}

void TranslateReturn(MethodDef method, int keyArgument)
{
    IMethod translate = Import(method.Module, vietnamese, "Translate");
    var temporary = new Local(method.Module.CorLibTypes.String);
    method.Body.Variables.Add(temporary);
    method.Body.InitLocals = true;
    foreach (Instruction instruction in method.Body.Instructions.ToArray())
    {
        if (instruction.OpCode != OpCodes.Ret) continue;
        int index = method.Body.Instructions.IndexOf(instruction);
        instruction.OpCode = OpCodes.Stloc;
        instruction.Operand = temporary;
        method.Body.Instructions.Insert(++index, Instruction.Create(keyArgument == 0 ? OpCodes.Ldarg_0 : OpCodes.Ldarg_1));
        method.Body.Instructions.Insert(++index, Instruction.Create(OpCodes.Ldloc, temporary));
        method.Body.Instructions.Insert(++index, Instruction.Create(OpCodes.Call, translate));
        method.Body.Instructions.Insert(++index, Instruction.Create(OpCodes.Ret));
    }
    method.Body.MaxStack = Math.Max(method.Body.MaxStack, (ushort)8);
}

TypeDef auth = client.GetTypes().Single(type => type.FullName == "Assets.Scripts.Framework.CustomAuthUI");
MethodDef address = auth.Methods.Single(method => method.Name == "GetServerAddress");
address.Body = new CilBody();
address.Body.Instructions.Add(Instruction.Create(OpCodes.Call, Import(client, connection, "GetServerAddress")));
address.Body.Instructions.Add(Instruction.Create(OpCodes.Ret));
Prefix(auth.Methods.Single(method => method.Name == "ShowAuthScreen"), Import(client, connection, "EnsureCreated"));

TypeDef offline = client.GetTypes().Single(type => type.FullName == "Assets.Scripts.Framework.LocalOfflineServer");
MethodDef botMatch = offline.Methods.Single(method => method.Name == "HandleMatchReq");
botMatch.Body = new CilBody();
botMatch.Body.Instructions.Add(Instruction.Create(OpCodes.Ldarg_0));
botMatch.Body.Instructions.Add(Instruction.Create(OpCodes.Ldarg_1));
botMatch.Body.Instructions.Add(Instruction.Create(OpCodes.Ldarg_2));
botMatch.Body.Instructions.Add(Instruction.Create(OpCodes.Call, Import(client, connection, "StartBotMatch")));
botMatch.Body.Instructions.Add(Instruction.Create(OpCodes.Ret));

TypeDef multiplayer = client.GetTypes().Single(type => type.FullName == "Assets.Scripts.Framework.VpsMultiplayerClient");
TypeDef framework = client.GetTypes().Single(type => type.FullName == "Assets.Scripts.Framework.GameFramework");
MethodDef renderSetter = framework.Methods.Single(method => method.Name == "set_c_renderFPS");
renderSetter.Body.Instructions.Insert(0, Instruction.Create(OpCodes.Ldarg_0));
renderSetter.Body.Instructions.Insert(1, Instruction.Create(OpCodes.Call, Import(client, connection, "NormalizeRenderFrameRate")));
renderSetter.Body.Instructions.Insert(2, Instruction.Create(OpCodes.Starg, renderSetter.Parameters[0]));
MethodDef frameworkInitializer = framework.Methods.Single(method => method.IsStaticConstructor);
Instruction defaultFps = frameworkInitializer.Body.Instructions.Single(instruction =>
    instruction.OpCode == OpCodes.Stsfld && instruction.Operand is IField field && field.Name == "_c_renderFPS");
int defaultFpsIndex = frameworkInitializer.Body.Instructions.IndexOf(defaultFps);
if (!frameworkInitializer.Body.Instructions[defaultFpsIndex - 1].IsLdcI4()) throw new InvalidOperationException("Initial FPS assignment changed");
frameworkInitializer.Body.Instructions[defaultFpsIndex - 1] = Instruction.CreateLdcI4(60);

MethodDef handlePacket = multiplayer.Methods.Single(method => method.Name == "HandlePacket");
Instruction parseJson = handlePacket.Body.Instructions.Single(instruction =>
    instruction.Operand is IMethod called && called.Name == "Deserialize");
int parseJsonIndex = handlePacket.Body.Instructions.IndexOf(parseJson);
handlePacket.Body.Instructions.Insert(parseJsonIndex + 1, Instruction.Create(OpCodes.Ldarg_1));
handlePacket.Body.Instructions.Insert(parseJsonIndex + 2, Instruction.Create(OpCodes.Call, Import(client, playerDefaults, "ReceiveProfileObject")));

MethodDef login = offline.Methods.Single(method => method.Name == "PerformLocalLogin" && method.MethodSig.Params.Count == 6);
Instruction loginEvent = login.Body.Instructions.Single(instruction =>
    instruction.Operand is IMethod called && called.Name == "onGameLoginEvent");
login.Body.Instructions.Insert(login.Body.Instructions.IndexOf(loginEvent),
    Instruction.Create(OpCodes.Call, Import(client, playerDefaults, "PrepareLogin")));

void DelegateBody(string originalName, string helperName, params OpCode[] arguments)
{
    MethodDef method = offline.Methods.Single(member => member.Name == originalName);
    method.Body = new CilBody();
    foreach (OpCode argument in arguments) method.Body.Instructions.Add(Instruction.Create(argument));
    method.Body.Instructions.Add(Instruction.Create(OpCodes.Call, Import(client, playerDefaults, helperName)));
    method.Body.Instructions.Add(Instruction.Create(OpCodes.Ret));
}

MethodDef initializeRole = offline.Methods.Single(method => method.Name == "InitLocalRoleSubsystems");
IMethod roleManager = (IMethod)initializeRole.Body.Instructions.First(instruction =>
    instruction.Operand is IMethod called && called.Name == "GetInstance").Operand;
IMethod masterRole = (IMethod)initializeRole.Body.Instructions.First(instruction =>
    instruction.Operand is IMethod called && called.Name == "GetMasterRoleInfo").Operand;
DelegateBody("InitLocalRoleSubsystems", "InitializeRole");
initializeRole.Body.Instructions.RemoveAt(initializeRole.Body.Instructions.Count - 1);
initializeRole.Body.Instructions.Add(Instruction.Create(OpCodes.Call, roleManager));
initializeRole.Body.Instructions.Add(Instruction.Create(OpCodes.Callvirt, masterRole));
initializeRole.Body.Instructions.Add(Instruction.Create(OpCodes.Call, offline.Methods.Single(method => method.Name == "LoadPersistedBattleStats")));
initializeRole.Body.Instructions.Add(Instruction.Create(OpCodes.Ret));
DelegateBody("UnlockAllHeroesAndSkins", "InitializeOwnedHeroes");
DelegateBody("EnsureSymbolItemInContainer", "FindOwnedSymbol", OpCodes.Ldarg_0, OpCodes.Ldarg_1, OpCodes.Ldarg_2);
DelegateBody("SyncCustomAvatars", "SyncCustomAvatars", OpCodes.Ldarg_0);
DelegateBody("HandleSymbolBuy", "DenyLocalPurchase", OpCodes.Ldarg_0);
DelegateBody("HandleShopBuy", "DenyLocalPurchase", OpCodes.Ldarg_0);

int talentLevelChecks = 0;
foreach (TypeDef type in client.GetTypes().Where(type => type.FullName == "CAddSkillSys" || type.FullName == "CAddSkillView"))
{
    foreach (MethodDef method in type.Methods.Where(method => method.HasBody))
    {
        for (int index = 0; index + 2 < method.Body.Instructions.Count; index++)
        {
            Instruction instruction = method.Body.Instructions[index];
            if (instruction.Operand is not IMethod called || called.Name != "get_PvpLevel") continue;
            if (method.Body.Instructions[index + 2].Operand is not IField field ||
                field.DeclaringType.FullName != "ResData.ResSkillUnlock" || field.Name != "wAcntLevel") continue;
            instruction.OpCode = OpCodes.Call;
            instruction.Operand = Import(client, playerDefaults, "GetTalentUnlockLevel");
            talentLevelChecks++;
        }
    }
}
if (talentLevelChecks != 4) throw new InvalidOperationException("Expected four talent unlock level checks");

TypeDef mallCommon = client.GetTypes().Single(type => type.FullName == "Assets.Scripts.GameSystem.CMallCommonController");
MethodDef setMallItem = mallCommon.Methods.Single(method => method.Name == "SetMallItem");
IMethod unityNotNull = (IMethod)setMallItem.Body.Instructions.First(instruction =>
    instruction.Operand is IMethod called && called.FullName ==
    "System.Boolean UnityEngine.Object::op_Inequality(UnityEngine.Object,UnityEngine.Object)").Operand;

void GuardOptionalReceiver(MethodDef method, Instruction call, bool returnsBoolean = false)
{
    int index = method.Body.Instructions.IndexOf(call);
    Instruction next = method.Body.Instructions[index + 1];
    Instruction[] guard =
    {
        Instruction.Create(OpCodes.Dup),
        Instruction.Create(OpCodes.Ldnull),
        Instruction.Create(OpCodes.Call, unityNotNull),
        Instruction.Create(OpCodes.Brtrue, call),
        Instruction.Create(OpCodes.Pop),
        Instruction.Create(returnsBoolean ? OpCodes.Ldc_I4_0 : OpCodes.Ldnull),
        Instruction.Create(OpCodes.Br, next)
    };
    foreach (Instruction instruction in guard) method.Body.Instructions.Insert(index++, instruction);
}

Instruction FindWidgetComponent(string fieldName, string componentType) =>
    setMallItem.Body.Instructions.Single(instruction =>
    {
        int index = setMallItem.Body.Instructions.IndexOf(instruction);
        return instruction.OpCode == OpCodes.Callvirt && instruction.Operand is MethodSpec called &&
            called.Name == "GetComponent" && called.GenericInstMethodSig.GenericArguments.Single().FullName == componentType &&
            index > 0 && setMallItem.Body.Instructions[index - 1].Operand is IField field && field.Name == fieldName;
    });

Instruction optionalLinkText = FindWidgetComponent("m_linkBtnText", "UnityEngine.UI.Text");
int linkTextIndex = setMallItem.Body.Instructions.IndexOf(optionalLinkText);
Instruction linkTextStore = setMallItem.Body.Instructions[linkTextIndex + 1];
if (linkTextStore.Operand is not Local linkTextLocal)
    throw new InvalidOperationException("Mall link text local changed");
Instruction linkGradient = setMallItem.Body.Instructions.Skip(linkTextIndex).First(instruction =>
    instruction.Operand is MethodSpec called && called.Name == "GetComponent" &&
    called.GenericInstMethodSig.GenericArguments.Single().FullName == "Gradient");
Instruction afterLinkGradient = setMallItem.Body.Instructions[setMallItem.Body.Instructions.IndexOf(linkGradient) + 2];
GuardOptionalReceiver(setMallItem, optionalLinkText);
int afterLinkTextStore = setMallItem.Body.Instructions.IndexOf(linkTextStore) + 1;
setMallItem.Body.Instructions.Insert(afterLinkTextStore++, Instruction.Create(OpCodes.Ldloc, linkTextLocal));
setMallItem.Body.Instructions.Insert(afterLinkTextStore++, Instruction.Create(OpCodes.Ldnull));
setMallItem.Body.Instructions.Insert(afterLinkTextStore++, Instruction.Create(OpCodes.Call, unityNotNull));
setMallItem.Body.Instructions.Insert(afterLinkTextStore, Instruction.Create(OpCodes.Brfalse, afterLinkGradient));
GuardOptionalReceiver(setMallItem, FindWidgetComponent("m_linkBtn", "UnityEngine.UI.Image"));
MethodDef setBoutique = mallCommon.Methods.Single(method => method.Name == "SetBoutique");
Instruction optionalLinkActive = setBoutique.Body.Instructions.Single(instruction =>
{
    int index = setBoutique.Body.Instructions.IndexOf(instruction);
    return instruction.Operand is IMethod called && called.Name == "get_activeSelf" && index > 0 &&
        setBoutique.Body.Instructions[index - 1].Operand is IField field && field.Name == "m_linkBtn";
});
GuardOptionalReceiver(setBoutique, optionalLinkActive, returnsBoolean: true);
setMallItem.Body.SimplifyBranches();
setBoutique.Body.SimplifyBranches();

TypeDef shopCatalogs = helper.GetTypes().Single(type => type.FullName == "Aov.PcClient.ShopCatalogs");
TypeDef mallRecommend = client.GetTypes().Single(type => type.FullName == "Assets.Scripts.GameSystem.CMallRecommendTab");
MethodDef refreshPoolData = mallRecommend.Methods.Single(method => method.Name == "RefreshPoolData");
Instruction originalRefreshPoolData = refreshPoolData.Body.Instructions[0];
refreshPoolData.Body.Instructions.Insert(0, Instruction.Create(OpCodes.Call, Import(client, shopCatalogs, "HasRecommendationPools")));
refreshPoolData.Body.Instructions.Insert(1, Instruction.Create(OpCodes.Brtrue, originalRefreshPoolData));
refreshPoolData.Body.Instructions.Insert(2, Instruction.Create(OpCodes.Ldc_I4_1));
refreshPoolData.Body.Instructions.Insert(3, Instruction.Create(OpCodes.Ret));
MethodDef refreshPoolView = mallRecommend.Methods.Single(method => method.Name == "RefreshPoolView");
Instruction originalRefreshPoolView = refreshPoolView.Body.Instructions[0];
refreshPoolView.Body.Instructions.Insert(0, Instruction.Create(OpCodes.Call, Import(client, shopCatalogs, "PrepareRecommendationPoolView")));
refreshPoolView.Body.Instructions.Insert(1, Instruction.Create(OpCodes.Brtrue, originalRefreshPoolView));
refreshPoolView.Body.Instructions.Insert(2, Instruction.Create(OpCodes.Ret));
Console.WriteLine("Patched 3 optional mall component receivers, 1 optional link text component and 2 optional recommendation pool entry points.");

TypeDef heroPresets = helper.GetTypes().Single(type => type.FullName == "Aov.PcClient.HeroPresets");
TypeDef equipmentSystem = client.GetTypes().Single(type => type.Name == "CEquipSystem");
MethodDef defaultEquipment = equipmentSystem.Methods.Single(method => method.Name == "GetDefaultRecommendEquipInfo");
defaultEquipment.Body = new CilBody();
foreach (Parameter parameter in defaultEquipment.Parameters.Where(parameter => !parameter.IsHiddenThisParameter))
    defaultEquipment.Body.Instructions.Add(Instruction.Create(OpCodes.Ldarg, parameter));
defaultEquipment.Body.Instructions.Add(Instruction.Create(OpCodes.Call, Import(client, heroPresets, "GetDefaultRecommendEquipInfo")));
defaultEquipment.Body.Instructions.Add(Instruction.Create(OpCodes.Ret));

TypeDef battleEquipment = helper.GetTypes().Single(type => type.FullName == "Aov.PcClient.BattleEquipment");
void PrefixWithArguments(MethodDef method, string hookName, params OpCode[] arguments)
{
    int index = 0;
    foreach (OpCode argument in arguments) method.Body.Instructions.Insert(index++, Instruction.Create(argument));
    method.Body.Instructions.Insert(index, Instruction.Create(OpCodes.Call, Import(client, battleEquipment, hookName)));
}

void BeforeReturn(MethodDef method, string hookName, params OpCode[] arguments)
{
    foreach (Instruction instruction in method.Body.Instructions.ToArray())
    {
        if (instruction.OpCode != OpCodes.Ret) continue;
        int index = method.Body.Instructions.IndexOf(instruction);
        instruction.OpCode = OpCodes.Nop;
        foreach (OpCode argument in arguments) method.Body.Instructions.Insert(++index, Instruction.Create(argument));
        method.Body.Instructions.Insert(++index, Instruction.Create(OpCodes.Call, Import(client, battleEquipment, hookName)));
        method.Body.Instructions.Insert(++index, Instruction.Create(OpCodes.Ret));
    }
}

PrefixWithArguments(multiplayer.Methods.Single(method => method.Name == "HandleMatchLoad"), "ResetBattle");
TypeDef equipComponent = client.GetTypes().Single(type => type.Name == "EquipComponent");
BeforeReturn(equipComponent.Methods.Single(method => method.Name == "InitializeRecommendEquips"), "OnEquipmentInitialized", OpCodes.Ldarg_0);
PrefixWithArguments(equipComponent.Methods.Single(method => method.Name == "TryBuyEquipmentIfComputer"), "OnBotPurchaseCheck", OpCodes.Ldarg_0);
TypeDef battleEquipmentSystem = client.GetTypes().Single(type => type.Name == "CBattleEquipSystem");
PrefixWithArguments(battleEquipmentSystem.Methods.Single(method => method.Name == "SendBuyEquipFrameCommand"), "OnPurchaseRequested", OpCodes.Ldarg_1, OpCodes.Ldarg_2);
MethodDef executePurchase = battleEquipmentSystem.Methods.Single(method => method.Name == "ExecuteBuyEquipFrameCommand");
PrefixWithArguments(executePurchase, "BeforePurchase", OpCodes.Ldarg_1, OpCodes.Ldarg_2);
BeforeReturn(executePurchase, "AfterPurchase", OpCodes.Ldarg_1, OpCodes.Ldarg_2);

int frameRateSetters = 0;
foreach (TypeDef type in client.GetTypes())
{
    foreach (MethodDef method in type.Methods.Where(method => method.HasBody))
    {
        foreach (Instruction instruction in method.Body.Instructions)
        {
            if (instruction.OpCode == OpCodes.Call && instruction.Operand is IMethod called &&
                called.FullName == "System.Void UnityEngine.Application::set_targetFrameRate(System.Int32)")
            {
                instruction.Operand = Import(client, connection, "SetRenderFrameRate");
                Console.WriteLine($"60 FPS render target hook {method.FullName}");
                frameRateSetters++;
            }
        }
    }
}
if (frameRateSetters == 0) throw new InvalidOperationException("Render frame-rate setter was not found");
foreach (Instruction instruction in multiplayer.Methods.Single(method => method.Name == "Awake").Body.Instructions)
{
    if (instruction.OpCode == OpCodes.Ldstr && instruction.Operand is string text && text == "180.93.193.192:6629")
    {
        instruction.OpCode = OpCodes.Call;
        instruction.Operand = Import(client, connection, "GetServerAddress");
    }
}
int aiFields = 0;
foreach (MethodDef method in multiplayer.Methods.Where(method => method.HasBody))
{
    foreach (Instruction instruction in method.Body.Instructions.ToArray())
    {
        if (instruction.OpCode != OpCodes.Stfld || instruction.Operand is not IField field || field.Name != "bAILevel") continue;
        int index = method.Body.Instructions.IndexOf(instruction);
        if (!method.Body.Instructions[index - 1].IsLdcI4() || method.Body.Instructions[index - 1].GetLdcI4Value() != 2)
            throw new InvalidOperationException("AI difficulty assignment changed");
        method.Body.Instructions[index - 1] = Instruction.Create(OpCodes.Ldarg_1);
        method.Body.Instructions.Insert(index, Instruction.Create(OpCodes.Call, Import(client, connection, "ReadAiLevel")));
        aiFields++;
    }
}
if (aiFields != 2) throw new InvalidOperationException("Expected pick and load AI difficulty assignments");

var authTranslations = new Dictionary<string, string>
{
    ["AOV ONLINE SERVER"] = "AOV · MÁY CHỦ PC",
    ["DANG NHAP"] = "ĐĂNG NHẬP", ["DANG KY"] = "ĐĂNG KÝ",
    ["Tai khoan:"] = "Tài khoản", ["Ten in-game:"] = "Tên hiển thị",
    ["Mat khau:"] = "Mật khẩu", ["Nhap lai MK:"] = "Nhập lại MK",
    [" Tu dong dang nhap lan sau"] = " Tự đăng nhập lần sau",
    ["DANG KET NOI..."] = "ĐANG KẾT NỐI...", ["DANG TAO TAI KHOAN..."] = "ĐANG TẠO TÀI KHOẢN...",
    ["TAO TAI KHOAN"] = "TẠO TÀI KHOẢN",
    ["Dang nhap hoac tao tai khoan de vao game."] = "Đăng nhập hoặc tạo tài khoản trên PC.",
    ["Nhap tai khoan va mat khau de dang nhap."] = "Nhập tài khoản và mật khẩu để đăng nhập.",
    ["Tao tai khoan moi (tu dong cap full test)."] = "Tạo tài khoản mới trên máy chủ PC.",
    ["Dang tu dong ket noi may chu..."] = "Đang tự kết nối máy chủ PC...",
    ["Dang ket noi may chu..."] = "Đang kết nối máy chủ PC...",
    ["Dang tao tai khoan..."] = "Đang tạo tài khoản trên PC...",
    ["Vui long dang nhap lai: "] = "Vui lòng đăng nhập lại. ",
    ["Tai khoan phai tu 3-20 ky tu (chu, so, _, ., -)."] = "Tài khoản cần 3–20 ký tự gồm chữ, số, _, . hoặc -.",
    ["Mat khau phai it nhat 4 ky tu."] = "Mật khẩu cần ít nhất 4 ký tự.",
    ["Mat khau phai tu 4-64 ky tu."] = "Mật khẩu cần 4–64 ký tự.",
    ["Mat khau nhap lai khong khop."] = "Hai mật khẩu chưa khớp."
};
int literals = 0;
foreach (TypeDef type in client.GetTypes())
{
    foreach (MethodDef method in type.Methods.Where(method => method.HasBody))
    {
        method.Body.KeepOldMaxStack = true;
        method.Body.MaxStack = Math.Max(method.Body.MaxStack, (ushort)8);
        foreach (Instruction instruction in method.Body.Instructions)
        {
            if (instruction.OpCode == OpCodes.Ldstr && instruction.Operand is string text && authTranslations.TryGetValue(text, out string? translated))
            { instruction.Operand = translated; literals++; }
        }
    }
}
TypeDef manager = client.GetTypes().Single(type => type.FullName == "CTextManager");
TranslateReturn(manager.Methods.Single(method => method.Name == "GetText" && method.MethodSig.Params.Count == 1), 1);
TypeDef localization = firstpass.GetTypes().Single(type => type.FullName == "Localization");
TranslateReturn(localization.Methods.Single(method => method.Name == "Get"), 0);
TranslateReturn(localization.Methods.Single(method => method.Name == "GetXlsLocalString"), 0);
foreach (TypeDef type in firstpass.GetTypes())
    foreach (MethodDef method in type.Methods.Where(method => method.HasBody))
        method.Body.KeepOldMaxStack = true;

void Save(ModuleDef module, string filename)
{
    var options = new ModuleWriterOptions(module);
    options.MetadataOptions.Flags |= MetadataFlags.PreserveAll;
    module.Write(Path.Combine(output, filename), options);
}
Save(client, "Assembly-CSharp.dll");
Save(firstpass, "Assembly-CSharp-firstpass.dll");
File.Copy(Path.Combine(source, "Assembly-UnityScript-firstpass.dll"), Path.Combine(output, "Assembly-UnityScript-firstpass.dll"), true);
Console.WriteLine($"Patched PC endpoint, online authentication, PC bot matches, AI difficulty, talent unlocks ({talentLevelChecks} checks), 60 FPS ({frameRateSetters} setters) and Vietnamese lookups. Translated {literals} UI literals.");
