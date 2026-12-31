using System;
using System.Collections.Generic;
using System.Text;
using Assets.Scripts.Common;
using Assets.Scripts.GameLogic;
using UnityEngine;

namespace Aov.PcClient
{
    public static class BattleEquipment
    {
        private sealed class PurchaseState
        {
            public int GoldBefore;
            public string EquipsBefore;
            public ushort EquipId;
            public bool HasPurchase;
            public float NextFailedPurchaseLog;
            public float NextBotLog;
            public float LastInitialized = -10f;
        }

        private static readonly Dictionary<uint, PurchaseState> states = new Dictionary<uint, PurchaseState>();
        private static bool reportedError;

        public static void ResetBattle()
        {
            states.Clear();
            reportedError = false;
        }

        public static void OnEquipmentInitialized(EquipComponent equipment)
        {
            try
            {
                if (equipment == null || equipment.actor == null || equipment.actor.TheActorMeta.ActorType != ActorTypeDef.Actor_Type_Hero) return;
                PurchaseState state = GetState(equipment.actor.ObjID);
                float now = Time.realtimeSinceStartup;
                if (now - state.LastInitialized < 1f) return;
                state.LastInitialized = now;
                state.NextBotLog = now + 30f;
                Debug.Log("[AOV Equip] initialized " + DescribeActor(equipment.actor) +
                    " plan=" + equipment.GetActorCurUseRecommendEquipGroup() +
                    " recommend=" + DescribeRecommendations(equipment) +
                    " inventory=" + DescribeEquips(equipment));
            }
            catch (Exception error) { ReportError(error); }
        }

        public static void OnPurchaseRequested(ushort equipId, bool quickBuy)
        {
            Debug.Log("[AOV Equip] requested item=" + equipId + " quick=" + quickBuy);
        }

        public static void BeforePurchase(ushort equipId, ref PoolObjHandle<ActorRoot> actor)
        {
            try
            {
                if (!actor.HasValue || actor.handle.ValueComponent == null || actor.handle.EquipComponent == null) return;
                PurchaseState state = GetState(actor.handle.ObjID);
                state.EquipId = equipId;
                state.GoldBefore = actor.handle.ValueComponent.GetGoldCoinInBattle();
                state.EquipsBefore = DescribeEquips(actor.handle.EquipComponent);
                state.HasPurchase = true;
            }
            catch (Exception error) { ReportError(error); }
        }

        public static void AfterPurchase(ushort equipId, ref PoolObjHandle<ActorRoot> actor)
        {
            try
            {
                if (!actor.HasValue || actor.handle.ValueComponent == null || actor.handle.EquipComponent == null) return;
                PurchaseState state = GetState(actor.handle.ObjID);
                if (!state.HasPurchase || state.EquipId != equipId) return;
                state.HasPurchase = false;
                int goldAfter = actor.handle.ValueComponent.GetGoldCoinInBattle();
                string equipsAfter = DescribeEquips(actor.handle.EquipComponent);
                bool changed = state.GoldBefore != goldAfter || state.EquipsBefore != equipsAfter;
                float now = Time.realtimeSinceStartup;
                if (!changed && now < state.NextFailedPurchaseLog) return;
                if (!changed) state.NextFailedPurchaseLog = now + 15f;
                Debug.Log("[AOV Equip] executed " + DescribeActor(actor.handle) +
                    " item=" + equipId + " changed=" + changed +
                    " gold=" + state.GoldBefore + "->" + goldAfter +
                    " inventory=" + state.EquipsBefore + "->" + equipsAfter);
            }
            catch (Exception error) { ReportError(error); }
        }

        public static void OnBotPurchaseCheck(EquipComponent equipment)
        {
            try
            {
                if (equipment == null || equipment.actor == null || equipment.actor.ValueComponent == null) return;
                PurchaseState state = GetState(equipment.actor.ObjID);
                float now = Time.realtimeSinceStartup;
                if (now < state.NextBotLog) return;
                state.NextBotLog = now + 30f;
                Debug.Log("[AOV Equip] bot-check " + DescribeActor(equipment.actor) +
                    " recommend=" + DescribeRecommendations(equipment) +
                    " inventory=" + DescribeEquips(equipment));
            }
            catch (Exception error) { ReportError(error); }
        }

        private static PurchaseState GetState(uint actorId)
        {
            PurchaseState state;
            if (!states.TryGetValue(actorId, out state))
            {
                state = new PurchaseState();
                states.Add(actorId, state);
            }
            return state;
        }

        private static string DescribeActor(ActorRoot actor)
        {
            return "actor=" + actor.ObjID + " player=" + actor.TheActorMeta.PlayerId +
                " hero=" + actor.TheActorMeta.ConfigId + " ai=" +
                (actor.ActorAgent != null && actor.ActorAgent.IsAutoAI()) +
                " gold=" + ((actor.ValueComponent == null) ? 0 : actor.ValueComponent.GetGoldCoinInBattle()) +
                " income=" + ((actor.ValueComponent == null) ? 0 : actor.ValueComponent.GetGoldCoinIncomeInBattle());
        }

        private static string DescribeEquips(EquipComponent equipment)
        {
            stEquipInfo[] equips = equipment.GetEquips();
            StringBuilder text = new StringBuilder();
            for (int index = 0; index < equips.Length; index++)
            {
                if (index != 0) text.Append(',');
                text.Append(equips[index].m_equipID).Append('x').Append(equips[index].m_amount);
            }
            return text.ToString();
        }

        private static string DescribeRecommendations(EquipComponent equipment)
        {
            CRecommendEquipInfo[] recommendations = equipment.GetRecommendEquipInfos();
            StringBuilder text = new StringBuilder();
            for (int index = 0; index < recommendations.Length; index++)
            {
                if (index != 0) text.Append(',');
                CRecommendEquipInfo item = recommendations[index];
                if (item == null) text.Append('0');
                else text.Append(item.m_equipID).Append(item.m_hasBeenBought ? "(bought)" : "(pending)");
            }
            return text.ToString();
        }

        private static void ReportError(Exception error)
        {
            if (reportedError) return;
            reportedError = true;
            Debug.LogWarning("[AOV Equip] diagnostic error " + error.Message);
        }
    }
}
