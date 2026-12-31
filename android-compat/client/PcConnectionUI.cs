using System;
using System.Collections.Generic;
using System.Reflection;
using System.Text;
using Assets.Scripts.Framework;
using Assets.Scripts.GameLogic;
using Assets.Scripts.GameSystem;
using Assets.Scripts.UI;
using UnityEngine;
using UnityEngine.EventSystems;

namespace Aov.PcClient
{
    public sealed class PcConnectionUI : MonoBehaviour
    {
        private const string EndpointKey = "AovPcEndpoint";
        private static PcConnectionUI instance;
        private static readonly BindingFlags PrivateInstance = BindingFlags.Instance | BindingFlags.NonPublic;
        private string endpoint;
        private string roomCode = "";
        private string message = "Nhập IPv4 LAN hoặc VPS và cổng máy chủ.";
        private bool showRooms;
        private bool valid = true;
        private int campSize = 5;
        private Font font;
        private TouchScreenKeyboard keyboard;
        private Vector2 roomScroll;
        private float nextLanguageRefresh;
        private bool startBotRoomWhenReady;
        private float botRoomDeadline;
        private Texture2D panelTexture;
        private EventSystem blockedEvents;
        private bool showRoomOptions;
        private bool enteringRoomCode;

        public static int NormalizeRenderFrameRate(int requested)
        {
            return requested >= 25 || requested <= 0 ? 60 : requested;
        }

        public static string GetServerAddress()
        {
            if (instance != null && !instance.valid) return string.Empty;
            string address = PlayerPrefs.GetString(EndpointKey, string.Empty);
            return string.IsNullOrEmpty(address) ? PlayerPrefs.GetString("VpsServerAddr", string.Empty) : address;
        }

        public static void EnsureCreated()
        {
            if (instance != null) return;
            GameObject gameObject = new GameObject("AovPcConnection");
            UnityEngine.Object.DontDestroyOnLoad(gameObject);
            instance = gameObject.AddComponent<PcConnectionUI>();
        }

        public static void SetRenderFrameRate(int requested)
        {
            Application.targetFrameRate = NormalizeRenderFrameRate(requested);
        }

        public static byte ReadAiLevel(Dictionary<string, object> data)
        {
            object value;
            if (!data.TryGetValue("ai_level", out value)) return 2;
            return (byte)Math.Max(1, Math.Min(255, Convert.ToInt32(value)));
        }

        public static void StartBotMatch(uint mapId, byte mapType, byte aiLevel)
        {
            Singleton<CUIManager>.GetInstance().CloseSendMsgAlert();
            if (mapId == 0) return;
            if (!VpsMultiplayerClient.IsConnected)
            {
                CustomAuthUI.LogoutToLoginScreen();
                return;
            }
            var map = CLevelCfgLogicManager.GetPvpMapCommonInfo(mapType, mapId);
            if (map == null)
            {
                mapType = 1;
                map = CLevelCfgLogicManager.GetPvpMapCommonInfo(mapType, mapId);
            }
            if (map == null) return;
            EnsureCreated();
            if (instance.startBotRoomWhenReady) return;
            var client = VpsMultiplayerClient.Instance;
            if (client.CurrentRoomId != 0) client.LeaveCustomRoom();
            int size = Math.Max(1, Math.Min(5, map.bMaxAcntNum / 2));
            int difficulty = aiLevel == 0 ? 2 : aiLevel;
            string json = "{\"map_id\":" + mapId + ",\"map_type\":" + mapType +
                ",\"max_per_camp\":" + size + ",\"ai_level\":" + difficulty +
                ",\"room_kind\":\"custom\"}";
            instance.startBotRoomWhenReady = true;
            instance.botRoomDeadline = Time.realtimeSinceStartup + 15f;
            instance.SendPacket(16, Encoding.UTF8.GetBytes(json));
        }

        private void Awake()
        {
            Application.targetFrameRate = 60;
            instance = this;
            endpoint = GetServerAddress();
            valid = !string.IsNullOrEmpty(endpoint);
            panelTexture = new Texture2D(1, 1, TextureFormat.ARGB32, false);
            panelTexture.SetPixel(0, 0, new Color(0.035f, 0.05f, 0.075f, 1f));
            panelTexture.Apply();
            VietnameseLocalization.Apply();
        }

        private void Update()
        {
            if (startBotRoomWhenReady)
            {
                if (!VpsMultiplayerClient.IsConnected || Time.realtimeSinceStartup > botRoomDeadline)
                {
                    startBotRoomWhenReady = false;
                    SetRoomsVisible(true);
                }
                else if (VpsMultiplayerClient.Instance.CurrentRoomId != 0)
                {
                    startBotRoomWhenReady = false;
                    VpsMultiplayerClient.Instance.StartCustomRoomMatch();
                }
            }
            if (keyboard != null)
            {
                if (enteringRoomCode) roomCode = keyboard.text;
                else if (keyboard.text != endpoint) SaveEndpoint(keyboard.text);
                if (keyboard.done || keyboard.wasCanceled) keyboard = null;
            }
            if (showRooms && (AuthVisible() || IsBattleActive())) SetRoomsVisible(false);
            if (Time.realtimeSinceStartup >= nextLanguageRefresh)
            {
                nextLanguageRefresh = Time.realtimeSinceStartup + 3f;
                VietnameseLocalization.Apply();
                if (font != null)
                {
                    UnityEngine.Object[] texts = UnityEngine.Object.FindObjectsOfType(typeof(UnityEngine.UI.Text));
                    foreach (UnityEngine.Object item in texts)
                    {
                        UnityEngine.UI.Text text = item as UnityEngine.UI.Text;
                        if (text != null && text.font != font) text.font = font;
                    }
                }
            }
        }

        private void SaveEndpoint(string value)
        {
            endpoint = value.Trim();
            string[] pair = endpoint.Split(':');
            int port;
            valid = pair.Length == 2 && int.TryParse(pair[1], out port) && port > 0 && port <= 65535;
            if (valid)
            {
                string[] octets = pair[0].Split('.');
                valid = octets.Length == 4;
                foreach (string octet in octets)
                {
                    int number;
                    if (!int.TryParse(octet, out number) || number < 0 || number > 255) valid = false;
                }
            }
            if (!valid)
            {
                message = "Nhập đúng địa chỉ IPv4:cổng, cổng từ 1 đến 65535.";
                return;
            }
            if (endpoint != GetServerAddress())
            {
                PlayerPrefs.DeleteKey("AovAuthLastToken");
                PlayerPrefs.SetString(EndpointKey, endpoint);
                PlayerPrefs.Save();
            }
            message = "Đã lưu máy chủ. Đăng nhập để kết nối PC.";
        }

        private bool AuthVisible()
        {
            if (CustomAuthUI.Instance == null) return false;
            FieldInfo field = typeof(CustomAuthUI).GetField("_visible", PrivateInstance);
            return field != null && (bool)field.GetValue(CustomAuthUI.Instance);
        }

        private static bool IsBattleActive()
        {
            return VpsMultiplayerClient.IsInVpsMatch ||
                (Singleton<BattleLogic>.HasInstance() && Singleton<BattleLogic>.instance.isRuning);
        }

        private static T ReadClientField<T>(string name, T fallback)
        {
            if (VpsMultiplayerClient.Instance == null) return fallback;
            FieldInfo field = typeof(VpsMultiplayerClient).GetField(name, PrivateInstance);
            return field == null ? fallback : (T)field.GetValue(VpsMultiplayerClient.Instance);
        }

        private void SendPacket(byte type, byte[] payload)
        {
            if (VpsMultiplayerClient.Instance == null) return;
            MethodInfo method = typeof(VpsMultiplayerClient).GetMethod("SendPacket", PrivateInstance);
            if (method != null) method.Invoke(VpsMultiplayerClient.Instance, new object[] { type, payload });
        }

        private void RefreshRooms()
        {
            SendPacket(17, null);
        }

        private void SetRoomsVisible(bool visible)
        {
            showRooms = visible;
            if (visible && blockedEvents == null && EventSystem.current != null && EventSystem.current.enabled)
            {
                blockedEvents = EventSystem.current;
                blockedEvents.enabled = false;
            }
            if (!visible && blockedEvents != null)
            {
                blockedEvents.enabled = true;
                blockedEvents = null;
            }
        }

        private void OnDisable()
        {
            SetRoomsVisible(false);
        }

        private void OnGUI()
        {
            if (IsBattleActive())
            {
                SetRoomsVisible(false);
                return;
            }
            Matrix4x4 original = GUI.matrix;
            float scale = Mathf.Max(0.5f, Screen.height / 720f);
            GUI.matrix = Matrix4x4.TRS(Vector3.zero, Quaternion.identity, new Vector3(scale, scale, 1f));
            float width = Screen.width / scale;
            if (font == null && GUI.skin.font != null && GUI.skin.font.dynamic) font = GUI.skin.font;
            GUI.skin.label.fontSize = 18;
            GUI.skin.button.fontSize = 18;
            GUI.skin.textField.fontSize = 18;
            GUI.skin.box.fontSize = 18;
            GUI.skin.toggle.fontSize = 17;
            GUI.depth = -100;

            if (AuthVisible())
            {
                float left = (width - 600f) / 2f;
                GUI.DrawTexture(new Rect(left, 12, 600, 112), panelTexture);
                GUI.Box(new Rect(left, 12, 600, 112), "KẾT NỐI MÁY CHỦ");
                GUI.Label(new Rect(left + 16, 48, 100, 34), "IP và cổng");
                Rect input = new Rect(left + 120, 46, 340, 36);
                string value = GUI.TextField(input, endpoint, 64);
                if (value != endpoint) SaveEndpoint(value);
                if (Application.platform == RuntimePlatform.Android && Event.current.type == EventType.MouseDown && input.Contains(Event.current.mousePosition))
                {
                    enteringRoomCode = false;
                    keyboard = TouchScreenKeyboard.Open(endpoint, TouchScreenKeyboardType.ASCIICapable, false, false, false, false, "IP PC:6631");
                }
                if (GUI.Button(new Rect(left + 472, 46, 110, 36), "Lưu")) SaveEndpoint(endpoint);
                GUI.color = valid ? new Color(0.65f, 0.9f, 0.75f) : new Color(1f, 0.5f, 0.4f);
                GUI.Label(new Rect(left + 16, 84, 566, 28), message);
                GUI.color = Color.white;
            }
            else if (VpsMultiplayerClient.Instance != null)
            {
                bool connected = ReadClientField<bool>("_connected", false);
                if (GUI.Button(new Rect(width - 206, 72, 190, 38), connected ? "Chơi cùng bạn" : "Kết nối lại"))
                {
                    SetRoomsVisible(!showRooms);
                    if (showRooms && connected) RefreshRooms();
                }
                if (showRooms) DrawRooms(width, connected);
            }
            GUI.matrix = original;
        }

        private void DrawRooms(float width, bool connected)
        {
            float left = (width - 600f) / 2f;
            GUI.color = new Color(1f, 1f, 1f, 0.65f);
            GUI.DrawTexture(new Rect(0, 0, width, 720), panelTexture);
            GUI.color = Color.white;
            GUI.DrawTexture(new Rect(left, 112, 600, 490), panelTexture);
            GUI.Box(new Rect(left, 112, 600, 490), "");
            GUI.Label(new Rect(left + 20, 128, 390, 32), "PHÒNG CHƠI");
            if (GUI.Button(new Rect(left + 492, 126, 88, 34), "Đóng")) SetRoomsVisible(false);
            if (!connected)
            {
                GUI.Label(new Rect(left + 20, 190, 560, 70), "Kết nối bị gián đoạn. Đăng nhập lại để tiếp tục.");
                if (GUI.Button(new Rect(left + 20, 280, 560, 44), "Đăng nhập lại"))
                {
                    SetRoomsVisible(false);
                    CustomAuthUI.LogoutToLoginScreen();
                }
                return;
            }
            VpsMultiplayerClient client = VpsMultiplayerClient.Instance;
            int roomId = client.CurrentRoomId;
            if (roomId == 0)
            {
                if (GUI.Button(new Rect(left + 20, 184, 78, 40), "1v1")) campSize = 1;
                if (GUI.Button(new Rect(left + 106, 184, 78, 40), "3v3")) campSize = 3;
                if (GUI.Button(new Rect(left + 192, 184, 78, 40), "5v5")) campSize = 5;
                if (GUI.Button(new Rect(left + 286, 184, 294, 40), "Tạo phòng " + campSize + "v" + campSize))
                { client.CreateCustomRoom(20011u, 1, campSize); SetRoomsVisible(false); }
                GUI.Label(new Rect(left + 20, 240, 90, 34), "Mã phòng");
                Rect codeInput = new Rect(left + 118, 238, 268, 40);
                bool tappedCode = Event.current.type == EventType.MouseDown && codeInput.Contains(Event.current.mousePosition);
                roomCode = GUI.TextField(codeInput, roomCode, 10);
                if (tappedCode && Application.platform == RuntimePlatform.Android)
                {
                    enteringRoomCode = true;
                    keyboard = TouchScreenKeyboard.Open(roomCode, TouchScreenKeyboardType.NumberPad, false, false, false, false, "Mã phòng");
                }
                if (GUI.Button(new Rect(left + 402, 238, 178, 40), "Tham gia"))
                {
                    uint code;
                    if (uint.TryParse(roomCode, out code)) { client.JoinRoomByCode(code); SetRoomsVisible(false); }
                }
            }
            else
            {
                GUI.Label(new Rect(left + 20, 184, 560, 34), "Mã phòng " + roomId);
                if (GUI.Button(new Rect(left + 20, 230, 356, 44), "Bắt đầu trận")) { client.StartCustomRoomMatch(); SetRoomsVisible(false); }
                if (GUI.Button(new Rect(left + 392, 230, 188, 44), "Rời phòng")) client.LeaveCustomRoom();
                showRoomOptions = GUI.Toggle(new Rect(left + 20, 294, 560, 34), showRoomOptions, " Tùy chọn phòng");
                if (showRoomOptions)
                {
                    if (GUI.Button(new Rect(left + 20, 340, 272, 40), "Thêm máy đội mình")) client.AddRoomBot(1);
                    if (GUI.Button(new Rect(left + 308, 340, 272, 40), "Thêm máy đội bạn")) client.AddRoomBot(2);
                }
                return;
            }
            List<Dictionary<string, object>> rooms = ReadClientField<List<Dictionary<string, object>>>("_openRooms", null);
            GUI.Label(new Rect(left + 20, 308, 390, 32), "Phòng đang mở");
            if (GUI.Button(new Rect(left + 458, 304, 122, 34), "Làm mới")) RefreshRooms();
            int count = rooms == null ? 0 : rooms.Count;
            roomScroll = GUI.BeginScrollView(new Rect(left + 20, 354, 560, 216), roomScroll, new Rect(0, 0, 532, Mathf.Max(216, count * 48)));
            if (count == 0) GUI.Label(new Rect(8, 12, 510, 60), "Chưa có phòng đang mở.");
            for (int index = 0; index < count; index++)
            {
                Dictionary<string, object> room = rooms[index];
                object id;
                object players;
                room.TryGetValue("room_id", out id);
                room.TryGetValue("players", out players);
                if (GUI.Button(new Rect(0, index * 48, 530, 40), "Phòng " + id + " · " + players + " người"))
                { client.JoinRoomByCode(Convert.ToUInt32(id)); SetRoomsVisible(false); }
            }
            GUI.EndScrollView();
        }
    }
}
