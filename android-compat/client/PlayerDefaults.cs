using System;
using System.Collections.Generic;
using Assets.Scripts.Framework;
using Assets.Scripts.GameSystem;
using CSProtocol;
using UnityEngine;

namespace Aov.PcClient
{
    public static class PlayerDefaults
    {
        private static uint level = 1;
        private static uint pvpLevel = 1;
        private static uint talentUnlockLevel;
        private static uint exp;
        private static uint pvpExp;
        private static uint gold;
        private static uint diamond;
        private static ulong dianQuan;
        private static readonly List<uint> ownedHeroes = new List<uint>();
        private static readonly List<uint> ownedSkins = new List<uint>();

        public static object ReceiveProfileObject(object value, byte packetType)
        {
            ReceiveProfile(packetType, value as Dictionary<string, object>);
            return value;
        }

        public static void ReceiveProfile(byte packetType, Dictionary<string, object> data)
        {
            if (data == null || (packetType != 7 && packetType != 38)) return;
            bool authentication = packetType == 7;
            if (authentication)
            {
                level = 1;
                pvpLevel = 1;
                talentUnlockLevel = 0;
                exp = 0;
                pvpExp = 0;
                gold = 0;
                diamond = 0;
                dianQuan = 0;
                ownedHeroes.Clear();
                ownedSkins.Clear();
            }
            level = Math.Max(1, ReadUInt(data, "level", level));
            pvpLevel = Math.Max(1, ReadUInt(data, "pvp_level", authentication ? level : pvpLevel));
            talentUnlockLevel = ReadUInt(data, "talent_unlock_level", talentUnlockLevel);
            exp = ReadUInt(data, "exp", exp);
            pvpExp = ReadUInt(data, "pvp_exp", pvpExp);
            gold = ReadUInt(data, "gold", gold);
            diamond = ReadUInt(data, "diamond", diamond);
            dianQuan = ReadUInt64(data, "dian_quan", dianQuan);
            ReadIds(data, "owned_heroes", ownedHeroes);
            ReadIds(data, "owned_skins", ownedSkins);
            if (authentication)
            {
                ulong uid = ReadUInt64(data, "uid", 0);
                if (uid != 0) ReplaceLocalCaches(uid, data);
                return;
            }
            ApplyProgressionAndCurrencies();
            if (data.ContainsKey("owned_heroes") || data.ContainsKey("owned_skins")) InitializeOwnedHeroes();
        }

        public static uint GetTalentUnlockLevel(CRoleInfo role)
        {
            return role == null ? 0 : Math.Max(role.PvpLevel, talentUnlockLevel);
        }

        public static CSPkg PrepareLogin(CSPkg packet)
        {
            SCPKG_CMD_GAMELOGINRSP response = packet.stPkgData.stGameLoginRsp;
            response.dwLevel = level;
            response.dwPvpLevel = pvpLevel;
            response.dwExp = exp;
            response.dwPvpExp = pvpExp;
            response.dwSkillPoint = 0;
            response.bAcntGM = 0;
            response.ullFuncUnlockFlag = 0;
            if (response.stCoinList != null && response.stCoinList.CoinCnt != null)
            {
                uint[] coins = response.stCoinList.CoinCnt;
                Array.Clear(coins, 0, coins.Length);
                if (coins.Length > 1) coins[1] = gold;
                if (coins.Length > 6) coins[6] = diamond;
            }
            return packet;
        }

        public static void InitializeRole()
        {
            CRoleInfo role = Singleton<CRoleInfoManager>.GetInstance().GetMasterRoleInfo();
            if (role == null) return;
            ApplyProgressionAndCurrencies();
            role.BurningCoin = 0;
            role.ArenaCoin = 0;
            role.SkinCoin = 0;
            role.SymbolCoin = 0;
            role.ExpPool = 0;
            role.GetUseableContainer(enCONTAINER_TYPE.ITEM).Clear();
            role.CleanUpBattleRecord();
            role.pvpDetail.stHookInfo.dwTotalNum = 0;
            role.pvpDetail.stHookInfo.dwWinNum = 0;
            role.pvpDetail.stKVDetail.dwNum = 0;
            if (role.m_rcmdEquipInfo == null) role.m_rcmdEquipInfo = new CCustomRcmdEquipInfo();
            COMDT_SELFDEFINE_EQUIP_INFO equipment = new COMDT_SELFDEFINE_EQUIP_INFO();
            equipment.construct();
            role.m_rcmdEquipInfo.InitializeCustomRecommendEquip(equipment);
            COMDT_ACNT_SYMBOLINFO symbols = new COMDT_ACNT_SYMBOLINFO();
            symbols.construct();
            symbols.bValidPageCnt = 2;
            symbols.bBuyPageCnt = 0;
            role.m_symbolInfo = new CSymbolInfo();
            role.m_symbolInfo.SetData(symbols);
            LocalOfflineServer.SyncLadderRank(LocalOfflineServer.ActiveRankGrade, LocalOfflineServer.ActiveRankStar, LocalOfflineServer.ActiveRankMaxGrade);
            SyncCustomAvatars(LocalOfflineServer.ActiveAvatarUrl);
            ShopCatalogs.Initialize();
        }

        public static void InitializeOwnedHeroes()
        {
            CRoleInfo role = Singleton<CRoleInfoManager>.GetInstance().GetMasterRoleInfo();
            if (role == null) return;
            role.Clear();
            role.freeHeroList.Clear();
            role.freeHeroSymbolList.Clear();
            role.battleHeroList.Clear();
            role.m_arenaDefHeroList.Clear();
            role.m_initHeroId = 0;
            for (int index = 0; index < ownedHeroes.Count; index++)
            {
                uint heroId = ownedHeroes[index];
                if (GameDataMgr.heroDatabin == null || GameDataMgr.heroDatabin.GetDataByKey(heroId) == null) continue;
                COMDT_HEROINFO hero = new COMDT_HEROINFO();
                hero.construct();
                hero.stCommonInfo.dwHeroID = heroId;
                hero.stCommonInfo.wLevel = 1;
                hero.stCommonInfo.wStar = 1;
                hero.stCommonInfo.stQuality.wQuality = 1;
                hero.stCommonInfo.dwMaskBits = 3;
                role.InitHero(hero);
                if (role.m_initHeroId == 0) role.m_initHeroId = heroId;
                COMDT_HERO_SKIN skins = new COMDT_HERO_SKIN();
                skins.dwHeroID = heroId;
                skins.ullSkinBits = 1;
                for (int skinIndex = 0; skinIndex < ownedSkins.Count; skinIndex++)
                {
                    uint skinHeroId;
                    uint skinId;
                    CSkinInfo.ResolveHeroSkin(ownedSkins[skinIndex], out skinHeroId, out skinId);
                    if (skinHeroId == heroId && skinId < 64) skins.ullSkinBits |= 1UL << (int)skinId;
                }
                role.SetHeroSkinData(skins);
            }
            role.m_nHeroSkinCount = role.GetHeroSkinCount(false);
        }

        public static CSymbolItem FindOwnedSymbol(CUseableContainer container, uint symbolId, int requestedCount)
        {
            if (container == null || symbolId == 0) return null;
            return container.GetUseableByBaseID(COM_ITEM_TYPE.COM_OBJTYPE_ITEMSYMBOL, symbolId) as CSymbolItem;
        }

        public static void SyncCustomAvatars(string avatarUrl)
        {
            LocalOfflineServer.ActiveAvatarUrl = avatarUrl ?? string.Empty;
            CSPkg packet = NetworkModule.CreateDefaultCSPKG(5302);
            SCPKG_CUS_HEADURL_NTF notification = packet.stPkgData.stCusHeadUrlNtf;
            notification.iCurHeadID = Math.Max(1, LocalOfflineServer.ActiveHeadIconId);
            notification.iHeadCnt = 1;
            notification.HeadIDList[0] = notification.iCurHeadID;
            HeadIconSys.NtyCusHeadUrls(packet);
        }

        public static void DenyLocalPurchase(CSPkg packet)
        {
            Singleton<Assets.Scripts.UI.CUIManager>.GetInstance().CloseSendMsgAlert();
            Singleton<Assets.Scripts.UI.CUIManager>.GetInstance().OpenTips(
                "Máy chủ PC cần hỗ trợ giao dịch mua tướng, trang phục và ngọc.", false, 3f, null, new object[0]);
        }

        private static void ApplyProgressionAndCurrencies()
        {
            if (!Singleton<CRoleInfoManager>.HasInstance()) return;
            CRoleInfo role = Singleton<CRoleInfoManager>.GetInstance().GetMasterRoleInfo();
            if (role == null) return;
            if (role.Level != level || role.Exp != exp)
            {
                SCPKG_NTF_ACNT_LEVELUP update = new SCPKG_NTF_ACNT_LEVELUP();
                update.dwNewLevel = level;
                update.dwNewExp = exp;
                update.dwNewMaxAP = role.MaxActionPoint;
                update.dwNewCurAP = role.CurActionPoint;
                role.OnLevelUp(update);
            }
            if (role.PvpLevel != pvpLevel) role.SetPvpLevel(pvpLevel);
            role.PvpExp = pvpExp;
            role.GoldCoin = gold;
            role.Diamond = diamond;
            role.DianQuan = dianQuan;
        }

        private static void ReplaceLocalCaches(ulong uid, Dictionary<string, object> data)
        {
            string suffix = uid.ToString();
            PlayerPrefs.SetString("LocalOfflineBattleStats_" + suffix, ReadString(data, "stats_b64"));
            PlayerPrefs.SetString("LocalOfflineSymbolData_" + suffix, ReadString(data, "symbol_data"));
            PlayerPrefs.SetInt("LocalOfflineSymbolDirty_" + suffix, 0);
            int count = Math.Max(0, Math.Min(1000, PlayerPrefs.GetInt("LocalOfflineMatchHistCnt_" + suffix, 0)));
            for (int index = 0; index < count; index++) PlayerPrefs.DeleteKey("LocalOfflineMatchHist_" + suffix + "_" + index);
            PlayerPrefs.SetInt("LocalOfflineMatchHistCnt_" + suffix, 0);
            PlayerPrefs.Save();
        }

        private static string ReadString(Dictionary<string, object> data, string key)
        {
            object value;
            return data.TryGetValue(key, out value) && value != null ? value.ToString() : string.Empty;
        }

        private static uint ReadUInt(Dictionary<string, object> data, string key, uint fallback)
        {
            ulong value = ReadUInt64(data, key, fallback);
            return (uint)Math.Min(uint.MaxValue, value);
        }

        private static ulong ReadUInt64(Dictionary<string, object> data, string key, ulong fallback)
        {
            object value;
            if (!data.TryGetValue(key, out value) || value == null) return fallback;
            ulong parsed;
            return ulong.TryParse(value.ToString(), out parsed) ? parsed : fallback;
        }

        private static void ReadIds(Dictionary<string, object> data, string key, List<uint> destination)
        {
            object value;
            if (!data.TryGetValue(key, out value)) return;
            destination.Clear();
            List<object> list = value as List<object>;
            if (list == null) return;
            for (int index = 0; index < list.Count; index++)
            {
                uint id;
                if (list[index] != null && uint.TryParse(list[index].ToString(), out id) && id != 0 && !destination.Contains(id)) destination.Add(id);
            }
        }
    }
}
