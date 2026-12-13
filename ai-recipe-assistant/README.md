# 🍳 AI 食譜檢索與創作小助手 (AI Recipe Assistant) v2.0

> 本專案為大學課程「和 AI 一起寫程式」專題報告作品（從期中 v1.0 迭代升級至期末 v2.0 進階版）。

一個隨時可用、支援手機與電腦 RWD 的智慧 Web 料理小助手。使用者可透過**拍照辨識、分類勾選或自由文字**輸入現有食材，由 AI 即時檢索真實網路食譜或創作全新美味料理！

---

## 🌟 v2.0 期末升級亮點功能

### 1. 📸 多模態拍照辨識冰箱食材 (`/api/vision-ingredients`)
* 手機拍照或上傳食材照片後，前端先以 `<canvas>` 自動縮圖壓縮（長邊 ≤ 1024px）節省流量與 Token。
* 後端透過 Gemini 多模態視覺辨識食材，自動勾選系統內建分類清單並將特殊材料補充至文字欄。

### 2. 🌐 真・即時網路食譜檢索（升級模式 A）
* 後端整合輕量級即時搜尋模組（`src/lib/recipeSearch.ts`），從知名料理網站（愛料理 iCook）擷取 Schema.org `JSON-LD` 真實食譜標題、作者、材料與真實 URL，再交由 AI 結構化整理。
* 具備 3.5 秒超時防護與無縫降級備援機制。

### 3. 🍽️ 兩段式「3 道提案挑選」與 💬 AI 主廚即時微調
* **兩段式挑選**（`/api/recipe/proposals`）：先快速推薦 3 道風格各異的提案，選定後再生成完整步驟，大幅節省等待時間與輸出 Token。
* **AI 主廚即時微調**（`/api/recipe/refine`）：支援一鍵改為「電鍋 / 氣炸鍋版」、「調整為 4 人份」、「低脂減鹽調整」或自訂替換材料需求。

### 4. 📊 單人份營養估算 ＆ ⏱️ 互動式料理工具（零額外 Token）
* **營養估算**：同步推算單人份預估熱量、蛋白質、碳水化合物、脂肪與健康點評。
* **步驟互動倒數計時器**：自動偵測料理步驟中的時間（如 `15 分鐘`、`30 秒`），一鍵啟動倒數並於結束時發出提示音。
* **備料打勾清單**：點擊任何材料即可劃掉標記，方便備料或採買。
* **❤️ 我的收藏 ＆ 近期瀏覽**：利用 `localStorage` 保存喜愛食譜與歷史紀錄，離線也能查看。

---

## 🛠️ 技術棧 (Tech Stack)

* **前端框架**：Next.js 15 (App Router) + React 19
* **樣式與 RWD**：Tailwind CSS
* **圖示庫**：Lucide React
* **AI 核心**：Google Gemini API（多模態視覺 + 結構化 JSON + 多模型自動降級備援）
* **資安防護**：後端 Route Handler 隔離敏感金鑰，前端無任何 API Key 暴露風險

---

## 🚀 快速開始 (Getting Started)

```bash
# 1. 安裝相依套件
npm install

# 2. 複製環境變數範本並填入 GEMINI_API_KEY
cp .env.example .env.local

# 3. 啟動開發伺服器
npm run dev
```

開啟 [http://localhost:3000](http://localhost:3000) 即可使用。

---

## 📂 專案架構 (Project Structure)

```text
ai-recipe-assistant/
├── .env.example
├── .env.local                    # 實際金鑰存放檔（.gitignore 排除，絕不推送 GitHub）
├── .gitignore
├── package.json
├── README.md
└── src/
    ├── app/
    │   ├── api/
    │   │   ├── recipe/route.ts           # 完整食譜生成（整合真實網頁檢索 + 營養估算）
    │   │   ├── recipe/proposals/route.ts # 兩段式 3 道提案快速生成
    │   │   ├── recipe/refine/route.ts    # AI 主廚即時微調端點
    │   │   └── vision-ingredients/route.ts # 多模態冰箱拍照辨識
    │   └── page.tsx                      # 主頁面與狀態管理
    ├── components/
    │   ├── Header.tsx                    # 頂部導覽、收藏抽屜入口與資安標章
    │   ├── ModeSelector.tsx              # 模式 A / 模式 B 切換器
    │   ├── IngredientSelector.tsx        # 拍照辨識 + 分類勾選 + 自由輸入
    │   ├── ProposalPicker.tsx            # 3 道候選料理挑選卡片
    │   ├── RecipeCard.tsx                # 營養標示、打勾清單、計時器、微調區、收藏與列印
    │   ├── StepTimer.tsx                 # 步驟自動計時器元件
    │   ├── SavedRecipesDrawer.tsx        # 收藏夾與近期紀錄側邊抽屜
    │   └── LoadingState.tsx              # 動態載入提示
    ├── lib/
    │   ├── gemini.ts                     # 共用 Gemini API 呼叫與多模型容錯核心
    │   ├── recipeSearch.ts               # 真實食譜網頁 JSON-LD 檢索模組
    │   ├── image.ts                      # 前端 Canvas 圖片壓縮模組
    │   └── storage.ts                    # LocalStorage 收藏與歷史紀錄管理
    ├── data/ingredients.ts
    └── types/recipe.ts
```
