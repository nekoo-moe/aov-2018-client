using System.Collections.Generic;
using Assets.Scripts.Framework;
using Assets.Scripts.GameLogic;
using Assets.Scripts.GameSystem;
using Assets.Scripts.UI;
using CSProtocol;
using ResData;
using UnityEngine;

namespace Aov.PcClient
{
    public static class ShopCatalogs
    {
        // Resource-supported roster recorded in game-data/hero-presets.json.
        private static readonly uint[] catalogHeroes =
        {
            105, 106, 107, 108, 109, 110, 111, 112, 113, 114, 115, 116, 117, 118, 119, 120,
            123, 124, 126, 127, 128, 129, 130, 131, 133, 134, 135, 136, 139, 140, 141, 142,
            144, 146, 148, 149, 150, 152, 153, 156, 157, 162, 163, 166, 167, 168, 169, 170,
            171, 173, 174, 175, 177, 180, 184, 186, 187, 190, 501, 502, 503, 504, 506, 507,
            508, 510
        };

        public static void Initialize()
        {
            InitializeHeroesAndSkins();
            InitializeItems();
            Debug.Log("[PcShopCatalogs] heroes=" + GameDataMgr.heroShopInfoDict.Count +
                " skins=" + GameDataMgr.skinShopInfoDict.Count +
                " offers=" + GameDataMgr.specSaleDict.Count +
                " recommendations=" + GameDataMgr.recommendProductDict.Count +
                " boutique=" + GameDataMgr.boutiqueDict.Count);
        }

        public static bool HasRecommendationPools()
        {
            return GameDataMgr.recommendLotteryCtrlDict.Count > 0 && GameDataMgr.recommendRewardDict.Count > 0;
        }

        public static bool PrepareRecommendationPoolView()
        {
            if (HasRecommendationPools()) return true;
            CUIFormScript form = Singleton<CMallSystem>.GetInstance().m_MallForm;
            if (form != null)
            {
                GameObject rewards = Utility.FindChild(form.gameObject, "pnlBodyBg/pnlRecommend/rewardBody");
                if (rewards != null) rewards.SetActive(false);
            }
            return false;
        }

        private static void InitializeHeroesAndSkins()
        {
            if (GameDataMgr.heroDatabin == null || GameDataMgr.heroSkinDatabin == null) return;
            CResourceManager resources = Singleton<CResourceManager>.GetInstance();
            for (int index = 0; index < catalogHeroes.Length; index++)
            {
                uint heroId = catalogHeroes[index];
                ResHeroCfgInfo hero = GameDataMgr.heroDatabin.GetDataByKey(heroId);
                if (hero == null || CSkinInfo.GetHeroSkin(heroId, 0) == null) continue;
                string actorPath = StringHelper.UTF8BytesToString(ref hero.szCharacterInfo);
                if (string.IsNullOrEmpty(actorPath)) continue;
                CActorInfo actor = CActorInfo.GetActorInfo(actorPath, enResourceType.ActorInfo);
                if (actor == null || !HasSkinResources(resources, actor, 0)) continue;
                if (!GameDataMgr.heroShopInfoDict.ContainsKey(heroId))
                {
                    ResHeroShop entry = new ResHeroShop();
                    entry.dwCfgID = heroId;
                    entry.bShowInMgr = 1;
                    entry.bShowInShop = 1;
                    entry.dwOnTimeGen = 0;
                    entry.dwOffTimeGen = uint.MaxValue;
                    GameDataMgr.heroShopInfoDict.Add(heroId, entry);
                }
                AddRecommendation(COM_ITEM_TYPE.COM_OBJTYPE_HERO, heroId);
                AddBoutique(COM_ITEM_TYPE.COM_OBJTYPE_HERO, heroId);
                Dictionary<long, object>.Enumerator skins = GameDataMgr.heroSkinDatabin.GetEnumerator();
                while (skins.MoveNext())
                {
                    ResHeroSkin skin = skins.Current.Value as ResHeroSkin;
                    if (skin == null || skin.dwHeroID != heroId ||
                        !HasSkinResources(resources, actor, (int)skin.dwSkinID)) continue;
                    if (!GameDataMgr.skinShopInfoDict.ContainsKey(skin.dwID))
                    {
                        ResHeroSkinShop entry = new ResHeroSkinShop();
                        entry.dwID = skin.dwID;
                        entry.bShowInMgr = 1;
                        entry.bShowInShop = 1;
                        entry.dwOnTimeGen = 0;
                        entry.dwOffTimeGen = uint.MaxValue;
                        GameDataMgr.skinShopInfoDict.Add(skin.dwID, entry);
                    }
                    if (skin.dwSkinID == 0) continue;
                    AddRecommendation(COM_ITEM_TYPE.COM_OBJTYPE_HEROSKIN, skin.dwID);
                    AddBoutique(COM_ITEM_TYPE.COM_OBJTYPE_HEROSKIN, skin.dwID);
                }
            }
        }

        private static bool HasSkinResources(CResourceManager resources, CActorInfo actor, int skinId)
        {
            string battlePrefab = actor.GetArtPrefabName(skinId);
            string lobbyPrefab = actor.GetArtPrefabNameLobby(skinId);
            return !string.IsNullOrEmpty(battlePrefab) && !string.IsNullOrEmpty(lobbyPrefab) &&
                resources.GetResourceBelongedPackerInfo(battlePrefab) != null &&
                resources.GetResourceBelongedPackerInfo(lobbyPrefab) != null;
        }

        private static void AddRecommendation(COM_ITEM_TYPE type, uint itemId)
        {
            if (GameDataMgr.recommendProductDict.ContainsKey(itemId)) return;
            ResSaleRecommend entry = new ResSaleRecommend();
            entry.dwID = itemId;
            entry.wSaleType = (ushort)type;
            entry.dwSaleID = itemId;
            entry.dwOnTimeGen = 0;
            entry.dwOffTimeGen = int.MaxValue;
            GameDataMgr.recommendProductDict.Add(itemId, entry);
        }

        private static void AddBoutique(COM_ITEM_TYPE type, uint itemId)
        {
            if (GameDataMgr.boutiqueDict.ContainsKey(itemId)) return;
            ResBoutiqueConf entry = new ResBoutiqueConf();
            entry.dwID = itemId;
            entry.bBoutiqueType = (byte)RES_BOUTIQUE_TYPE.RES_BOUTIQUE_TYPE_HOT_SALE;
            entry.wItemType = (ushort)type;
            entry.dwItemID = itemId;
            entry.dwOnTimeGen = 0;
            entry.dwOffTimeGen = int.MaxValue;
            entry.iSortID = (int)itemId;
            GameDataMgr.boutiqueDict.Add(itemId, entry);
        }

        private static void InitializeItems()
        {
            if (GameDataMgr.itemDatabin == null) return;
            Dictionary<long, object>.Enumerator items = GameDataMgr.itemDatabin.GetEnumerator();
            while (items.MoveNext())
            {
                ResPropInfo item = items.Current.Value as ResPropInfo;
                if (item == null || item.dwID == 0 || item.bIsView == 0) continue;
                if (item.dwCouponsBuy > 0)
                    AddItemOffer(item.dwID, RES_SHOPBUY_COINTYPE.RES_SHOPBUY_TYPE_COUPONS, RES_SPECSALE_SUBTYPE.RES_SPECSALE_NORMAL);
                if (item.dwDiamondBuy > 0)
                    AddItemOffer(item.dwID, RES_SHOPBUY_COINTYPE.RES_SHOPBUY_TYPE_DIAMOND, RES_SPECSALE_SUBTYPE.RES_SPECSALE_DIA_HOT);
            }
        }

        private static void AddItemOffer(uint itemId, RES_SHOPBUY_COINTYPE currency, RES_SPECSALE_SUBTYPE shelf)
        {
            uint key = itemId * 16u + (uint)currency;
            if (GameDataMgr.specSaleDict.ContainsKey(key)) return;
            ResSpecSale entry = new ResSpecSale();
            entry.dwId = key;
            entry.dwSpecSaleType = (uint)COM_ITEM_TYPE.COM_OBJTYPE_ITEMPROP;
            entry.dwSpecSaleId = itemId;
            entry.bCostType = (byte)currency;
            entry.fDiscount = 10000f;
            entry.dwEndVIPLvl = uint.MaxValue;
            entry.dwOnTimeGen = 0;
            entry.dwOffTimeGen = int.MaxValue;
            entry.dwSaleSubType = (uint)shelf;
            GameDataMgr.specSaleDict.Add(key, entry);
        }
    }
}
