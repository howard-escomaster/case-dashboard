// 建議方式：用 Google Apps Script 讀取 Google Sheet，部署成 Web App 後把網址貼到這裡。
// Sheet 更新後，網頁重新整理就會讀取最新資料，不需要另外轉檔。
const GOOGLE_SHEET_API_URL = "https://script.google.com/macros/s/AKfycby9CUmHW_oXtIbhn7Y3s_YYvSLu2eIbXLLR4GJnLxwwDNXuhHkkDs95VJ-u_rFsSVGocQ/exec";

// 備用方式：如果你之後想用 Google Sheet 發佈 CSV，也可以貼在這裡。
const GOOGLE_SHEET_CSV_URL = "";

const allowedConstructionProgress = [
  "未施工",
  "已完工",
  "泥做地暖已完工",
  "木地板地暖已完工"
];

const allowedClosedValues = ["是", "否"];

const fallbackOrders = [
  {
    caseId: "FH-2026-001",
    customerName: "林冠廷",
    caseName: "信義區住宅地暖",
    amount: 286000,
    address: "台北市信義區松仁路88號",
    constructionProgress: "已完工",
    invoiceProgress: "已開立",
    updatedAt: "2026-05-14",
    isClosed: "是"
  },
  {
    caseId: "FH-2026-002",
    customerName: "陳雅雯",
    caseName: "青埔新屋地暖",
    amount: 198500,
    address: "桃園市中壢區高鐵南路二段120號",
    constructionProgress: "木地板地暖已完工",
    invoiceProgress: "待開立",
    updatedAt: "2026-05-13",
    isClosed: "否"
  },
  {
    caseId: "FH-2026-003",
    customerName: "王柏翰",
    caseName: "北屯透天地暖",
    amount: 342000,
    address: "台中市北屯區崇德十路56號",
    constructionProgress: "泥做地暖已完工",
    invoiceProgress: "部分開立",
    updatedAt: "2026-05-12",
    isClosed: "否"
  },
  {
    caseId: "FH-2026-004",
    customerName: "張育誠",
    caseName: "竹北客廳地暖",
    amount: 156000,
    address: "新竹縣竹北市嘉豐五路一段32號",
    constructionProgress: "未施工",
    invoiceProgress: "未開立",
    updatedAt: "2026-05-10",
    isClosed: "否"
  },
  {
    caseId: "FH-2026-005",
    customerName: "李怡君",
    caseName: "天母主臥地暖",
    amount: 112800,
    address: "台北市士林區中山北路七段190號",
    constructionProgress: "已完工",
    invoiceProgress: "已開立",
    updatedAt: "2026-05-09",
    isClosed: "是"
  },
  {
    caseId: "FH-2026-006",
    customerName: "黃品睿",
    caseName: "安平海景宅地暖",
    amount: 265000,
    address: "台南市安平區永華路二段45號",
    constructionProgress: "木地板地暖已完工",
    invoiceProgress: "待開立",
    updatedAt: "2026-05-08",
    isClosed: "否"
  },
  {
    caseId: "FH-2026-007",
    customerName: "周家瑜",
    caseName: "美術館社區地暖",
    amount: 378000,
    address: "高雄市鼓山區美術東二路168號",
    constructionProgress: "泥做地暖已完工",
    invoiceProgress: "部分開立",
    updatedAt: "2026-05-07",
    isClosed: "否"
  },
  {
    caseId: "FH-2026-008",
    customerName: "吳承翰",
    caseName: "大直新成屋地暖",
    amount: 226400,
    address: "台北市中山區樂群二路99號",
    constructionProgress: "已完工",
    invoiceProgress: "已開立",
    updatedAt: "2026-05-05",
    isClosed: "是"
  },
  {
    caseId: "FH-2026-009",
    customerName: "許孟庭",
    caseName: "七期豪宅地暖",
    amount: 462000,
    address: "台中市西屯區市政北七路188號",
    constructionProgress: "未施工",
    invoiceProgress: "未開立",
    updatedAt: "2026-05-03",
    isClosed: "否"
  },
  {
    caseId: "FH-2026-010",
    customerName: "曾子豪",
    caseName: "林口親子宅地暖",
    amount: 174600,
    address: "新北市林口區文化三路一段216號",
    constructionProgress: "木地板地暖已完工",
    invoiceProgress: "待開立",
    updatedAt: "2026-05-01",
    isClosed: "否"
  },
  {
    caseId: "FH-2026-011",
    customerName: "鄭以柔",
    caseName: "左營電梯宅地暖",
    amount: 139000,
    address: "高雄市左營區博愛二路366號",
    constructionProgress: "已完工",
    invoiceProgress: "已開立",
    updatedAt: "2026-04-29",
    isClosed: "是"
  },
  {
    caseId: "FH-2026-012",
    customerName: "蔡宗祐",
    caseName: "南港辦公室地暖",
    amount: 318800,
    address: "台北市南港區經貿二路66號",
    constructionProgress: "泥做地暖已完工",
    invoiceProgress: "待開立",
    updatedAt: "2026-04-27",
    isClosed: "否"
  },
  {
    caseId: "FH-2026-013",
    customerName: "郭欣怡",
    caseName: "羅東民宿地暖",
    amount: 398000,
    address: "宜蘭縣羅東鎮公正路155號",
    constructionProgress: "未施工",
    invoiceProgress: "未開立",
    updatedAt: "2026-04-25",
    isClosed: "否"
  },
  {
    caseId: "FH-2026-014",
    customerName: "劉建宏",
    caseName: "板橋中古屋地暖",
    amount: 207300,
    address: "新北市板橋區文化路二段182巷1號",
    constructionProgress: "已完工",
    invoiceProgress: "已開立",
    updatedAt: "2026-04-23",
    isClosed: "是"
  },
  {
    caseId: "FH-2026-015",
    customerName: "潘佳蓉",
    caseName: "新店山景宅地暖",
    amount: 251700,
    address: "新北市新店區北新路三段205號",
    constructionProgress: "木地板地暖已完工",
    invoiceProgress: "部分開立",
    updatedAt: "2026-04-22",
    isClosed: "否"
  },
  {
    caseId: "FH-2026-016",
    customerName: "謝明勳",
    caseName: "東區店面地暖",
    amount: 184000,
    address: "台北市大安區忠孝東路四段181號",
    constructionProgress: "未施工",
    invoiceProgress: "未開立",
    updatedAt: "2026-04-20",
    isClosed: "否"
  },
  {
    caseId: "FH-2026-017",
    customerName: "楊佩珊",
    caseName: "內湖湖景宅地暖",
    amount: 299900,
    address: "台北市內湖區民權東路六段180巷42弄",
    constructionProgress: "泥做地暖已完工",
    invoiceProgress: "待開立",
    updatedAt: "2026-04-18",
    isClosed: "否"
  },
  {
    caseId: "FH-2026-018",
    customerName: "何俊廷",
    caseName: "淡水退休宅地暖",
    amount: 163500,
    address: "新北市淡水區濱海路一段306巷60弄",
    constructionProgress: "已完工",
    invoiceProgress: "已開立",
    updatedAt: "2026-04-16",
    isClosed: "是"
  },
  {
    caseId: "FH-2026-019",
    customerName: "莊郁婷",
    caseName: "員林透天地暖",
    amount: 274200,
    address: "彰化縣員林市莒光路736巷12號",
    constructionProgress: "木地板地暖已完工",
    invoiceProgress: "待開立",
    updatedAt: "2026-04-14",
    isClosed: "否"
  },
  {
    caseId: "FH-2026-020",
    customerName: "簡士傑",
    caseName: "頭份獨棟地暖",
    amount: 333300,
    address: "苗栗縣頭份市中央路525號",
    constructionProgress: "已完工",
    invoiceProgress: "已開立",
    updatedAt: "2026-04-12",
    isClosed: "是"
  }
];

let orders = [];
let currentClosedFilter = "全部";

const orderGrid = document.querySelector("#orderGrid");
const searchInput = document.querySelector("#searchInput");
const closedFilter = document.querySelector("#closedFilter");
const totalCount = document.querySelector("#totalCount");
const openCount = document.querySelector("#openCount");
const closedCount = document.querySelector("#closedCount");
const resultText = document.querySelector("#resultText");
const dataStatus = document.querySelector("#dataStatus");
const emptyMessage = document.querySelector("#emptyMessage");

const amountFormatter = new Intl.NumberFormat("zh-TW");

function parseCsv(csvText) {
  const rows = [];
  let currentRow = [];
  let currentCell = "";
  let inQuotes = false;

  for (let index = 0; index < csvText.length; index += 1) {
    const char = csvText[index];
    const nextChar = csvText[index + 1];

    if (char === "\"" && nextChar === "\"") {
      currentCell += "\"";
      index += 1;
    } else if (char === "\"") {
      inQuotes = !inQuotes;
    } else if (char === "," && !inQuotes) {
      currentRow.push(currentCell);
      currentCell = "";
    } else if ((char === "\n" || char === "\r") && !inQuotes) {
      if (char === "\r" && nextChar === "\n") {
        index += 1;
      }
      currentRow.push(currentCell);
      rows.push(currentRow);
      currentRow = [];
      currentCell = "";
    } else {
      currentCell += char;
    }
  }

  currentRow.push(currentCell);
  rows.push(currentRow);

  return rows.filter((row) => row.some((cell) => cell.trim() !== ""));
}

function normalizeHeader(header) {
  return header.trim().replace(/\s+/g, "");
}

function csvRowsToOrders(rows) {
  const [headerRow, ...dataRows] = rows;
  const headers = headerRow.map(normalizeHeader);

  const headerMap = {
    caseId: headers.indexOf("案件編號"),
    customerName: headers.indexOf("客戶名稱"),
    caseName: headers.indexOf("案件名稱"),
    amount: headers.indexOf("金額"),
    address: headers.indexOf("案件地址"),
    constructionProgress: headers.indexOf("施工進度"),
    invoiceProgress: headers.indexOf("發票進度"),
    updatedAt: headers.indexOf("更新日期"),
    isClosed: headers.indexOf("是否結案")
  };

  const missingHeaders = Object.entries(headerMap)
    .filter(([, index]) => index === -1)
    .map(([key]) => key);

  if (missingHeaders.length > 0) {
    throw new Error("Google Sheet 欄位名稱不完整");
  }

  return dataRows.map((row) => ({
    caseId: row[headerMap.caseId]?.trim() || "",
    customerName: row[headerMap.customerName]?.trim() || "",
    caseName: row[headerMap.caseName]?.trim() || "",
    amount: Number(String(row[headerMap.amount] || "0").replace(/[$,，\s]/g, "")),
    address: row[headerMap.address]?.trim() || "",
    constructionProgress: row[headerMap.constructionProgress]?.trim() || "",
    invoiceProgress: row[headerMap.invoiceProgress]?.trim() || "",
    updatedAt: formatDate(row[headerMap.updatedAt]?.trim() || ""),
    isClosed: row[headerMap.isClosed]?.trim() || ""
  })).filter((order) => order.caseId);
}

function formatDate(value) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return value;
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function assertValidData(order) {
  if (!allowedConstructionProgress.includes(order.constructionProgress)) {
    throw new Error(`${order.caseId} 的施工進度不符合限制`);
  }

  if (!allowedClosedValues.includes(order.isClosed)) {
    throw new Error(`${order.caseId} 的是否結案不符合限制`);
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(order.updatedAt)) {
    throw new Error(`${order.caseId} 的更新日期格式需為 YYYY-MM-DD`);
  }
}

async function loadOrders() {
  if (GOOGLE_SHEET_API_URL) {
    const response = await fetch(GOOGLE_SHEET_API_URL);

    if (!response.ok) {
      throw new Error("Google Sheet API 讀取失敗");
    }

    const responseText = await response.text();
    const parsedResponse = JSON.parse(responseText);
    const loadedOrders = Array.isArray(parsedResponse) ? parsedResponse : parsedResponse.data;

    if (!Array.isArray(loadedOrders)) {
      throw new Error(parsedResponse.error || "Google Sheet API 回傳格式不正確");
    }

    const normalizedOrders = loadedOrders.map(normalizeOrder).filter((order) => order.caseId);
    dataStatus.textContent = `已同步 Google Sheet，共 ${normalizedOrders.length} 筆，依更新日期由新到舊排序`;
    return normalizedOrders;
  }

  if (GOOGLE_SHEET_CSV_URL) {
    const response = await fetch(GOOGLE_SHEET_CSV_URL);

    if (!response.ok) {
      throw new Error("Google Sheet CSV 讀取失敗");
    }

    const csvText = await response.text();
    const loadedOrders = csvRowsToOrders(parseCsv(csvText));
    dataStatus.textContent = `已同步 Google Sheet，共 ${loadedOrders.length} 筆，依更新日期由新到舊排序`;
    return loadedOrders;
  }

  dataStatus.textContent = "使用測試資料，請設定 Google Sheet API 網址";
  return fallbackOrders;
}

function normalizeOrder(order) {
  const isClosed = String(order.isClosed || order["是否結案"] || "").trim();

  return {
    caseId: String(order.caseId || order["案件編號"] || "").trim(),
    customerName: String(order.customerName || order["客戶名稱"] || "").trim(),
    caseName: String(order.caseName || order["案件名稱"] || "").trim(),
    amount: Number(String(order.amount || order["金額"] || "0").replace(/[$,，\s]/g, "")),
    address: String(order.address || order["案件地址"] || "").trim(),
    constructionProgress: String(order.constructionProgress || order["施工進度"] || "").trim(),
    invoiceProgress: String(order.invoiceProgress || order["發票進度"] || "").trim(),
    updatedAt: formatDate(String(order.updatedAt || order["更新日期"] || "").trim()),
    isClosed: allowedClosedValues.includes(isClosed) ? isClosed : "否"
  };
}

function formatAmount(amount) {
  return amountFormatter.format(amount);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll("\"", "&quot;")
    .replaceAll("'", "&#039;");
}

function normalizeText(text) {
  return String(text).trim().toLowerCase();
}

function matchesSearch(order, keyword) {
  if (!keyword) {
    return true;
  }

  return [
    order.caseId,
    order.customerName,
    order.caseName,
    order.address
  ].some((value) => normalizeText(value).includes(keyword));
}

function matchesClosedFilter(order) {
  return currentClosedFilter === "全部" || order.isClosed === currentClosedFilter;
}

function getVisibleOrders() {
  const keyword = normalizeText(searchInput.value);

  return [...orders]
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
    .filter((order) => matchesSearch(order, keyword))
    .filter(matchesClosedFilter);
}

function updateSummary() {
  totalCount.textContent = orders.length;
  openCount.textContent = orders.filter((order) => order.isClosed === "否").length;
  closedCount.textContent = orders.filter((order) => order.isClosed === "是").length;
}

function renderOrders() {
  const visibleOrders = getVisibleOrders();

  orderGrid.innerHTML = visibleOrders.map((order) => `
    <article class="order-card">
      <div class="card-top">
        <div>
          <div class="case-id">${escapeHtml(order.caseId)}</div>
          <h2 class="case-title">${escapeHtml(order.caseName)}</h2>
        </div>
        <span class="closed-badge ${order.isClosed === "是" ? "yes" : "no"}">
          ${order.isClosed === "是" ? "已結案" : "未結案"}
        </span>
      </div>

      <dl class="field-list">
        <div class="field">
          <dt>客戶名稱</dt>
          <dd>${escapeHtml(order.customerName)}</dd>
        </div>
        <div class="field">
          <dt>金額</dt>
          <dd class="amount">$${formatAmount(order.amount)}</dd>
        </div>
        <div class="field">
          <dt>案件地址</dt>
          <dd>${escapeHtml(order.address)}</dd>
        </div>
        <div class="field">
          <dt>施工進度</dt>
          <dd><span class="progress-pill">${escapeHtml(order.constructionProgress)}</span></dd>
        </div>
        <div class="field">
          <dt>發票進度</dt>
          <dd>${escapeHtml(order.invoiceProgress)}</dd>
        </div>
        <div class="field">
          <dt>更新日期</dt>
          <dd>${escapeHtml(order.updatedAt)}</dd>
        </div>
        <div class="field">
          <dt>是否結案</dt>
          <dd>${escapeHtml(order.isClosed)}</dd>
        </div>
      </dl>
    </article>
  `).join("");

  resultText.textContent = `顯示 ${visibleOrders.length} 筆案件`;
  emptyMessage.classList.toggle("show", visibleOrders.length === 0);
}

function refreshView() {
  updateSummary();
  renderOrders();
}

closedFilter.addEventListener("click", (event) => {
  const button = event.target.closest("button");

  if (!button) {
    return;
  }

  currentClosedFilter = button.dataset.value;
  closedFilter.querySelectorAll("button").forEach((item) => {
    item.classList.toggle("active", item === button);
  });
  renderOrders();
});

searchInput.addEventListener("input", renderOrders);

loadOrders()
  .then((loadedOrders) => {
    loadedOrders.forEach(assertValidData);
    orders = loadedOrders;
    refreshView();
  })
  .catch((error) => {
    console.error(error);
    orders = fallbackOrders;
    dataStatus.textContent = `Google Sheet 載入失敗，已改用測試資料：${error.message}`;
    refreshView();
  });
