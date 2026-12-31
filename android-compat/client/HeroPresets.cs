using Assets.Scripts.Framework;
using ResData;

namespace Aov.PcClient
{
    public static class HeroPresets
    {
        private static DatabinTable<ResRecommendEquipInBattle, long> nativeRecommendations;

        public static bool GetDefaultRecommendEquipInfo(uint heroID, uint combinationID, out ResRecommendEquipInBattle recommendation)
        {
            long key = GameDataMgr.GetDoubleKey(heroID, combinationID);
            if (GameDataMgr.svr2CltRecmdEquipDic.TryGetValue(key, out recommendation) && IsValid(recommendation))
                return true;

            if (nativeRecommendations == null)
                nativeRecommendations = new DatabinTable<ResRecommendEquipInBattle, long>(
                    "Databin/Client/Battle/RecommendEquipInBattle.bytes", "wHeroID", "wCombinationID");

            recommendation = nativeRecommendations.GetDataByKey(key);
            if (IsValid(recommendation)) return true;

            recommendation = new ResRecommendEquipInBattle();
            return false;
        }

        private static bool IsValid(ResRecommendEquipInBattle recommendation)
        {
            if (recommendation == null || recommendation.RecommendEquipID == null ||
                recommendation.RecommendEquipID.Length != 6 || GameDataMgr.m_equipInBattleDatabin == null)
                return false;

            for (int index = 0; index < recommendation.RecommendEquipID.Length; index++)
            {
                ushort itemID = recommendation.RecommendEquipID[index];
                ResEquipInBattle item = GameDataMgr.m_equipInBattleDatabin.GetDataByKey(itemID);
                if (itemID == 0 || item == null || item.bInvalid != 0) return false;
            }
            return true;
        }
    }
}
