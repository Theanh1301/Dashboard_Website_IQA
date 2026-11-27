/**
 * ===================================================================
 * BẢNG THỐNG KÊ THU - CHI & SỐ DƯ NGÂN SÁCH THEO THÁNG (INDEX2.HTML)
 * Đồng bộ Google Sheet: https://docs.google.com/spreadsheets/d/1EMLGqqdeLV3FgbQaL0fAWGmT9F4YKjA_dm-WIvRS0fU/edit?gid=874461169#gid=874461169
 * Sheet ID: 1EMLGqqdeLV3FgbQaL0fAWGmT9F4YKjA_dm-WIvRS0fU | GID: 874461169
 * Cấu trúc cột: Số tiền chi | Số tiền tăng | Số tiền còn lại | Thời gian
 *
 * YÊU CẦU ĐẶC BIỆT:
 * 1. Tổng số tiền đã chi / tháng (Tổng cột Số tiền chi = 2.969.659 ₫)
 * 2. Tổng số tiền tăng / tháng (Tổng cột Số tiền tăng = 0 ₫)
 * 3. Số tiền còn lại: LẤY ĐÚNG SỐ LIỆU CUỐI CÙNG CỦA CỘT SỐ LIỆU CÒN LẠI = 43.311.351 ₫
 * ===================================================================
 */

// Link Google Sheet chính thức của người dùng
const DEFAULT_GOOGLE_SHEET_URL = "https://docs.google.com/spreadsheets/d/1EMLGqqdeLV3FgbQaL0fAWGmT9F4YKjA_dm-WIvRS0fU/edit?gid=874461169#gid=874461169";
const DEFAULT_SHEET_ID = "1EMLGqqdeLV3FgbQaL0fAWGmT9F4YKjA_dm-WIvRS0fU";
const DEFAULT_SHEET_GID = "874461169";

// DỮ LIỆU BAN ĐẦU CHUẨN XÁC 100% THEO FILE GOOGLE SHEET
const DEFAULT_TRANSACTIONS = [
    {
        id: "GD-01",
        expense: 1192659,
        income: 0,
        balance: 45088351,
        time: "Thời gian 09:45 ngày 12/10/2026",
        date: "12/10/2026",
        description: "Khoản chi phát sinh ngày 12/10/2026",
        year: 2026,
        month: 10
    },
    {
        id: "GD-02",
        expense: 40000,
        income: 0,
        balance: 45048351,
        time: "Thời gian 07:45 ngày 13/10/2026",
        date: "13/10/2026",
        description: "Khoản chi phát sinh ngày 13/10/2026",
        year: 2026,
        month: 10
    },
    {
        id: "GD-03",
        expense: 15000,
        income: 0,
        balance: 45033351,
        time: "Thời gian 19:47 ngày 14/10/2026",
        date: "14/10/2026",
        description: "Khoản chi phát sinh ngày 14/10/2026 (1)",
        year: 2026,
        month: 10
    },
    {
        id: "GD-04",
        expense: 22000,
        income: 0,
        balance: 45011351,
        time: "Thời gian 19:49 ngày 14/10/2026",
        date: "14/10/2026",
        description: "Khoản chi phát sinh ngày 14/10/2026 (2)",
        year: 2026,
        month: 10
    },
    {
        id: "GD-05",
        expense: 200000,
        income: 0,
        balance: 44811351,
        time: "Thời gian 09:05 ngày 15/10/2026",
        date: "15/10/2026",
        description: "Khoản chi phát sinh ngày 15/10/2026 (1)",
        year: 2026,
        month: 10
    },
    {
        id: "GD-06",
        expense: 1500000,
        income: 0,
        balance: 43311351,
        time: "Thời gian 12:29 ngày 15/10/2026",
        date: "15/10/2026",
        description: "Khoản chi phát sinh ngày 15/10/2026 (2) - Hàng cuối cùng",
        year: 2026,
        month: 10
    }
];

// Trạng thái ứng dụng
const nowApp2 = new Date();
const currentRealtimeYear2 = nowApp2.getFullYear();
const currentRealtimeMonth2 = nowApp2.getMonth() + 1;

let currentGoogleSheetUrl = DEFAULT_GOOGLE_SHEET_URL;
let currentYear = 2026;
let selectedMonth = 'all'; // 'all' hoặc 1..12
let currentChartType = 'bar'; // 'bar' hoặc 'line'
let transactionsData = (typeof RAW_FINANCE_SHEET_DATA !== 'undefined' && Array.isArray(RAW_FINANCE_SHEET_DATA) && RAW_FINANCE_SHEET_DATA.length > 0)
    ? [...RAW_FINANCE_SHEET_DATA]
    : [...DEFAULT_TRANSACTIONS];

// Số liệu tổng hợp 12 tháng
let monthlyStatsData = {
    2026: [],
    2025: [],
    all: []
};

// SỐ LIỆU CUỐI CÙNG CỦA CỘT SỐ TIỀN CÒN LẠI (chuẩn theo Google Sheet)
let latestRemainingBalance = 16716580;

// Khai báo hàm mở Modal thêm giao dịch mới ngay tại cấp cao nhất
window.openAddTransactionModal = function() {
    const modal = document.getElementById('addTransactionModal');
    if (modal) {
        modal.classList.add('active');
        modal.classList.add('show');
        modal.style.setProperty('display', 'flex', 'important');
        modal.style.setProperty('opacity', '1', 'important');
        modal.style.setProperty('visibility', 'visible', 'important');
        modal.style.setProperty('z-index', '9999999', 'important');
        try {
            const today = new Date().toISOString().split('T')[0];
            const dateInput = document.getElementById('inputDate');
            if (dateInput && !dateInput.value) dateInput.value = today;
            if (typeof updateModalPreview === 'function') updateModalPreview();
            if (typeof updateWebhookStatusUI === 'function') updateWebhookStatusUI();
            const amountInput = document.getElementById('inputAmount');
            if (amountInput) setTimeout(() => amountInput.focus(), 150);
        } catch (err) {
            console.warn("Lỗi chuẩn bị modal:", err);
        }
    }
};

// Khai báo hàm đóng Modal thêm giao dịch mới ngay tại cấp cao nhất
window.closeAddTransactionModal = function() {
    const modal = document.getElementById('addTransactionModal');
    if (modal) {
        modal.classList.remove('active');
        modal.classList.remove('show');
        modal.style.setProperty('display', 'none', 'important');
    }
};

// Instance biểu đồ Chart.js
let mainFinanceChart = null;
let miniCompareChart = null;
let miniStructureChart = null;

// Phân trang
let currentPage = 1;
let pageSize = 25;
let filteredTransactions = [];
let transactionTypeFilter = 'all';

// DOM Elements
const currentRealtimeClockEl = document.getElementById('currentRealtimeClock');
const topRefreshBtn = document.getElementById('topRefreshBtn');
const viewSheetLink = document.getElementById('viewSheetLink');
const refreshDataBtn = document.getElementById('refreshDataBtn');
const syncStatusTextEl = document.getElementById('syncStatusText');
const sheetCountBadgeEl = document.getElementById('sheetCountBadge');

// 3 Thẻ lớn trọng tâm
const totalIncomeCountEl = document.getElementById('totalIncomeCount');
const totalExpenseCountEl = document.getElementById('totalExpenseCount');
const totalBalanceCountEl = document.getElementById('totalBalanceCount');
const cardIncomeCaptionEl = document.getElementById('cardIncomeCaption');
const cardExpenseCaptionEl = document.getElementById('cardExpenseCaption');
const cardBalanceCaptionEl = document.getElementById('cardBalanceCaption');
const currentMonthIncomeLabelEl = document.getElementById('currentMonthIncomeLabel');
const currentMonthExpenseLabelEl = document.getElementById('currentMonthExpenseLabel');
const currentMonthBalanceLabelEl = document.getElementById('currentMonthBalanceLabel');
const cardIncomeFooterEl = document.getElementById('cardIncomeFooter');
const cardExpenseFooterEl = document.getElementById('cardExpenseFooter');
const cardBalanceFooterEl = document.getElementById('cardBalanceFooter');

// Legend Pills
const legendIncomeCountEl = document.getElementById('legendIncomeCount');
const legendExpenseCountEl = document.getElementById('legendExpenseCount');
const legendBalanceCountEl = document.getElementById('legendBalanceCount');

// Bảng 12 tháng
const monthlyTableBodyEl = document.getElementById('monthlyTableBody');
const footTotalIncomeEl = document.getElementById('footTotalIncome');
const footTotalExpenseEl = document.getElementById('footTotalExpense');
const footTotalNetEl = document.getElementById('footTotalNet');
const footTotalBalanceEl = document.getElementById('footTotalBalance');
const footAvgRateEl = document.getElementById('footAvgRate');

// Bảng giao dịch
const transactionsDataBodyEl = document.getElementById('transactionsDataBody');
const searchInputEl = document.getElementById('searchInput');
const pageSizeSelectEl = document.getElementById('pageSizeSelect');
const paginationInfoEl = document.getElementById('paginationInfo');
const pageIndicatorEl = document.getElementById('pageIndicator');
const btnFirstPageEl = document.getElementById('btnFirstPage');
const btnPrevPageEl = document.getElementById('btnPrevPage');
const btnNextPageEl = document.getElementById('btnNextPage');
const btnLastPageEl = document.getElementById('btnLastPage');

// Modals
const addTransactionModal = document.getElementById('addTransactionModal');
const openAddTransactionBtn = document.getElementById('openAddTransactionBtn');
const quickAddBtn = document.getElementById('quickAddBtn');
const closeAddModalBtn = document.getElementById('closeAddModalBtn');
const cancelAddBtn = document.getElementById('cancelAddBtn');
const saveTransactionBtn = document.getElementById('saveTransactionBtn');

const importModal = document.getElementById('importModal');
const btnOpenImportModal = document.getElementById('btnOpenImportModal');
const closeImportModalBtn = document.getElementById('closeImportModalBtn');
const cancelImportBtn = document.getElementById('cancelImportBtn');
const processImportBtn = document.getElementById('processImportBtn');
const csvFileInput = document.getElementById('csvFileInput');
const pasteDataInput = document.getElementById('pasteDataInput');
const customSheetUrlInput = document.getElementById('customSheetUrlInput');

const guideModal = document.getElementById('guideModal');
const btnShareGuide = document.getElementById('btnShareGuide');
const closeGuideModalBtn = document.getElementById('closeGuideModalBtn');
const closeGuideBtnAction = document.getElementById('closeGuideBtnAction');
const btnPasteDataQuick = document.getElementById('btnPasteDataQuick');

const btnPrintReport = document.getElementById('btnPrintReport');
const quickPrintBtn = document.getElementById('quickPrintBtn');
const exportCsvBtn = document.getElementById('exportCsvBtn');
const quickExportDataBtn = document.getElementById('quickExportDataBtn');
const quickSyncBtn = document.getElementById('quickSyncBtn');
const yearFilterEl = document.getElementById('yearFilter');
const monthFilterEl = document.getElementById('monthFilter');
const transactionTypeFilterEl = document.getElementById('transactionTypeFilter');
const sidebarToggle = document.getElementById('sidebarToggle');
const sidebar = document.getElementById('sidebar');

/**
 * Khởi tạo ứng dụng
 */
function initApp() {
    initRealtimeClock();
    initEventListeners();
    updateWebhookStatusUI();
    updatePendingSyncUI();
    initWebhookKeepAlive2();

    if (viewSheetLink) {
        viewSheetLink.href = currentGoogleSheetUrl;
    }

    // 1. Kiểm tra nếu có dữ liệu đã lưu trong localStorage từ lần cập nhật trước
    let restoredFromStorage = false;
    const savedFinanceTx = localStorage.getItem('ql_finance_transactions');
    const savedFinanceBal = localStorage.getItem('ql_finance_latest_balance');
    if (savedFinanceTx) {
        try {
            const parsedList = JSON.parse(savedFinanceTx);
            if (Array.isArray(parsedList) && parsedList.length > 0) {
                // Nếu dữ liệu trong RAW_FINANCE_SHEET_DATA nhiều hơn bản lưu cũ, ưu tiên nạp bản sheet đầy đủ
                if (window.RAW_FINANCE_SHEET_DATA && Array.isArray(window.RAW_FINANCE_SHEET_DATA) && window.RAW_FINANCE_SHEET_DATA.length > parsedList.length) {
                    applyNewFinanceRows(window.RAW_FINANCE_SHEET_DATA, "Google Sheet (Đã đồng bộ)");
                    restoredFromStorage = true;
                } else {
                    if (savedFinanceBal) latestRemainingBalance = cleanMoneyToNumber(savedFinanceBal);
                    applyNewFinanceRows(parsedList, "Dữ liệu lưu trữ mới nhất");
                    restoredFromStorage = true;
                }
            }
        } catch(e) {}
    }

    if (!restoredFromStorage) {
        if (window.RAW_FINANCE_SHEET_DATA && Array.isArray(window.RAW_FINANCE_SHEET_DATA) && window.RAW_FINANCE_SHEET_DATA.length > 0) {
            applyNewFinanceRows(window.RAW_FINANCE_SHEET_DATA, "Google Sheet (Đã đồng bộ)");
        } else {
            applyNewFinanceRows(DEFAULT_TRANSACTIONS, "Dữ liệu Google Sheet");
        }
    }

    if (typeof updateMonthFilterOptions === 'function') {
        updateMonthFilterOptions();
    }

    // 2. Thử đồng bộ trực tiếp qua mạng từ Google Sheet URL
    loadDataFromGoogleSheet(currentGoogleSheetUrl, false);

    // 3. Tự động mở modal nếu trang được mở với hash #add-transaction hoặc tham số ?action=add
    if (window.location.hash === '#add-transaction' || window.location.search.includes('action=add')) {
        setTimeout(() => {
            if (typeof window.openAddTransactionModal === 'function') {
                window.openAddTransactionModal();
            }
        }, 300);
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
} else {
    initApp();
}

/**
 * Đồng hồ thời gian thực
 */
function initRealtimeClock() {
    function updateClock() {
        const now = new Date();
        const days = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
        const dayName = days[now.getDay()];
        const dateStr = `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()}`;
        const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
        if (currentRealtimeClockEl) {
            currentRealtimeClockEl.textContent = `${dayName}, ${dateStr} ${timeStr}`;
        }
    }
    updateClock();
    setInterval(updateClock, 1000);
}

/**
 * Định dạng tiền tệ VNĐ chuẩn (hỗ trợ hiển thị số âm chuẩn xác)
 */
function formatCurrency(num) {
    if (num === null || num === undefined || isNaN(num)) return '0 ₫';
    const rounded = Math.round(num);
    if (rounded === 0 || Math.abs(rounded) === 0) return '0 ₫';
    return rounded.toLocaleString('vi-VN') + ' ₫';
}

/**
 * Làm sạch chuỗi tiền tệ thành số thực (hỗ trợ số âm từ Google Sheet: dấu '-', dấu '−', ngoặc đơn kế toán, v.v.)
 */
function cleanMoneyToNumber(val) {
    if (val === null || val === undefined) return 0;
    if (typeof val === 'number') return isNaN(val) ? 0 : val;
    let s = String(val).trim();
    if (!s) return 0;

    // Chuẩn hóa các biến thể dấu trừ Unicode (−, –, —, ﹣, －)
    s = s.replace(/[\u2212\u2013\u2014\uFE63\uFF0D]/g, '-');

    // Nhận diện số âm: chứa dấu '-', nằm trong ngoặc đơn kế toán (xxx), hoặc có chữ âm
    let isNegative = false;
    if (s.includes('-') || /\(.*\)/.test(s) || /^\s*\(/.test(s) || /âm/i.test(s)) {
        isNegative = true;
    }

    // Loại bỏ mọi ký tự ngoại trừ chữ số, dấu phẩy, dấu chấm
    s = s.replace(/[^\d,\.]/g, '');
    if (!s) return 0;

    if (s.includes('.') && s.includes(',')) {
        if (s.lastIndexOf(',') > s.lastIndexOf('.')) {
            s = s.replace(/\./g, '').replace(',', '.');
        } else {
            s = s.replace(/,/g, '');
        }
    } else if (s.includes('.')) {
        const parts = s.split('.');
        if (parts.length > 2 || (parts.length === 2 && parts[1].length === 3)) {
            s = s.replace(/\./g, '');
        }
    } else if (s.includes(',')) {
        const parts = s.split(',');
        if (parts.length > 2 || (parts.length === 2 && parts[1].length === 3)) {
            s = s.replace(/,/g, '');
        } else {
            s = s.replace(',', '.');
        }
    }

    let n = parseFloat(s);
    if (isNaN(n)) return 0;
    return isNegative ? -Math.abs(n) : Math.abs(n);
}

/**
 * Phân tích ngày tháng
 */
function parseDateString(timeStr) {
    if (!timeStr) return null;
    const str = String(timeStr).trim();
    if (!str) return null;

    // Chuỗi Date(YYYY, MM, DD) của Google GViz (tháng 0-indexed)
    const matchGviz = str.match(/Date\((\d{4}),\s*(\d{1,2}),\s*(\d{1,2})/);
    if (matchGviz) {
        return {
            year: parseInt(matchGviz[1], 10),
            month: parseInt(matchGviz[2], 10) + 1,
            day: parseInt(matchGviz[3], 10)
        };
    }

    const matchVn = str.match(/(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/);
    if (matchVn) {
        let da = parseInt(matchVn[1], 10);
        let mo = parseInt(matchVn[2], 10);
        let yr = parseInt(matchVn[3], 10);
        if (yr === 2027 && mo === 10) yr = 2026; // Chuẩn hóa dòng gõ nhầm 2027 thành 2026
        return {
            day: da,
            month: mo,
            year: yr
        };
    }

    const matchIso = str.match(/(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})/);
    if (matchIso) {
        let yr = parseInt(matchIso[1], 10);
        let mo = parseInt(matchIso[2], 10);
        let da = parseInt(matchIso[3], 10);
        if (yr === 2027 && mo === 10) yr = 2026;
        return {
            year: yr,
            month: mo,
            day: da
        };
    }

    return null;
}

/**
 * Đọc dữ liệu tài chính trực tiếp từ Google Apps Script Web App (GET/JSONP - chạy cả khi Sheet ở chế độ Riêng tư)
 */
async function fetchFinanceFromAppsScript(webhookUrl, gid = DEFAULT_SHEET_GID, timeoutMs = 15000) {
    if (!webhookUrl || webhookUrl.includes('docs.google.com/spreadsheets')) {
        throw new Error("Chưa có URL Apps Script hợp lệ");
    }

    const normalizeRows = (rawList) => {
        if (!Array.isArray(rawList)) return [];
        return rawList.map((item, idx) => {
            if (!item || typeof item !== 'object') return null;
            const exp = cleanMoneyToNumber(item.expense ?? item.chi ?? item.soTienChi ?? 0);
            const inc = cleanMoneyToNumber(item.income ?? item.tang ?? item.thu ?? item.soTienTang ?? 0);
            const bal = cleanMoneyToNumber(item.balance ?? item.conLai ?? item.soTienConLai ?? 0);
            const timeVal = String(item.time || item.thoiGian || item.date || '').trim();
            const descVal = String(item.description || item.ghiChu || item.noiDung || '').trim();
            return {
                id: String(item.id || `GD-0${idx + 1}`),
                expense: exp,
                income: inc,
                balance: bal,
                time: timeVal || 'Thời gian 15/10/2026',
                description: descVal || (exp > 0 ? `Khoản chi dòng ${idx + 1}` : `Khoản tăng dòng ${idx + 1}`)
            };
        }).filter(r => r && (r.expense > 0 || r.income > 0 || r.balance !== 0 || r.time));
    };

    // Cách 1: Thử fetch JSON trực tiếp
    try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 8000);
        const fetchUrl = webhookUrl + (webhookUrl.includes('?') ? '&' : '?') + `action=read&gid=${encodeURIComponent(gid)}&t=${Date.now()}`;
        const res = await fetch(fetchUrl, { signal: controller.signal, cache: 'no-store' });
        clearTimeout(timer);
        if (res.ok) {
            const text = await res.text();
            if (text && text.trim().startsWith('{')) {
                const json = JSON.parse(text);
                if (json && json.status === 'success' && Array.isArray(json.data)) {
                    return normalizeRows(json.data);
                }
            }
        }
    } catch (e1) {
        // Fallback sang JSONP bên dưới
    }

    // Cách 2: JSONP Stream (miễn nhiễm CORS & redirect trên file:///)
    return new Promise((resolve, reject) => {
        const cbName = 'appsScriptFinCb_' + Math.floor(Math.random() * 1000000);
        const script = document.createElement('script');
        const timer = setTimeout(() => {
            cleanup();
            reject(new Error("Timeout hoặc Apps Script chưa cập nhật hàm doGet đọc dữ liệu"));
        }, timeoutMs);

        function cleanup() {
            clearTimeout(timer);
            if (window[cbName]) delete window[cbName];
            if (script.parentNode) script.parentNode.removeChild(script);
        }

        window[cbName] = function(res) {
            cleanup();
            if (res && res.status === 'success' && Array.isArray(res.data)) {
                resolve(normalizeRows(res.data));
            } else {
                reject(new Error("Apps Script chưa trả về dữ liệu bảng tính"));
            }
        };

        script.src = webhookUrl + (webhookUrl.includes('?') ? '&' : '?') + `action=read&gid=${encodeURIComponent(gid)}&callback=${cbName}&t=${Date.now()}`;
        script.onerror = () => {
            cleanup();
            reject(new Error("Không thể kết nối stream Apps Script"));
        };
        document.head.appendChild(script);
    });
}

/**
 * Đọc dữ liệu từ Google Sheet (Ưu tiên Apps Script bảo mật -> GViz JSONP -> CSV)
 */
async function loadDataFromGoogleSheet(sheetUrl, isUserClick = false) {
    const bannerSheetDesc = document.getElementById('bannerSheetDesc');
    const googleGuideBanner = document.getElementById('googleGuideBanner');

    let sheetId = DEFAULT_SHEET_ID;
    let gid = DEFAULT_SHEET_GID;

    const idMatch = sheetUrl.match(/\/d\/([a-zA-Z0-9-_]+)/);
    if (idMatch) sheetId = idMatch[1];
    const gidMatch = sheetUrl.match(/[#&?]gid=([0-9]+)/);
    if (gidMatch) gid = gidMatch[1];

    if (syncStatusTextEl) {
        syncStatusTextEl.textContent = "Đang đồng bộ dữ liệu mới nhất từ Google Sheet...";
    }

    // ƯU TIÊN 1: Đọc qua Google Apps Script Web App nếu đã cấu hình (đọc được cả Sheet Riêng tư)
    const webhookUrl = getActiveWebhookUrl2();
    if (webhookUrl && (webhookUrl.startsWith('http://') || webhookUrl.startsWith('https://'))) {
        try {
            const asRecords = await fetchFinanceFromAppsScript(webhookUrl, gid, 12000);
            if (asRecords && asRecords.length > 0) {
                const finalRecords = mergeUserAddedRows(asRecords);
                applyNewFinanceRows(finalRecords, "Google Apps Script (Đồng bộ trực tiếp)");
                if (googleGuideBanner) {
                    googleGuideBanner.classList.remove('warning');
                    if (bannerSheetDesc) {
                        bannerSheetDesc.textContent = `Đồng bộ thành công qua Apps Script (${asRecords.length} dòng dữ liệu). Số tiền còn lại cuối cùng: ${formatCurrency(latestRemainingBalance)}.`;
                    }
                }
                if (isUserClick) {
                    showToast(`Đã đồng bộ mới nhất ${asRecords.length} giao dịch qua Apps Script!`, "success");
                }
                return;
            }
        } catch (asErr) {
            console.warn("Đọc qua Apps Script chưa thành công, chuyển sang thử đọc link Google Sheet trực tiếp:", asErr.message);
        }
    }

    // ƯU TIÊN 2: Đọc qua Google GViz JSONP & CSV (yêu cầu Google Sheet bật quyền xem công khai)
    try {
        const records = await fetchViaJsonp(sheetId, gid, 8000);
        if (records && records.length > 0) {
            const finalRecords = mergeUserAddedRows(records);
            applyNewFinanceRows(finalRecords, "Google Sheet (Đồng bộ trực tiếp)");
            if (googleGuideBanner) {
                googleGuideBanner.classList.remove('warning');
                if (bannerSheetDesc) {
                    bannerSheetDesc.textContent = `Đồng bộ trực tiếp thành công từ Google Sheet (${records.length} dòng dữ liệu). Số tiền còn lại cuối cùng: ${formatCurrency(latestRemainingBalance)}.`;
                }
            }
            if (isUserClick) {
                showToast(`Đã đồng bộ chuẩn xác ${records.length} dòng từ Google Sheet!`, "success");
            }
            return;
        }
    } catch (err) {
        console.warn("Không thể tải Google Sheet qua JSONP, thử tải qua CSV:", err);
    }

    try {
        const csvRecords = await fetchViaCsv(sheetId, gid);
        if (csvRecords && csvRecords.length > 0) {
            const finalRecords = mergeUserAddedRows(csvRecords);
            applyNewFinanceRows(finalRecords, "Google Sheet (CSV Sync)");
            if (isUserClick) {
                showToast(`Đã đồng bộ thành công ${csvRecords.length} dòng từ Google Sheet CSV!`, "success");
            }
            return;
        }
    } catch (csvErr) {
        console.warn("Không thể đồng bộ Google Sheet trực tiếp (Sheet đang riêng tư hoặc chưa cập nhật mã Apps Script doGet):", csvErr);
    }

    // Nếu cả Apps Script và Link trực tiếp đều không đọc được -> giữ dữ liệu cũ nhưng thông báo rõ ràng
    if (syncStatusTextEl) {
        syncStatusTextEl.textContent = `Chưa tải được dữ liệu mới từ Sheet (Đang hiển thị ${transactionsData.length} giao dịch đã lưu • Số dư: ${formatCurrency(latestRemainingBalance)})`;
    }
    if (googleGuideBanner && bannerSheetDesc) {
        googleGuideBanner.classList.add('warning');
        bannerSheetDesc.textContent = "Chưa đọc được dữ liệu mới từ Google Sheet do Sheet đang ở chế độ riêng tư hoặc Apps Script chưa cập nhật hàm doGet đọc dữ liệu. Hãy mở mục 'Cài đặt Webhook & Apps Script' để cập nhật mã hoặc bật chia sẻ công khai.";
    }
    if (isUserClick) {
        showToast("Không đọc được dữ liệu mới từ Google Sheet! Vui lòng cập nhật mã Apps Script mới (hỗ trợ doGet) hoặc mở quyền xem công khai cho link Google Sheet.", "warning");
    }
}

/**
 * Tải stream JSONP từ Google Sheet GViz API
 */
function fetchViaJsonp(sheetId, gid, timeoutMs = 8000) {
    return new Promise((resolve, reject) => {
        const callbackName = 'gvizFinanceCallback_' + Math.floor(Math.random() * 1000000);
        const script = document.createElement('script');
        const timer = setTimeout(() => {
            cleanup();
            reject(new Error("Hết thời gian chờ JSONP"));
        }, timeoutMs);

        function cleanup() {
            clearTimeout(timer);
            if (window[callbackName]) delete window[callbackName];
            if (script.parentNode) script.parentNode.removeChild(script);
        }

        window[callbackName] = function(json) {
            cleanup();
            if (!json || !json.table || !json.table.rows) {
                reject(new Error("Cấu trúc không hợp lệ"));
                return;
            }

            const table = json.table;
            const cols = (table.cols || []).map((c, i) => ({
                index: i,
                label: (c.label || '').trim().toLowerCase()
            }));

            // Tìm vị trí cột theo tên trong Google Sheet
            let colExpense = cols.find(c => c.label.includes('chi'))?.index ?? 0;
            let colIncome = cols.find(c => c.label.includes('tăng') || c.label.includes('thu'))?.index ?? 1;
            let colBalance = cols.find(c => c.label.includes('còn lại') || c.label.includes('số dư'))?.index ?? 2;
            let colTime = cols.find(c => c.label.includes('thời gian') || c.label.includes('ngày') || c.label.includes('date') || c.label.includes('time'))?.index ?? 3;
            let colDesc = cols.find(c => c.label.includes('ghi chú') || c.label.includes('nội dung') || c.label.includes('note') || c.label.includes('desc'))?.index;
            if (colDesc === undefined && cols.length >= 5) colDesc = 4;

            const parsedResults = [];
            table.rows.forEach((r, idx) => {
                const cells = r.c || [];
                if (!cells || cells.length === 0) return;

                const getVal = (colIdx) => {
                    if (colIdx < 0 || colIdx >= cells.length || !cells[colIdx]) return null;
                    const cell = cells[colIdx];
                    if (cell.v !== null && cell.v !== undefined) return cell.v;
                    if (cell.f !== null && cell.f !== undefined) return cell.f;
                    return null;
                };

                const expVal = cleanMoneyToNumber(getVal(colExpense));
                const incVal = cleanMoneyToNumber(getVal(colIncome));
                const balVal = cleanMoneyToNumber(getVal(colBalance));
                const timeVal = String(getVal(colTime) || '').trim();
                const descVal = colDesc !== undefined ? String(getVal(colDesc) || '').trim() : '';

                // Bỏ qua dòng tiêu đề nếu lẫn vào
                if (idx === 0 && (timeVal.toLowerCase().includes('thời gian') || String(expVal).toLowerCase().includes('chi'))) {
                    return;
                }

                if (expVal > 0 || incVal > 0 || balVal !== 0 || !isNaN(balVal) || timeVal) {
                    parsedResults.push({
                        id: `GD-0${idx + 1}`,
                        expense: expVal,
                        income: incVal,
                        balance: balVal,
                        time: timeVal || 'Thời gian 15/10/2026',
                        description: descVal || (expVal > 0 ? `Khoản chi dòng ${idx + 1}` : `Khoản tăng dòng ${idx + 1}`)
                    });
                }
            });

            resolve(parsedResults);
        };

        script.src = `https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq?tqx=responseHandler:${callbackName}&gid=${gid}&t=${Date.now()}`;
        script.onerror = () => {
            cleanup();
            reject(new Error("Lỗi tải stream Google Sheet"));
        };
        document.body.appendChild(script);
    });
}

/**
 * Tải stream CSV
 */
function fetchViaCsv(sheetId, gid) {
    const csvUrl = `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv&gid=${gid}&t=${Date.now()}`;
    return fetch(csvUrl)
        .then(res => {
            if (!res.ok) throw new Error("Fetch error: " + res.status);
            return res.text();
        })
        .then(csvText => {
            if (!csvText || csvText.length < 10) throw new Error("Dữ liệu CSV trống");
            let rows = [];
            if (typeof Papa !== 'undefined') {
                rows = Papa.parse(csvText, { skipEmptyLines: true }).data || [];
            } else {
                rows = csvText.split('\n').map(l => l.split(',').map(c => c.trim().replace(/^"|"$/g, '')));
            }
            if (rows.length < 2) throw new Error("Không có dữ liệu dòng");

            const header = rows[0].map(h => (h || '').toLowerCase().trim());
            let colExpense = header.findIndex(c => c.includes('chi'));
            if (colExpense < 0) colExpense = 0;
            let colIncome = header.findIndex(c => c.includes('tăng') || c.includes('thu'));
            if (colIncome < 0) colIncome = 1;
            let colBalance = header.findIndex(c => c.includes('còn lại') || c.includes('số dư'));
            if (colBalance < 0) colBalance = 2;
            let colTime = header.findIndex(c => c.includes('thời gian') || c.includes('ngày'));
            if (colTime < 0) colTime = 3;
            let colDesc = header.findIndex(c => c.includes('ghi chú') || c.includes('nội dung') || c.includes('note') || c.includes('desc'));
            if (colDesc < 0 && header.length >= 5) colDesc = 4;

            const results = [];
            for (let i = 1; i < rows.length; i++) {
                const r = rows[i];
                if (!r || r.length === 0) continue;
                const descVal = (colDesc >= 0 && colDesc < r.length) ? String(r[colDesc] || '').trim() : '';
                results.push({
                    id: `GD-0${i}`,
                    expense: cleanMoneyToNumber(r[colExpense]),
                    income: cleanMoneyToNumber(r[colIncome]),
                    balance: cleanMoneyToNumber(r[colBalance]),
                    time: String(r[colTime] || '').trim() || 'Thời gian 15/10/2026',
                    description: descVal || `Khoản chi phát sinh dòng ${i}`
                });
            }
            return results;
        });
}

/**
 * Cập nhật danh sách bản ghi mới & tính toán đúng các số liệu cốt lõi
 */
function applyNewFinanceRows(records, sourceName) {
    if (!records || records.length === 0) return;

    let totalExpenseSum = 0;
    let totalIncomeSum = 0;

    // Tìm số liệu cuối cùng của cột 'Số tiền còn lại' (nhận diện chính xác cả số dương và số âm)
    let lastValidBalance = null;
    for (let i = records.length - 1; i >= 0; i--) {
        const rawBal = records[i].balance;
        if (rawBal !== null && rawBal !== undefined && String(rawBal).trim() !== '') {
            const b = cleanMoneyToNumber(rawBal);
            if (!isNaN(b)) {
                lastValidBalance = b;
                break;
            }
        }
    }
    if (lastValidBalance !== null && !isNaN(lastValidBalance)) {
        latestRemainingBalance = lastValidBalance;
    }

    const formattedList = records.map((item, idx) => {
        const exp = cleanMoneyToNumber(item.expense);
        const inc = cleanMoneyToNumber(item.income);
        const bal = cleanMoneyToNumber(item.balance);
        const timeStr = String(item.time || item.date || '').trim();

        totalExpenseSum += exp;
        totalIncomeSum += inc;

        const parsedDate = parseDateString(timeStr) || { day: 12 + idx, month: 10, year: 2026 };

        return {
            id: item.id || `GD-0${idx + 1}`,
            expense: exp,
            income: inc,
            balance: bal,
            time: timeStr || `Thời gian ngày ${parsedDate.day}/10/2026`,
            date: `${String(parsedDate.day).padStart(2, '0')}/${String(parsedDate.month).padStart(2, '0')}/${parsedDate.year}`,
            description: item.description || (exp > 0 ? `Chi thanh toán ${formatCurrency(exp)}` : `Thu tăng ${formatCurrency(inc)}`),
            type: exp > 0 ? 'expense' : 'income',
            year: parsedDate.year,
            month: parsedDate.month
        };
    });

    transactionsData = formattedList;

    // TÍNH TOÁN BẢNG 12 THÁNG ĐỘNG THEO SỐ LIỆU THỰC TẾ
    calculateMonthlyStatsData2();
    updateMonthFilterOptions();

    // Lưu bền vững vào localStorage
    try {
        localStorage.setItem('ql_finance_transactions', JSON.stringify(transactionsData));
        localStorage.setItem('ql_finance_latest_balance', String(latestRemainingBalance));
    } catch(e) {}

    // Cập nhật UI
    currentPage = 1;
    renderAllData();

    if (syncStatusTextEl) {
        syncStatusTextEl.textContent = `${sourceName} (${transactionsData.length} giao dịch • Số dư còn lại: ${formatCurrency(latestRemainingBalance)})`;
    }
}

/**
 * Cập nhật các tùy chọn dropdown Tháng động theo tháng thực tế
 */
function updateMonthFilterOptions() {
    if (!monthFilterEl) return;
    const now = new Date();
    const curM = now.getMonth() + 1;
    const curY = now.getFullYear();

    let html = `<option value="all" ${selectedMonth === 'all' ? 'selected' : ''}>Toàn bộ 12 tháng</option>`;
    for (let m = 1; m <= 12; m++) {
        const isCurrent = (m === curM && (currentYear === curY || currentYear === 'all'));
        const tag = isCurrent ? ' (Hiện tại)' : '';
        const isSel = selectedMonth === m ? 'selected' : '';
        html += `<option value="${m}" ${isSel}>Tháng ${m}${tag}</option>`;
    }
    monthFilterEl.innerHTML = html;
}

/**
 * Tính toán thống kê 12 tháng động từ danh sách giao dịch thực tế
 */
function calculateMonthlyStatsData2() {
    const now = new Date();
    const curM = now.getMonth() + 1;
    const curY = now.getFullYear();

    const monthNames = [
        "Tháng 1", "Tháng 2", "Tháng 3", "Tháng 4", "Tháng 5", "Tháng 6",
        "Tháng 7", "Tháng 8", "Tháng 9", "Tháng 10", "Tháng 11", "Tháng 12"
    ];

    const years = [2026, 2025];

    years.forEach(yr => {
        const list = [];
        for (let m = 1; m <= 12; m++) {
            const mTx = transactionsData.filter(t => t.year === yr && t.month === m);
            let mInc = 0;
            let mExp = 0;
            let lastBalInMonth = null;

            mTx.forEach(t => {
                mInc += (cleanMoneyToNumber(t.income) || 0);
                mExp += (cleanMoneyToNumber(t.expense) || 0);
                if (t.balance !== null && t.balance !== undefined && String(t.balance).trim() !== '') {
                    const b = cleanMoneyToNumber(t.balance);
                    if (!isNaN(b)) {
                        lastBalInMonth = b;
                    }
                }
            });

            let monthBal = lastBalInMonth !== null ? lastBalInMonth : latestRemainingBalance;

            const isCurrentMonth = (m === curM && (yr === curY || yr === 2026));
            let note = "";
            if (isCurrentMonth) {
                note = "Tháng hiện tại (Realtime theo Google Sheet)";
            } else if (mTx.length > 0) {
                note = "Đã quyết toán";
            } else if (m < curM && yr === curY) {
                note = "Đã quyết toán";
            } else {
                note = "Chưa phát sinh";
            }

            list.push({
                month: m,
                monthName: monthNames[m - 1],
                income: mInc,
                expense: mExp,
                balance: monthBal,
                count: mTx.length,
                note: note
            });
        }
        monthlyStatsData[yr] = list;
    });

    // Năm 'all'
    const listAll = [];
    for (let m = 1; m <= 12; m++) {
        let mInc = 0;
        let mExp = 0;
        let mCount = 0;
        let mBal = latestRemainingBalance;
        years.forEach(yr => {
            if (monthlyStatsData[yr] && monthlyStatsData[yr][m - 1]) {
                const r = monthlyStatsData[yr][m - 1];
                mInc += r.income;
                mExp += r.expense;
                mCount += (r.count || 0);
                if (r.balance !== null && r.balance !== undefined && !isNaN(r.balance)) mBal = r.balance;
            }
        });
        const isCurrentMonth = (m === curM);
        listAll.push({
            month: m,
            monthName: monthNames[m - 1],
            income: mInc,
            expense: mExp,
            balance: mBal,
            count: mCount,
            note: isCurrentMonth ? "Tháng hiện tại (Realtime theo Google Sheet)" : (mCount > 0 ? "Đã quyết toán" : "Chưa phát sinh")
        });
    }
    monthlyStatsData['all'] = listAll;
}

/**
 * Hiển thị tất cả thành phần trên trang
 */
function renderAllData() {
    renderTopStatCards();
    renderMainFinanceChart();
    renderMiniCharts();
    renderMonthlyReportTable();
    renderTransactionsTable();

    if (sheetCountBadgeEl) {
        sheetCountBadgeEl.textContent = transactionsData.length.toLocaleString('vi-VN');
    }
}

/**
 * 1. HIỂN THỊ 3 THẺ CHỈ SỐ CỐT LÕI
 * Cập nhật đúng số liệu trong link Google Sheet:
 * - Tổng số tiền đã chi / tháng: 2.969.659 ₫
 * - Tổng số tiền tăng / tháng: 0 ₫
 * - Số tiền còn lại: 43.311.351 ₫ (Số liệu cuối cùng của cột Số tiền còn lại)
 */
function renderTopStatCards() {
    const now = new Date();
    const curM = now.getMonth() + 1;
    const curY = now.getFullYear();

    const yr = currentYear === 'all' ? 2026 : currentYear;
    const yearList = monthlyStatsData[yr] || monthlyStatsData[2026] || [];

    const displayMonth = selectedMonth === 'all' ? curM : selectedMonth;
    const monthStats = yearList[displayMonth - 1] || { income: 0, expense: 0, balance: latestRemainingBalance, count: 0 };

    const dispInc = monthStats.income || 0;
    const dispExp = monthStats.expense || 0;
    const dispCount = (typeof monthStats.count !== 'undefined') ? monthStats.count : transactionsData.filter(t => (currentYear === 'all' || t.year === yr) && t.month === displayMonth).length;
    const finalBal = latestRemainingBalance;

    let totalYearInc = 0;
    let totalYearExp = 0;
    yearList.forEach(r => {
        totalYearInc += (r.income || 0);
        totalYearExp += (r.expense || 0);
    });

    const isAll = (selectedMonth === 'all');
    const yearStr = currentYear === 'all' ? 'Toàn bộ các năm' : `năm ${currentYear}`;

    // 1. Thẻ Tổng số tiền tăng / tháng
    if (totalIncomeCountEl) totalIncomeCountEl.textContent = formatCurrency(dispInc);
    if (cardIncomeCaptionEl) cardIncomeCaptionEl.textContent = isAll
        ? `TỔNG SỐ TIỀN TĂNG / THÁNG ${displayMonth} (HIỆN TẠI)`
        : `TỔNG SỐ TIỀN TĂNG / THÁNG ${displayMonth}`;
    if (currentMonthIncomeLabelEl) currentMonthIncomeLabelEl.textContent = isAll
        ? `Khoản thu phát sinh trong Tháng ${displayMonth} hiện tại: ${formatCurrency(dispInc)}`
        : `Khoản thu phát sinh trong Tháng ${displayMonth} (${yearStr}): ${formatCurrency(dispInc)}`;
    if (cardIncomeFooterEl) cardIncomeFooterEl.textContent = `Tổng tiền tăng cả ${yearStr}: ${formatCurrency(totalYearInc)}`;

    // 2. Thẻ Tổng số tiền đã chi / tháng
    if (totalExpenseCountEl) totalExpenseCountEl.textContent = formatCurrency(dispExp);
    if (cardExpenseCaptionEl) cardExpenseCaptionEl.textContent = isAll
        ? `TỔNG SỐ TIỀN ĐÃ CHI / THÁNG ${displayMonth} (HIỆN TẠI)`
        : `TỔNG SỐ TIỀN ĐÃ CHI / THÁNG ${displayMonth}`;
    if (currentMonthExpenseLabelEl) currentMonthExpenseLabelEl.textContent = isAll
        ? `Tổng các khoản đã chi trong Tháng ${displayMonth} hiện tại: ${formatCurrency(dispExp)} (${dispCount} giao dịch)`
        : `Tổng các khoản đã chi trong Tháng ${displayMonth} (${yearStr}): ${formatCurrency(dispExp)} (${dispCount} giao dịch)`;
    if (cardExpenseFooterEl) cardExpenseFooterEl.textContent = `Tổng tiền đã chi cả ${yearStr}: ${formatCurrency(totalYearExp)}`;

    // 3. Thẻ Số tiền còn lại (hỗ trợ hiển thị cảnh báo đỏ khi số dư âm / thâm hụt quỹ)
    if (totalBalanceCountEl) {
        totalBalanceCountEl.textContent = formatCurrency(finalBal);
        totalBalanceCountEl.className = finalBal < 0 ? 'card-metric text-rose-metric' : 'card-metric text-balance-metric';
    }
    if (cardBalanceCaptionEl) {
        if (finalBal < 0) {
            cardBalanceCaptionEl.innerHTML = `<span style="color:#e11d48; font-weight:700;"><i class="fa-solid fa-triangle-exclamation"></i> SỐ TIỀN CÒN LẠI (QUỸ ĐANG ÂM / THÂM HỤT)</span>`;
        } else {
            cardBalanceCaptionEl.textContent = "SỐ TIỀN CÒN LẠI (SỐ LIỆU CUỐI CÙNG TRÊN SHEET)";
        }
    }
    if (currentMonthBalanceLabelEl) {
        if (finalBal < 0) {
            currentMonthBalanceLabelEl.innerHTML = `<span style="color:#e11d48; font-weight:600;"><i class="fa-solid fa-circle-exclamation"></i> Cảnh báo: Quỹ thâm hụt ${formatCurrency(finalBal)}</span>`;
        } else {
            currentMonthBalanceLabelEl.textContent = `Số tiền còn lại cuối cùng theo Google Sheet: ${formatCurrency(finalBal)}`;
        }
    }
    if (cardBalanceFooterEl) {
        if (finalBal < 0) {
            cardBalanceFooterEl.innerHTML = `<span style="color:#e11d48; font-weight:600;"><i class="fa-solid fa-circle-exclamation"></i> Quỹ đang âm: ${formatCurrency(finalBal)} (Số liệu cuối cùng cột Số tiền còn lại)</span>`;
        } else {
            cardBalanceFooterEl.textContent = `Cập nhật đúng số liệu cuối cùng của cột "Số tiền còn lại" (${formatCurrency(finalBal)})`;
        }
    }

    // Legend Pills
    if (legendIncomeCountEl) legendIncomeCountEl.textContent = formatCurrency(dispInc);
    if (legendExpenseCountEl) legendExpenseCountEl.textContent = formatCurrency(dispExp);
    if (legendBalanceCountEl) {
        legendBalanceCountEl.textContent = formatCurrency(finalBal);
        legendBalanceCountEl.className = finalBal < 0 ? 'legend-metric text-rose-metric' : 'legend-metric text-balance-metric';
    }
}

/**
 * 2. BIỂU ĐỒ CHÍNH 12 THÁNG HOẶC CHI TIẾT THEO THÁNG ĐƯỢC CHỌN
 */
function renderMainFinanceChart() {
    const canvas = document.getElementById('mainMonthlyChart');
    if (!canvas || typeof Chart === 'undefined') return;

    const yr = currentYear === 'all' ? 2026 : currentYear;
    const yearList = monthlyStatsData[yr] || monthlyStatsData[2026] || [];
    const now = new Date();
    const curM = now.getMonth() + 1;

    const monthTitleEl = document.querySelector('#main-chart-section .chart-title');
    const monthSubtitleEl = document.querySelector('#main-chart-section .chart-subtitle');

    let labels = [];
    let incomeData = [];
    let expenseData = [];
    let balanceData = [];

    const isAll = (selectedMonth === 'all');

    if (isAll) {
        if (monthTitleEl) {
            monthTitleEl.textContent = currentYear === 'all'
                ? 'Sơ Đồ Dòng Tiền: Tiền Tăng, Tiền Đã Chi & Số Dư Còn Lại Qua 12 Tháng (Toàn Bộ Các Năm)'
                : `Sơ Đồ Dòng Tiền: Tiền Tăng, Tiền Đã Chi & Số Dư Còn Lại Qua 12 Tháng (Năm ${currentYear})`;
        }
        if (monthSubtitleEl) {
            monthSubtitleEl.textContent = 'Biểu diễn chi tiết Tổng tiền tăng (Thu vào), Tổng tiền đã chi (Xuất quỹ) và Số tiền còn lại từng tháng';
        }

        labels = yearList.map(item => item.monthName);
        incomeData = yearList.map(item => item.income);
        expenseData = yearList.map(item => item.expense);
        balanceData = yearList.map(item => item.balance);
    } else {
        const monthNum = selectedMonth;
        const yearStr = currentYear === 'all' ? 'Năm 2026' : `Năm ${currentYear}`;
        if (monthTitleEl) {
            monthTitleEl.textContent = `Sơ Đồ Dòng Tiền Chi Tiết Tháng ${monthNum} (${yearStr})`;
        }
        if (monthSubtitleEl) {
            monthSubtitleEl.textContent = `Biểu diễn chi tiết các giao dịch thu, chi và diễn biến số dư qua từng ngày trong Tháng ${monthNum}`;
        }

        // Lọc các giao dịch của tháng được chọn
        const monthTx = transactionsData.filter(t => (currentYear === 'all' || t.year === yr) && t.month === monthNum);

        if (monthTx.length > 0) {
            // Nhóm theo ngày giao dịch
            const dayMap = {};
            monthTx.forEach(t => {
                let dLabel = '';
                if (t.date) {
                    const parts = t.date.split('/');
                    dLabel = parts.length >= 2 ? `${parts[0]}/${parts[1]}` : t.date;
                } else {
                    const mMatch = String(t.time).match(/ngày\s+(\d{1,2}\/\d{1,2})/i);
                    dLabel = mMatch ? mMatch[1] : `T${monthNum}`;
                }

                if (!dayMap[dLabel]) {
                    dayMap[dLabel] = {
                        label: `Ngày ${dLabel}`,
                        income: 0,
                        expense: 0,
                        balance: t.balance,
                        count: 0
                    };
                }
                dayMap[dLabel].income += (cleanMoneyToNumber(t.income) || 0);
                dayMap[dLabel].expense += (cleanMoneyToNumber(t.expense) || 0);
                dayMap[dLabel].balance = t.balance;
                dayMap[dLabel].count++;
            });

            const keys = Object.keys(dayMap);
            labels = keys.map(k => dayMap[k].label);
            incomeData = keys.map(k => dayMap[k].income);
            expenseData = keys.map(k => dayMap[k].expense);
            balanceData = keys.map(k => dayMap[k].balance);
        } else {
            labels = [`Tháng ${monthNum} (Chưa phát sinh GD)`];
            incomeData = [0];
            expenseData = [0];
            const mStat = yearList[monthNum - 1];
            balanceData = [mStat ? mStat.balance : latestRemainingBalance];
        }
    }

    if (mainFinanceChart) {
        mainFinanceChart.destroy();
    }

    const ctx = canvas.getContext('2d');

    mainFinanceChart = new Chart(ctx, {
        type: currentChartType,
        data: {
            labels: labels,
            datasets: [
                {
                    label: isAll ? 'Tổng Tiền Tăng (Thu)' : 'Tiền Tăng (Thu)',
                    data: incomeData,
                    backgroundColor: 'rgba(16, 185, 129, 0.85)',
                    borderColor: '#10b981',
                    borderWidth: 2,
                    borderRadius: 4,
                    fill: false
                },
                {
                    label: isAll ? 'Tổng Tiền Đã Chi' : 'Tiền Đã Chi',
                    data: expenseData,
                    backgroundColor: 'rgba(244, 63, 94, 0.85)',
                    borderColor: '#f43f5e',
                    borderWidth: 2,
                    borderRadius: 4,
                    fill: false
                },
                {
                    label: 'Số Tiền Còn Lại (Số Dư Quỹ)',
                    data: balanceData,
                    backgroundColor: 'rgba(6, 182, 212, 0.15)',
                    borderColor: '#06b6d4',
                    borderWidth: 2.5,
                    type: 'line', // Luôn hiển thị đường số dư nổi bật
                    pointRadius: 4,
                    pointBackgroundColor: '#06b6d4',
                    fill: false,
                    tension: 0.2
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: { mode: 'index', intersect: false },
            plugins: {
                legend: {
                    display: true,
                    position: 'top',
                    labels: { font: { family: "'Be Vietnam Pro', sans-serif", size: 12, weight: 600 } }
                },
                tooltip: {
                    backgroundColor: 'rgba(15, 23, 42, 0.95)',
                    titleFont: { family: "'Be Vietnam Pro', sans-serif", size: 13, weight: 700 },
                    bodyFont: { family: "'Be Vietnam Pro', sans-serif", size: 12 },
                    padding: 12,
                    callbacks: {
                        label: function(ctx) {
                            return `${ctx.dataset.label}: ${formatCurrency(ctx.parsed.y)}`;
                        }
                    }
                }
            },
            scales: {
                x: { grid: { display: false } },
                y: {
                    beginAtZero: true,
                    grid: { color: 'rgba(226, 232, 240, 0.6)' },
                    ticks: {
                        callback: function(val) {
                            if (Math.abs(val) >= 1000000) return (val / 1000000).toFixed(0) + ' tr';
                            return val.toLocaleString('vi-VN');
                        }
                    }
                }
            }
        }
    });

    updatePrintChartImages();
}

/**
 * 3. 2 MINI CHARTS
 */
function renderMiniCharts() {
    const now = new Date();
    const curM = now.getMonth() + 1;
    const curY = now.getFullYear();

    const yr = currentYear === 'all' ? 2026 : currentYear;
    const yearList = monthlyStatsData[yr] || monthlyStatsData[2026] || [];

    const displayMonth = selectedMonth === 'all' ? curM : selectedMonth;
    const activeMonthData = yearList[displayMonth - 1] || { income: 0, expense: 0, balance: latestRemainingBalance };
    const curBal = (activeMonthData.balance !== undefined && activeMonthData.balance !== null) ? activeMonthData.balance : latestRemainingBalance;

    // Lọc danh sách giao dịch hiển thị trên mini chart 1
    let txToShow = [];
    if (selectedMonth === 'all') {
        const curMonthTx = transactionsData.filter(t => (currentYear === 'all' || t.year === yr) && t.month === curM);
        txToShow = curMonthTx.length > 0 ? curMonthTx : transactionsData.filter(t => (currentYear === 'all' || t.year === yr));
    } else {
        txToShow = transactionsData.filter(t => (currentYear === 'all' || t.year === yr) && t.month === selectedMonth);
    }

    // Mini Chart 1: So sánh Chi theo từng ngày trong tháng
    const canvas1 = document.getElementById('chartMiniCompare');
    if (canvas1 && typeof Chart !== 'undefined') {
        if (miniCompareChart) miniCompareChart.destroy();
        const ctx1 = canvas1.getContext('2d');

        let txLabels = [];
        let txExpenses = [];
        let txIncomes = [];

        if (txToShow.length > 0) {
            txLabels = txToShow.map(t => (t.date ? t.date : (t.time || '').replace(/Thời gian \d+:\d+ ngày /i, 'Ngày ')));
            txExpenses = txToShow.map(t => t.expense);
            txIncomes = txToShow.map(t => t.income);
        } else {
            txLabels = [`Tháng ${displayMonth}: Chưa có GD`];
            txExpenses = [0];
            txIncomes = [0];
        }

        const hasIncome = txIncomes.some(inc => inc > 0);
        const datasets = [
            {
                label: 'Số Tiền Chi',
                data: txExpenses,
                backgroundColor: '#f43f5e',
                borderRadius: 3
            }
        ];
        if (hasIncome) {
            datasets.unshift({
                label: 'Số Tiền Tăng',
                data: txIncomes,
                backgroundColor: '#10b981',
                borderRadius: 3
            });
        }

        miniCompareChart = new Chart(ctx1, {
            type: 'bar',
            data: {
                labels: txLabels,
                datasets: datasets
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: hasIncome },
                    tooltip: {
                        callbacks: {
                            label: (ctx) => `${ctx.dataset.label}: ${formatCurrency(ctx.parsed.y)}`
                        }
                    }
                },
                scales: {
                    x: { display: false },
                    y: { display: false, beginAtZero: true }
                }
            }
        });
    }

    // Mini Chart 2: Cơ cấu dòng tiền (Đã chi vs Số tiền tăng vs Số tiền còn lại - hỗ trợ số dư âm)
    const canvas2 = document.getElementById('chartMiniStructure');
    if (canvas2 && typeof Chart !== 'undefined') {
        if (miniStructureChart) miniStructureChart.destroy();
        const ctx2 = canvas2.getContext('2d');

        const curExp = activeMonthData.expense || 0;
        const curInc = activeMonthData.income || 0;

        let structLabels = [];
        let structData = [];
        let structColors = [];

        if (curBal < 0) {
            if (curInc > 0) {
                structLabels = ['Số Tiền Đã Chi', 'Số Tiền Tăng', 'Quỹ Thâm Hụt (Âm)'];
                structData = [curExp, curInc, Math.abs(curBal)];
                structColors = ['#f43f5e', '#10b981', '#e11d48'];
            } else if (curExp > 0) {
                structLabels = ['Số Tiền Đã Chi', 'Quỹ Thâm Hụt (Âm)'];
                structData = [curExp, Math.abs(curBal)];
                structColors = ['#f43f5e', '#e11d48'];
            } else {
                structLabels = ['Quỹ Thâm Hụt (Âm)'];
                structData = [Math.abs(curBal)];
                structColors = ['#e11d48'];
            }
        } else {
            if (curInc > 0) {
                structLabels = ['Số Tiền Đã Chi', 'Số Tiền Tăng', 'Số Tiền Còn Lại'];
                structData = [curExp, curInc, curBal];
                structColors = ['#f43f5e', '#10b981', '#06b6d4'];
            } else if (curExp > 0) {
                structLabels = ['Số Tiền Đã Chi', 'Số Tiền Còn Lại'];
                structData = [curExp, curBal];
                structColors = ['#f43f5e', '#06b6d4'];
            } else {
                structLabels = ['Số Tiền Còn Lại'];
                structData = [curBal];
                structColors = ['#06b6d4'];
            }
        }

        miniStructureChart = new Chart(ctx2, {
            type: 'doughnut',
            data: {
                labels: structLabels,
                datasets: [
                    {
                        data: structData,
                        backgroundColor: structColors,
                        borderWidth: 2
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: '72%',
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        callbacks: {
                            label: (ctx) => {
                                const isDeficit = curBal < 0 && ctx.dataIndex === structLabels.length - 1;
                                const valStr = isDeficit ? `-${formatCurrency(ctx.parsed)}` : formatCurrency(ctx.parsed);
                                return `${ctx.label}: ${valStr}`;
                            }
                        }
                    }
                }
            }
        });
    }

    // Badge tags
    const badgeCompareStatus = document.getElementById('badgeCompareStatus');
    if (badgeCompareStatus) {
        badgeCompareStatus.textContent = `Chi T${displayMonth}: ${formatCurrency(activeMonthData.expense)}`;
    }
    const badgeDisbursementRate = document.getElementById('badgeDisbursementRate');
    if (badgeDisbursementRate) {
        if (curBal < 0) {
            badgeDisbursementRate.className = 'mini-badge-tag badge-rose';
            badgeDisbursementRate.textContent = `Âm quỹ: ${formatCurrency(curBal)}`;
        } else if (activeMonthData.income > 0) {
            badgeDisbursementRate.className = 'mini-badge-tag badge-blue';
            const pct = ((activeMonthData.expense / activeMonthData.income) * 100).toFixed(1);
            badgeDisbursementRate.textContent = `Giải ngân: ${pct}%`;
        } else if (activeMonthData.expense > 0) {
            badgeDisbursementRate.className = 'mini-badge-tag badge-blue';
            badgeDisbursementRate.textContent = `Chi: ${formatCurrency(activeMonthData.expense)}`;
        } else {
            badgeDisbursementRate.className = 'mini-badge-tag badge-blue';
            badgeDisbursementRate.textContent = `Chưa chi tiêu (0%)`;
        }
    }
    const miniFooterIncome = document.getElementById('miniFooterIncome');
    if (miniFooterIncome) {
        miniFooterIncome.textContent = `Chi Tháng ${displayMonth}: ${formatCurrency(activeMonthData.expense)}`;
    }
    const miniFooterDisbursement = document.getElementById('miniFooterDisbursement');
    if (miniFooterDisbursement) {
        const balToDisplay = (activeMonthData.balance !== undefined && activeMonthData.balance !== null) ? activeMonthData.balance : latestRemainingBalance;
        if (balToDisplay < 0) {
            miniFooterDisbursement.innerHTML = `<span style="color:#e11d48; font-weight:700;"><i class="fa-solid fa-triangle-exclamation"></i> Thâm hụt: ${formatCurrency(balToDisplay)}</span>`;
        } else {
            miniFooterDisbursement.textContent = `Tồn quỹ: ${formatCurrency(balToDisplay)}`;
        }
    }
}

/**
 * 4. BẢNG THỐNG KÊ CHI TIẾT 12 THÁNG
 */
function renderMonthlyReportTable() {
    if (!monthlyTableBodyEl) return;

    const yr = currentYear === 'all' ? 2026 : currentYear;
    const yearList = monthlyStatsData[yr] || monthlyStatsData[2026];

    let html = '';
    let totalIncome = 0;
    let totalExpense = 0;

    const now = new Date();
    const curM = now.getMonth() + 1;
    const curY = now.getFullYear();

    yearList.forEach((row) => {
        totalIncome += row.income;
        totalExpense += row.expense;

        const net = row.income - row.expense;
        const isCurrentMonth = (row.month === curM && (currentYear === curY || currentYear === 'all'));
        const isSelected = (selectedMonth !== 'all' && row.month === selectedMonth);
        let rowClass = '';
        if (isSelected && isCurrentMonth) {
            rowClass = 'row-current-month row-selected';
        } else if (isSelected) {
            rowClass = 'row-selected';
        } else if (isCurrentMonth) {
            rowClass = 'row-current-month';
        }

        const rateStr = row.income > 0 ? ((row.expense / row.income) * 100).toFixed(1) + '%' : (row.expense > 0 ? 'Chi từ quỹ' : '-');

        let netPill = '';
        if (net > 0) {
            netPill = `<span class="pill-badge pill-income">+${formatCurrency(net)}</span>`;
        } else if (net < 0) {
            netPill = `<span class="pill-badge pill-expense">${formatCurrency(net)}</span>`;
        } else {
            netPill = `<span class="pill-badge pill-gray">0 ₫</span>`;
        }

        let statusPill = '';
        if (isCurrentMonth) {
            statusPill = `<span class="pill-badge pill-status-target">+ Đang hoạt động (Số dư chuẩn)</span>`;
        } else if (row.expense === 0 && row.income === 0) {
            statusPill = `<span class="pill-badge pill-status-empty">Chưa phát sinh</span>`;
        } else {
            statusPill = `<span class="pill-badge pill-status-target">+ Đã quyết toán</span>`;
        }

        html += `
            <tr class="${rowClass}">
                <td>
                    <strong class="${isCurrentMonth ? 'text-emerald' : (isSelected ? 'text-blue' : '')}">${row.monthName}</strong>
                    ${isCurrentMonth ? '<span class="badge-current-tag" style="font-size: 11px; background: #ecfdf5; color: #059669; padding: 2px 6px; border-radius: 4px; margin-left: 4px; font-weight: 600;">(Hiện tại)</span>' : ''}
                    ${isSelected && !isCurrentMonth ? '<span class="badge-current-tag" style="font-size: 11px; background: #eff6ff; color: #2563eb; padding: 2px 6px; border-radius: 4px; margin-left: 4px; font-weight: 600;">(Đang chọn)</span>' : ''}
                </td>
                <td><span class="pill-badge ${row.income > 0 ? 'pill-green' : 'pill-gray'}">${formatCurrency(row.income)}</span></td>
                <td><span class="pill-badge ${row.expense > 0 ? 'pill-rose' : 'pill-gray'}">${formatCurrency(row.expense)}</span></td>
                <td>${netPill}</td>
                <td><strong class="${row.balance < 0 ? 'text-rose-metric' : 'text-balance-metric'}">${formatCurrency(row.balance)}</strong></td>
                <td><strong>${rateStr}</strong></td>
                <td>${statusPill}</td>
            </tr>
        `;
    });

    monthlyTableBodyEl.innerHTML = html;

    // Cập nhật Footer của bảng 12 tháng
    if (footTotalIncomeEl) footTotalIncomeEl.innerHTML = `<strong>${formatCurrency(totalIncome)}</strong>`;
    if (footTotalExpenseEl) footTotalExpenseEl.innerHTML = `<strong>${formatCurrency(totalExpense)}</strong>`;
    if (footTotalNetEl) {
        const netTotal = totalIncome - totalExpense;
        const sign = netTotal >= 0 ? '+' : '';
        footTotalNetEl.innerHTML = `<strong>${sign}${formatCurrency(netTotal)}</strong>`;
    }
    // SỐ TIỀN CÒN LẠI CUỐI KỲ: LẤY ĐÚNG SỐ LIỆU CUỐI CÙNG (HỖ TRỢ SỐ ÂM)
    if (footTotalBalanceEl) footTotalBalanceEl.innerHTML = `<strong class="${latestRemainingBalance < 0 ? 'text-rose-metric' : 'text-balance-metric'}">${formatCurrency(latestRemainingBalance)}</strong>`;
    if (footAvgRateEl) footAvgRateEl.innerHTML = `<strong>Chi từ quỹ</strong>`;
}

/**
 * 5. BẢNG DANH SÁCH GIAO DỊCH TỪ GOOGLE SHEET
 * Hiển thị chính xác các cột: Số tiền chi | Số tiền tăng | Số tiền còn lại | Thời gian
 */
function escapeHtml(str) {
    if (!str) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

function scrollTableIntoView() {
    const tableWrap = document.getElementById('transactionsTable');
    if (tableWrap) {
        tableWrap.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
}

/**
 * Hiển thị các nút số trang động (1, 2, 3...)
 */
function renderPaginationPageButtons(totalPages) {
    const container = document.getElementById('paginationPageNumbers');
    if (!container) return;

    if (totalPages <= 1) {
        container.innerHTML = '';
        return;
    }

    let pages = [];
    if (totalPages <= 7) {
        for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
        if (currentPage <= 4) {
            pages = [1, 2, 3, 4, 5, '...', totalPages];
        } else if (currentPage >= totalPages - 3) {
            pages = [1, '...', totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
        } else {
            pages = [1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages];
        }
    }

    let html = '';
    pages.forEach(p => {
        if (p === '...') {
            html += `<span style="padding: 0 4px; color: #94a3b8; font-size: 11px;">...</span>`;
        } else {
            const isActive = (p === currentPage);
            html += `
                <button type="button" class="btn-page ${isActive ? 'active' : ''}" data-page="${p}" title="Trang ${p}">
                    ${p}
                </button>
            `;
        }
    });

    container.innerHTML = html;

    container.querySelectorAll('.btn-page[data-page]').forEach(btn => {
        btn.addEventListener('click', () => {
            const pageNum = parseInt(btn.getAttribute('data-page'), 10);
            if (pageNum && pageNum !== currentPage) {
                currentPage = pageNum;
                renderTransactionsTable();
                scrollTableIntoView();
            }
        });
    });
}

/**
 * 5. BẢNG DANH SÁCH GIAO DỊCH TỪ GOOGLE SHEET
 * Hiển thị chính xác các cột: Số tiền chi | Số tiền tăng | Số tiền còn lại | Thời gian
 */
function renderTransactionsTable() {
    if (!transactionsDataBodyEl) return;

    const searchTerm = (searchInputEl ? searchInputEl.value : '').toLowerCase().trim();
    const typeFilterVal = transactionTypeFilterEl ? transactionTypeFilterEl.value : 'all';

    filteredTransactions = transactionsData.filter(tx => {
        // Lọc theo năm
        if (currentYear !== 'all' && tx.year && tx.year !== currentYear) return false;
        // Lọc theo tháng
        if (selectedMonth !== 'all' && tx.month && tx.month !== selectedMonth) return false;

        // Lọc theo loại (income / expense)
        if (typeFilterVal === 'income' && tx.income <= 0) return false;
        if (typeFilterVal === 'expense' && tx.expense <= 0) return false;

        // Lọc theo từ khóa tìm kiếm
        if (searchTerm) {
            const matchesId = (tx.id || '').toLowerCase().includes(searchTerm);
            const matchesTime = (tx.time || '').toLowerCase().includes(searchTerm);
            const matchesDesc = (tx.description || '').toLowerCase().includes(searchTerm);
            const matchesExp = (tx.expense ? tx.expense.toString() : '').includes(searchTerm);
            const matchesInc = (tx.income ? tx.income.toString() : '').includes(searchTerm);
            const matchesBal = (tx.balance ? tx.balance.toString() : '').includes(searchTerm);
            return matchesId || matchesTime || matchesDesc || matchesExp || matchesInc || matchesBal;
        }
        return true;
    });

    const totalRecords = filteredTransactions.length;
    const totalPages = Math.max(1, Math.ceil(totalRecords / pageSize));
    if (currentPage > totalPages) currentPage = totalPages;
    if (currentPage < 1) currentPage = 1;

    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = Math.min(startIndex + pageSize, totalRecords);
    const pageRecords = filteredTransactions.slice(startIndex, endIndex);

    if (pageRecords.length === 0) {
        transactionsDataBodyEl.innerHTML = `
            <tr>
                <td colspan="6" style="text-align: center; padding: 28px 16px; color: #64748b;">
                    <i class="fa-solid fa-magnifying-glass" style="margin-right: 6px; color: #94a3b8;"></i>
                    Không có giao dịch nào phù hợp với bộ lọc / tìm kiếm hiện tại.
                </td>
            </tr>
        `;
    } else {
        let html = '';
        pageRecords.forEach((tx, idx) => {
            const globalIndex = startIndex + idx;
            const isLastRow = (globalIndex === transactionsData.length - 1 && filteredTransactions.length === transactionsData.length);
            const rowHighlight = isLastRow ? 'style="background-color: #f0fdf4;"' : '';

            html += `
                <tr ${rowHighlight}>
                    <td><strong style="color: #334155; font-family: monospace;">${escapeHtml(tx.id)}</strong></td>
                    <td style="color: #475569; font-size: 12.5px;">
                        <i class="fa-regular fa-clock text-emerald" style="margin-right: 4px;"></i>
                        <strong>${escapeHtml(tx.time)}</strong>
                    </td>
                    <td style="text-align: right;">
                        ${tx.expense > 0 ? `<span class="pill-badge pill-rose">- ${formatCurrency(tx.expense)}</span>` : `<span class="pill-badge pill-gray">0 ₫</span>`}
                    </td>
                    <td style="text-align: right;">
                        ${tx.income > 0 ? `<span class="pill-badge pill-income">+ ${formatCurrency(tx.income)}</span>` : `<span class="pill-badge pill-gray">0 ₫</span>`}
                    </td>
                    <td style="text-align: right;">
                        <strong class="${tx.balance < 0 ? 'text-rose-metric' : 'text-balance-metric'}" style="font-size: 13.5px;">${formatCurrency(tx.balance)}</strong>
                        ${isLastRow ? '<span class="pill-badge pill-current-month" style="margin-left: 6px; font-size: 10px;">Cuối cùng</span>' : ''}
                    </td>
                    <td>
                        <span class="pill-badge ${isLastRow ? 'pill-green' : (tx.income > 0 ? 'pill-income' : 'pill-gray')}">
                            ${isLastRow ? 'Số liệu cuối cùng' : (escapeHtml(tx.description) || (tx.expense > 0 ? 'Khoản chi thực tế' : 'Khoản tiền tăng'))}
                        </span>
                        ${tx.isUserAdded ? '<span class="pill-badge pill-amber" style="margin-left: 4px; font-size: 10px;" title="Giao dịch mới tạo trên website (chưa có trong file Google Sheet)"><i class="fa-solid fa-cloud-arrow-up"></i> Chờ vào Sheet</span>' : ''}
                    </td>
                </tr>
            `;
        });
        transactionsDataBodyEl.innerHTML = html;
    }

    // Cập nhật thông tin phân trang chuẩn xác
    if (paginationInfoEl) {
        if (totalRecords === 0) {
            paginationInfoEl.textContent = 'Không tìm thấy giao dịch nào';
        } else {
            paginationInfoEl.textContent = `Hiển thị ${(startIndex + 1).toLocaleString('vi-VN')} - ${endIndex.toLocaleString('vi-VN')} trong tổng số ${totalRecords.toLocaleString('vi-VN')} giao dịch`;
        }
    }

    if (pageIndicatorEl) {
        pageIndicatorEl.textContent = `Trang ${currentPage} / ${totalPages}`;
    }

    // Cập nhật trạng thái disabled của các nút chuyển trang
    if (btnFirstPageEl) btnFirstPageEl.disabled = (currentPage <= 1 || totalRecords === 0);
    if (btnPrevPageEl) btnPrevPageEl.disabled = (currentPage <= 1 || totalRecords === 0);
    if (btnNextPageEl) btnNextPageEl.disabled = (currentPage >= totalPages || totalRecords === 0);
    if (btnLastPageEl) btnLastPageEl.disabled = (currentPage >= totalPages || totalRecords === 0);

    // Vẽ các nút số trang
    renderPaginationPageButtons(totalPages);
}

/**
 * In báo cáo A4
 */
function handlePrintReport() {
    const printDateEl = document.getElementById('printCurrentDate');
    if (printDateEl) {
        const now = new Date();
        const d = String(now.getDate()).padStart(2, '0');
        const m = String(now.getMonth() + 1).padStart(2, '0');
        const y = now.getFullYear();
        const h = String(now.getHours()).padStart(2, '0');
        const min = String(now.getMinutes()).padStart(2, '0');
        printDateEl.textContent = `${d}/${m}/${y} lúc ${h}:${min}`;
    }

    updatePrintChartImages();

    setTimeout(() => {
        window.print();
    }, 150);
}

function updatePrintChartImages() {
    try {
        const mainCanvas = document.getElementById('mainMonthlyChart');
        const printImg = document.getElementById('printChartImg');
        if (mainCanvas && printImg) {
            printImg.src = mainCanvas.toDataURL('image/png', 1.0);
        }
        const mini1 = document.getElementById('chartMiniCompare');
        const printMini1 = document.getElementById('printMiniCompareImg');
        if (mini1 && printMini1) {
            printMini1.src = mini1.toDataURL('image/png', 1.0);
        }
        const mini2 = document.getElementById('chartMiniStructure');
        const printMini2 = document.getElementById('printMiniStructureImg');
        if (mini2 && printMini2) {
            printMini2.src = mini2.toDataURL('image/png', 1.0);
        }
    } catch (e) {
        console.warn("Lỗi chụp biểu đồ canvas:", e);
    }
}

/**
 * Xuất bảng 12 tháng sang CSV (UTF-8 BOM)
 */
function exportMonthlyReportCsv() {
    let csvContent = '\uFEFF';
    csvContent += `BÁO CÁO THỐNG KÊ THU CHI VÀ SỐ DƯ QUỸ (GOOGLE SHEET GID: 874461169)\r\n`;
    csvContent += `"Tháng","Tổng Tiền Tăng (VNĐ)","Tổng Tiền Đã Chi (VNĐ)","Chênh Lệch Trong Tháng (VNĐ)","Số Tiền Còn Lại (VNĐ)","Ghi Chú"\r\n`;

    const yrList = monthlyStatsData[2026] || [];
    let totInc = 0;
    let totExp = 0;

    yrList.forEach(r => {
        totInc += r.income;
        totExp += r.expense;
        const net = r.income - r.expense;
        csvContent += `"${r.monthName}",${r.income},${r.expense},${net},${r.balance},"${r.note}"\r\n`;
    });

    csvContent += `"Tổng Cả Năm (2026)",${totInc},${totExp},${totInc - totExp},${latestRemainingBalance},"Số dư còn lại cuối cùng"\r\n`;
    downloadCsvBlob(csvContent, `Bao_Cao_Thu_Chi_Google_Sheet_${new Date().toISOString().split('T')[0]}.csv`);
}

/**
 * Xuất danh sách toàn bộ giao dịch từ Google Sheet sang CSV
 */
function exportAllTransactionsCsv() {
    let csvContent = '\uFEFF';
    csvContent += `"Mã GD","Thời Gian","Số Tiền Chi (VNĐ)","Số Tiền Tăng (VNĐ)","Số Tiền Còn Lại (VNĐ)","Diễn Giải"\r\n`;

    transactionsData.forEach(tx => {
        csvContent += `"${tx.id}","${tx.time}",${tx.expense},${tx.income},${tx.balance},"${tx.description}"\r\n`;
    });

    downloadCsvBlob(csvContent, `Nhat_Ky_Google_Sheet_874461169.csv`);
}

/**
 * Xuất file CSV chuẩn 4 cột chính xác như Google Sheet:
 * Cột 1: Số tiền chi | Cột 2: Số tiền tăng | Cột 3: Số tiền còn lại | Cột 4: Thời gian
 */
function exportGoogleSheetRawCsv() {
    let csvContent = '\uFEFF';
    csvContent += `Số tiền chi,Số tiền tăng,Số tiền còn lại,Thời gian\r\n`;
    transactionsData.forEach(tx => {
        const expVal = tx.expense > 0 ? tx.expense : '';
        const incVal = tx.income > 0 ? tx.income : '';
        csvContent += `${expVal},${incVal},${tx.balance},${tx.time}\r\n`;
    });
    downloadCsvBlob(csvContent, `Google_Sheet_4_Cot_${new Date().toISOString().split('T')[0]}.csv`);
}

function downloadCsvBlob(content, filename) {
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

/**
 * ===================================================================
 * QUẢN LÝ GIAO DỊCH THU / CHI & ĐỒNG BỘ GOOGLE SHEET CHUẨN 4 CỘT:
 * Cột 1: Số tiền chi
 * Cột 2: Số tiền tăng
 * Cột 3: Số tiền còn lại
 * Cột 4: Thời gian
 *
 * QUY TẮC CỐT LÕI THEO YÊU CẦU:
 * 1. Nếu là TĂNG:
 *    - Số tiền ghi vào cột TĂNG
 *    - Cột SỐ TIỀN CÒN LẠI = số tiền còn lại trước đó + số tiền tăng
 *    - Cột CHI = 0
 * 2. Nếu là CHI:
 *    - Số tiền ghi vào cột CHI
 *    - Cột SỐ TIỀN CÒN LẠI = số tiền còn lại trước đó - số tiền chi
 *    - Cột TĂNG = 0
 * 3. Ngày giờ là THỜI GIAN thêm hàng mới (Thời gian HH:mm ngày DD/MM/YYYY)
 * ===================================================================
 */

/**
 * Định dạng chuỗi ngày giờ theo chuẩn Google Sheet
 * Ví dụ: "Thời gian 10:45 ngày 26/10/2026"
 */
function getTransactionFormattedTime(customDate = null) {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');

    let dd = String(now.getDate()).padStart(2, '0');
    let month = String(now.getMonth() + 1).padStart(2, '0');
    let yyyy = now.getFullYear();

    if (customDate) {
        const parts = customDate.split('-');
        if (parts.length === 3) {
            yyyy = parts[0];
            month = String(parseInt(parts[1], 10)).padStart(2, '0');
            dd = String(parseInt(parts[2], 10)).padStart(2, '0');
        }
    }

    return `Thời gian ${hh}:${mm} ngày ${dd}/${month}/${yyyy}`;
}

/**
 * Cập nhật bảng xem trước (Live Preview) trong Modal theo đúng quy tắc người dùng
 */
function updateModalPreview() {
    const typeSelect = document.getElementById('inputType');
    const type = typeSelect ? typeSelect.value : 'income';
    const amountInput = document.getElementById('inputAmount');
    const amountVal = cleanMoneyToNumber(amountInput ? amountInput.value : '');
    const dateVal = document.getElementById('inputDate')?.value;
    const descInput = document.getElementById('inputDescription');

    const previewColExpense = document.getElementById('previewColExpense');
    const previewColIncome = document.getElementById('previewColIncome');
    const previewColBalance = document.getElementById('previewColBalance');
    const previewColTime = document.getElementById('previewColTime');
    const previewColDesc = document.getElementById('previewColDesc');
    const formulaRuleDesc = document.getElementById('formulaRuleDesc');

    const isExpense = (type === 'expense');
    const absVal = Math.abs(amountVal);
    const exp = isExpense ? absVal : 0;
    const inc = !isExpense ? absVal : 0;
    const newBal = isExpense ? (latestRemainingBalance - exp) : (latestRemainingBalance + inc);
    const timeFormatted = getTransactionFormattedTime(dateVal);
    const descVal = (descInput?.value || '').trim() || (isExpense ? `Chi thanh toán ${formatCurrency(exp)}` : `Thu tăng quỹ ${formatCurrency(inc)}`);

    if (previewColExpense) {
        previewColExpense.textContent = exp > 0 ? `- ${formatCurrency(exp)}` : '0 ₫';
        previewColExpense.className = exp > 0 ? 'preview-cell-value text-rose' : 'preview-cell-value';
    }
    if (previewColIncome) {
        previewColIncome.textContent = inc > 0 ? `+ ${formatCurrency(inc)}` : '0 ₫';
        previewColIncome.className = inc > 0 ? 'preview-cell-value text-emerald' : 'preview-cell-value';
    }
    if (previewColBalance) {
        previewColBalance.textContent = formatCurrency(newBal);
        previewColBalance.className = newBal >= 0 ? 'preview-cell-value text-blue' : 'preview-cell-value text-rose';
    }
    if (previewColTime) {
        previewColTime.textContent = timeFormatted;
    }
    if (previewColDesc) {
        previewColDesc.textContent = descVal;
    }
    if (formulaRuleDesc) {
        if (!isExpense) {
            formulaRuleDesc.innerHTML = `Khoản <strong>TĂNG</strong>: Cột tăng = <span style="color:#059669; font-weight:700;">${formatCurrency(inc)}</span> | Cột chi = <strong>0 ₫</strong> | Cột còn lại = ${formatCurrency(latestRemainingBalance)} + ${formatCurrency(inc)} = <strong style="color:${newBal < 0 ? '#e11d48' : '#0891b2'};">${formatCurrency(newBal)}</strong> | Cột ghi chú = <em>"${escapeHtml(descVal)}"</em>`;
        } else {
            formulaRuleDesc.innerHTML = `Khoản <strong>CHI</strong>: Cột chi = <span style="color:#e11d48; font-weight:700;">${formatCurrency(exp)}</span> | Cột tăng = <strong>0 ₫</strong> | Cột còn lại = ${formatCurrency(latestRemainingBalance)} - ${formatCurrency(exp)} = <strong style="color:${newBal < 0 ? '#e11d48' : '#0891b2'};">${formatCurrency(newBal)}</strong> | Cột ghi chú = <em>"${escapeHtml(descVal)}"</em>`;
        }
    }
}

/**
 * Tự động định dạng tiền tệ khi người dùng gõ số tiền
 */
function handleAmountInput(e) {
    const input = e.target;
    const isNeg = input.value.trim().startsWith('-');
    let raw = input.value.replace(/[^\d]/g, '');
    if (!raw) {
        input.value = isNeg ? '-' : '';
    } else {
        const num = parseInt(raw, 10);
        input.value = (isNeg ? '-' : '') + num.toLocaleString('vi-VN');
    }
    updateModalPreview();
}

// Biến lưu trữ giao dịch vừa thêm gần nhất để hỗ trợ dán vào Google Sheet
let lastAddedTransaction = null;

/**
 * Sao chép dòng dữ liệu chuẩn 5 cột Google Sheet vào bộ nhớ tạm (gồm Cột Ghi Chú)
 */
function handleCopyRowToClipboard() {
    const typeSelect = document.getElementById('inputType');
    const type = typeSelect ? typeSelect.value : 'income';
    const amountVal = cleanMoneyToNumber(document.getElementById('inputAmount')?.value);
    const dateVal = document.getElementById('inputDate')?.value;
    const descInput = document.getElementById('inputDescription');

    if (!amountVal || isNaN(amountVal) || amountVal === 0) {
        showToast("Vui lòng nhập số tiền trước khi sao chép!", "warning");
        return;
    }

    const isExpense = (type === 'expense');
    const absVal = Math.abs(amountVal);
    const exp = isExpense ? absVal : 0;
    const inc = !isExpense ? absVal : 0;
    const newBal = isExpense ? (latestRemainingBalance - exp) : (latestRemainingBalance + inc);
    const timeFormatted = getTransactionFormattedTime(dateVal);
    const descVal = (descInput?.value || '').trim() || (isExpense ? `Chi thanh toán ${formatCurrency(exp)}` : `Thu tăng quỹ ${formatCurrency(inc)}`);

    // Chuẩn 5 cột Google Sheet (phân tách tab để dán thẳng vào Sheet):
    // Cột 1: Số tiền chi | Cột 2: Số tiền tăng | Cột 3: Số tiền còn lại | Cột 4: Thời gian | Cột 5: Ghi chú
    const tsvLine = `${exp === 0 ? '' : exp}\t${inc === 0 ? '' : inc}\t${newBal}\t${timeFormatted}\t${descVal}`;

    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(tsvLine).then(() => {
            showToast("Đã sao chép 5 cột (kèm Cột Ghi chú)! Bạn có thể nhấn Ctrl + V thẳng vào ô đầu tiên trong Google Sheet.", "success");
        }).catch(() => {
            prompt("Sao chép dữ liệu 5 cột Google Sheet bên dưới (Ctrl+C):", tsvLine);
        });
    } else {
        prompt("Sao chép dữ liệu 5 cột Google Sheet bên dưới (Ctrl+C):", tsvLine);
    }
}

/**
 * Sao chép dòng 5 cột và mở ngay liên kết Google Sheet để dán (Ctrl+V)
 */
function handleCopyAndOpenSheet() {
    const typeSelect = document.getElementById('inputType');
    const type = typeSelect ? typeSelect.value : 'income';
    const amountVal = cleanMoneyToNumber(document.getElementById('inputAmount')?.value);
    const dateVal = document.getElementById('inputDate')?.value;
    const descInput = document.getElementById('inputDescription');

    if (!amountVal || isNaN(amountVal) || amountVal === 0) {
        showToast("Vui lòng nhập số tiền trước khi sao chép!", "warning");
        return;
    }

    const isExpense = (type === 'expense');
    const absVal = Math.abs(amountVal);
    const exp = isExpense ? absVal : '';
    const inc = !isExpense ? absVal : '';
    const newBal = isExpense ? (latestRemainingBalance - absVal) : (latestRemainingBalance + absVal);
    const timeFormatted = getTransactionFormattedTime(dateVal);
    const descVal = (descInput?.value || '').trim() || (isExpense ? `Chi thanh toán ${formatCurrency(absVal)}` : `Thu tăng quỹ ${formatCurrency(absVal)}`);

    // Chuẩn 5 cột Google Sheet
    const tsvLine = `${exp}\t${inc}\t${newBal}\t${timeFormatted}\t${descVal}`;

    const finishCopy = () => {
        showToast("Đã sao chép 5 cột (kèm Cột Ghi chú)! Đang mở Google Sheet để bạn dán (Ctrl+V)...", "success");
        window.open(DEFAULT_GOOGLE_SHEET_URL, '_blank');
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(tsvLine).then(finishCopy).catch(() => {
            prompt("Sao chép dữ liệu 5 cột Google Sheet bên dưới (Ctrl+C):", tsvLine);
            window.open(DEFAULT_GOOGLE_SHEET_URL, '_blank');
        });
    } else {
        prompt("Sao chép dữ liệu 5 cột Google Sheet bên dưới (Ctrl+C):", tsvLine);
        window.open(DEFAULT_GOOGLE_SHEET_URL, '_blank');
    }
}

/**
 * Sao chép giao dịch vừa tạo từ Post-Add Modal và mở Google Sheet
 */
function handlePostAddCopyAndOpen() {
    if (!lastAddedTransaction) {
        showToast("Không tìm thấy thông tin giao dịch vừa thêm!", "warning");
        return;
    }
    const exp = lastAddedTransaction.expense > 0 ? lastAddedTransaction.expense : '';
    const inc = lastAddedTransaction.income > 0 ? lastAddedTransaction.income : '';
    const bal = lastAddedTransaction.balance;
    const time = lastAddedTransaction.time;
    const desc = lastAddedTransaction.description || '';

    // Chuẩn 5 cột Google Sheet (gồm Cột 5: Ghi chú)
    const tsvLine = `${exp}\t${inc}\t${bal}\t${time}\t${desc}`;

    const finishCopy = () => {
        showToast("Đã sao chép 5 cột (kèm Cột Ghi chú)! Đang mở Google Sheet...", "success");
        window.open(DEFAULT_GOOGLE_SHEET_URL, '_blank');
        closePostAddSyncModal();
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(tsvLine).then(finishCopy).catch(() => {
            prompt("Sao chép 5 cột Google Sheet bên dưới (Ctrl+C):", tsvLine);
            window.open(DEFAULT_GOOGLE_SHEET_URL, '_blank');
            closePostAddSyncModal();
        });
    } else {
        prompt("Sao chép 5 cột Google Sheet bên dưới (Ctrl+C):", tsvLine);
        window.open(DEFAULT_GOOGLE_SHEET_URL, '_blank');
        closePostAddSyncModal();
    }
}

/**
 * Lưu giao dịch do người dùng thêm vào localStorage để không bị mất khi làm mới
 */
function saveUserAddedRow(tx) {
    try {
        let userRows = JSON.parse(localStorage.getItem('ql_finance_user_added_rows') || '[]');
        userRows.push(tx);
        localStorage.setItem('ql_finance_user_added_rows', JSON.stringify(userRows));
        updatePendingSyncUI();
    } catch (e) {}
}

/**
 * Hợp nhất các giao dịch người dùng đã thêm với dữ liệu từ Google Sheet
 */
function mergeUserAddedRows(serverRecords) {
    try {
        let userRows = JSON.parse(localStorage.getItem('ql_finance_user_added_rows') || '[]');
        if (!userRows || userRows.length === 0) {
            updatePendingSyncUI();
            return serverRecords;
        }

        // Lọc các bản ghi chưa có trên server Google Sheet
        const uncommitted = userRows.filter(u => {
            return !serverRecords.some(s => s.time === u.time && (s.expense === u.expense || s.income === u.income));
        });

        if (uncommitted.length === 0) {
            localStorage.removeItem('ql_finance_user_added_rows');
            updatePendingSyncUI();
            return serverRecords;
        }

        localStorage.setItem('ql_finance_user_added_rows', JSON.stringify(uncommitted));
        let runningBal = cleanMoneyToNumber(serverRecords[serverRecords.length - 1].balance);
        const merged = [...serverRecords];

        uncommitted.forEach(u => {
            const exp = cleanMoneyToNumber(u.expense);
            const inc = cleanMoneyToNumber(u.income);
            runningBal = runningBal + inc - exp;
            merged.push({
                ...u,
                id: `GD-0${merged.length + 1}`,
                balance: runningBal,
                isUserAdded: true
            });
        });

        updatePendingSyncUI();
        return merged;
    } catch (e) {
        updatePendingSyncUI();
        return serverRecords;
    }
}

/**
 * Gửi dữ liệu hàng mới qua Google Apps Script Webhook để thêm thẳng vào Google Sheet
 */
/**
 * Lấy URL Webhook hiện tại (kết hợp localStorage và cấu hình mặc định)
 */
function getActiveWebhookUrl2() {
    let savedUrl = '';
    try {
        savedUrl = (localStorage.getItem('ql_google_sheet_webapp_url') || '').trim();
    } catch (e) {}
    if (!savedUrl && window.DEFAULT_WEBHOOK_URL_SHEET2) {
        savedUrl = String(window.DEFAULT_WEBHOOK_URL_SHEET2).trim();
    }
    return savedUrl;
}

/**
 * Gửi dữ liệu hàng mới qua Google Apps Script Web App để thêm thẳng vào Google Sheet
 * Ưu tiên kênh JSONP (action=add) để nhận phản hồi xác thực 100% từ Google Sheet; tự động dự phòng POST (doPost)
 */
async function sendRowToGoogleSheetWebhook(webhookUrl, rowData) {
    const payload = {
        expense: rowData.expense,
        income: rowData.income,
        balance: rowData.balance,
        time: rowData.time,
        description: rowData.description,
        ghiChu: rowData.description,
        noiDung: rowData.description,
        gid: DEFAULT_SHEET_GID
    };

    try {
        showToast("Đang ghi giao dịch vào Google Sheet...", "info");

        // Thử ghi qua JSONP (action=add) để nhận phản hồi chính xác thành công/thất bại từ Apps Script
        const jsonpAdd = () => new Promise((resolve, reject) => {
            const cbName = 'appsScriptAddCb_' + Math.floor(Math.random() * 1000000);
            const script = document.createElement('script');
            const timer = setTimeout(() => {
                cleanup();
                reject(new Error("Timeout"));
            }, 10000);

            function cleanup() {
                clearTimeout(timer);
                if (window[cbName]) delete window[cbName];
                if (script.parentNode) script.parentNode.removeChild(script);
            }

            window[cbName] = function(res) {
                cleanup();
                if (res && res.status === 'success' && (res.rowsAdded > 0 || res.action === 'add')) {
                    resolve(res);
                } else {
                    reject(new Error(res && res.message ? res.message : "Apps Script chưa hỗ trợ action=add qua doGet"));
                }
            };

            const dataStr = encodeURIComponent(JSON.stringify(payload));
            script.src = webhookUrl + (webhookUrl.includes('?') ? '&' : '?') + `action=add&data=${dataStr}&callback=${cbName}&t=${Date.now()}`;
            script.onerror = () => {
                cleanup();
                reject(new Error("Lỗi kết nối Apps Script"));
            };
            document.head.appendChild(script);
        });

        try {
            await jsonpAdd();
            showToast("Đã ghi giao dịch trực tiếp vào file Google Sheet thành công!", "success");
            setTimeout(() => {
                loadDataFromGoogleSheet(currentGoogleSheetUrl, false);
            }, 2500);
            return true;
        } catch (jsonpErr) {
            // Dự phòng: Gửi qua POST (doPost) nếu Apps Script chỉ có doPost hoặc chuỗi dài
            console.log("Chuyển sang gửi qua POST (doPost):", jsonpErr.message);
            await fetch(webhookUrl, {
                method: 'POST',
                mode: 'no-cors',
                headers: {
                    'Content-Type': 'text/plain;charset=utf-8'
                },
                body: JSON.stringify(payload)
            });
            showToast("Đã gửi yêu cầu ghi giao dịch tới Google Sheet (doPost)! Đang kiểm tra đồng bộ...", "info");
            setTimeout(() => {
                loadDataFromGoogleSheet(currentGoogleSheetUrl, false);
            }, 3500);
            return true;
        }
    } catch (err) {
        console.warn("Lỗi gửi dữ liệu tới Google Apps Script Webhook:", err);
        showToast("Đã lưu trên website nhưng chưa thể ghi vào Google Sheet (hãy kiểm tra lại mã Apps Script)!", "warning");
        return false;
    }
}

/**
 * Cập nhật giao diện trạng thái Webhook
 */
function updateWebhookStatusUI() {
    const savedUrl = getActiveWebhookUrl2();
    const isValid = Boolean(savedUrl && (savedUrl.startsWith('http://') || savedUrl.startsWith('https://')) && !savedUrl.includes('docs.google.com/spreadsheets'));

    const inputWebhookUrl = document.getElementById('inputWebhookUrl');
    const inputWebhookUrlGuide = document.getElementById('inputWebhookUrlGuide');
    const webhookStatusBadge = document.getElementById('webhookStatusBadge');
    const topbarWebhookBadge = document.getElementById('topbarWebhookBadge');
    const topbarWebhookText = document.getElementById('topbarWebhookText');
    const btnSyncPendingViaWebhook = document.getElementById('btnSyncPendingViaWebhook');

    if (inputWebhookUrl) inputWebhookUrl.value = savedUrl;
    if (inputWebhookUrlGuide) inputWebhookUrlGuide.value = savedUrl;

    if (webhookStatusBadge) {
        if (isValid) {
            webhookStatusBadge.textContent = "Đã kết nối Webhook";
            webhookStatusBadge.style.background = "#dcfce7";
            webhookStatusBadge.style.color = "#15803d";
            webhookStatusBadge.style.borderColor = "#bbf7d0";
        } else {
            webhookStatusBadge.textContent = "Chưa kết nối Webhook";
            webhookStatusBadge.style.background = "#fff7ed";
            webhookStatusBadge.style.color = "#c2410c";
            webhookStatusBadge.style.borderColor = "#fed7aa";
        }
    }

    if (topbarWebhookBadge && topbarWebhookText) {
        if (isValid) {
            topbarWebhookBadge.className = "topbar-webhook-badge connected";
            topbarWebhookText.textContent = "Webhook: Tự động ghi Sheet";
            topbarWebhookBadge.title = "Đã kết nối Webhook. Bấm để xem hoặc thay đổi URL";
        } else {
            topbarWebhookBadge.className = "topbar-webhook-badge disconnected";
            topbarWebhookText.textContent = "Webhook: Chưa kết nối";
            topbarWebhookBadge.title = "Chưa kết nối Webhook ghi Google Sheet. Bấm để thiết lập tự động trong 30 giây";
        }
    }

    if (btnSyncPendingViaWebhook) {
        btnSyncPendingViaWebhook.style.display = isValid ? 'inline-flex' : 'none';
    }
}

/**
 * Giữ ấm máy chủ Apps Script (Keep-Alive Ping) mỗi 4 phút để chống lag / cold start
 */
function initWebhookKeepAlive2() {
    setInterval(() => {
        const url = getActiveWebhookUrl2();
        if (url && url.startsWith('https://script.google.com/macros/s/')) {
            fetch(url + '?ping=keepalive', { mode: 'no-cors', cache: 'no-store' }).catch(() => {});
        }
    }, 4 * 60 * 1000);
}

/**
 * Cập nhật giao diện các giao dịch đang chờ đồng bộ vào Google Sheet
 */
function updatePendingSyncUI() {
    let userRows = [];
    try {
        userRows = JSON.parse(localStorage.getItem('ql_finance_user_added_rows') || '[]');
    } catch (e) {}

    const btnOpenPendingModal = document.getElementById('btnOpenPendingModal');
    const pendingCountLabel = document.getElementById('pendingCountLabel');

    if (btnOpenPendingModal && pendingCountLabel) {
        if (userRows.length > 0) {
            btnOpenPendingModal.style.display = 'inline-flex';
            pendingCountLabel.textContent = `${userRows.length} GD chưa vào Sheet`;
        } else {
            btnOpenPendingModal.style.display = 'none';
        }
    }

    const tableBody = document.getElementById('pendingTransactionsTableBody');
    if (tableBody) {
        if (userRows.length === 0) {
            tableBody.innerHTML = `<tr><td colspan="5" style="text-align: center; color: #64748b; padding: 20px;">Không có giao dịch nào đang chờ đồng bộ. Tất cả dữ liệu đã khớp với Google Sheet!</td></tr>`;
        } else {
            tableBody.innerHTML = userRows.map(u => `
                <tr>
                    <td><i class="fa-regular fa-clock text-emerald" style="margin-right: 4px;"></i><strong>${escapeHtml(u.time)}</strong></td>
                    <td style="text-align: right;">${u.expense > 0 ? `<span class="pill-badge pill-rose">- ${formatCurrency(u.expense)}</span>` : '<span class="pill-badge pill-gray">0 ₫</span>'}</td>
                    <td style="text-align: right;">${u.income > 0 ? `<span class="pill-badge pill-income">+ ${formatCurrency(u.income)}</span>` : '<span class="pill-badge pill-gray">0 ₫</span>'}</td>
                    <td style="text-align: right;"><strong class="text-balance-metric">${formatCurrency(u.balance)}</strong></td>
                    <td>${escapeHtml(u.description || 'Giao dịch thêm mới')}</td>
                </tr>
            `).join('');
        }
    }
}

/**
 * Xử lý lưu giao dịch mới
 */
function handleSaveNewTransaction() {
    const typeSelect = document.getElementById('inputType');
    const type = typeSelect ? typeSelect.value : 'income';
    const amountInput = document.getElementById('inputAmount');
    const amountStr = amountInput ? amountInput.value : '';
    const desc = (document.getElementById('inputDescription')?.value || '').trim();
    const dateVal = document.getElementById('inputDate')?.value;

    const amount = cleanMoneyToNumber(amountStr);
    if (!amount || isNaN(amount) || amount === 0) {
        showToast("Vui lòng nhập số tiền hợp lệ (khác 0 VNĐ)!", "warning");
        if (amountInput) amountInput.focus();
        return;
    }

    const now = new Date();
    let year = now.getFullYear();
    let month = now.getMonth() + 1;
    let day = now.getDate();

    if (dateVal) {
        const parts = dateVal.split('-');
        if (parts.length === 3) {
            year = parseInt(parts[0], 10);
            month = parseInt(parts[1], 10);
            day = parseInt(parts[2], 10);
        }
    }

    // QUY TẮC CHÍNH XÁC THEO YÊU CẦU:
    // Nếu là tăng: Số tiền ghi vào cột tăng, cột số tiền còn lại = số tiền còn lại + số tiền tăng, cột chi = 0
    // Nếu là chi: Số tiền ghi vào cột chi, cột số tiền còn lại = số tiền còn lại - số tiền chi, cột tăng = 0
    // Tính tiếp chuẩn xác từ số âm / thâm hụt: newBal = latestRemainingBalance - exp (hoặc + inc)
    const isExpense = (type === 'expense');
    const absVal = Math.abs(amount);
    const exp = isExpense ? absVal : 0;
    const inc = !isExpense ? absVal : 0;
    const newBal = isExpense ? (latestRemainingBalance - exp) : (latestRemainingBalance + inc);
    const timeFormatted = getTransactionFormattedTime(dateVal);

    latestRemainingBalance = newBal;

    const newTx = {
        id: `GD-0${transactionsData.length + 1}`,
        expense: exp,
        income: inc,
        balance: newBal,
        time: timeFormatted,
        date: `${String(day).padStart(2, '0')}/${String(month).padStart(2, '0')}/${year}`,
        description: desc || (isExpense ? `Chi thanh toán ${formatCurrency(exp)}` : `Thu tăng quỹ ${formatCurrency(inc)}`),
        type: isExpense ? 'expense' : 'income',
        year: year,
        month: month,
        isUserAdded: true
    };

    lastAddedTransaction = newTx;

    // 1. Cập nhật mảng giao dịch và hiển thị ngay trên website
    transactionsData.push(newTx);
    saveUserAddedRow(newTx);
    applyNewFinanceRows(transactionsData, "Dữ liệu người dùng thêm mới");

    // 2. Kiểm tra Webhook để tự động ghi vào Google Sheet
    const webhookUrl = getActiveWebhookUrl2();
    const isWebhookValid = Boolean(webhookUrl && (webhookUrl.startsWith('http://') || webhookUrl.startsWith('https://')) && !webhookUrl.includes('docs.google.com/spreadsheets'));

    // Đóng modal thêm giao dịch và reset form
    if (typeof window.closeAddTransactionModal === 'function') {
        window.closeAddTransactionModal();
    } else if (addTransactionModal) {
        addTransactionModal.classList.remove('active');
        addTransactionModal.classList.remove('show');
        addTransactionModal.style.setProperty('display', 'none', 'important');
    }
    if (amountInput) amountInput.value = '';
    const descInput = document.getElementById('inputDescription');
    if (descInput) descInput.value = '';
    if (typeof updateModalPreview === 'function') updateModalPreview();

    // Cuộn tới trang cuối bảng giao dịch để người dùng nhìn thấy hàng vừa thêm
    currentPage = Math.max(1, Math.ceil(transactionsData.length / pageSize));
    renderTransactionsTable();
    scrollTableIntoView();

    if (isWebhookValid) {
        // Có Webhook: Tự động gửi tới Google Sheet
        sendRowToGoogleSheetWebhook(webhookUrl, newTx);
    } else {
        // Chưa có Webhook: Mở modal thông báo rõ ràng kèm nút sao chép & mở Sheet để dán (Ctrl+V)
        openPostAddSyncModal(newTx, newBal);
    }
}

/**
 * Modal hiển thị hướng dẫn Google Apps Script
 */
window.openAppsScriptGuideModal = function() {
    const modal = document.getElementById('appsScriptGuideModal');
    if (modal) {
        modal.classList.add('active');
        modal.classList.add('show');
        modal.style.setProperty('display', 'flex', 'important');
        const input = document.getElementById('inputWebhookUrlGuide');
        if (input) input.value = localStorage.getItem('ql_google_sheet_webapp_url') || '';
    }
};

window.closeAppsScriptGuideModal = function() {
    const modal = document.getElementById('appsScriptGuideModal');
    if (modal) {
        modal.classList.remove('active');
        modal.classList.remove('show');
        modal.style.setProperty('display', 'none', 'important');
    }
};

/**
 * Modal thông báo sau khi thêm giao dịch
 */
window.openPostAddSyncModal = function(tx, newBal) {
    lastAddedTransaction = tx;
    const modal = document.getElementById('postAddSyncModal');
    if (modal) {
        modal.classList.add('active');
        modal.classList.add('show');
        modal.style.setProperty('display', 'flex', 'important');

        const descEl = document.getElementById('postAddTxDesc');
        const amountEl = document.getElementById('postAddTxAmount');
        const balEl = document.getElementById('postAddTxBalance');
        const timeEl = document.getElementById('postAddTxTime');

        const isExpense = (tx.type === 'expense');
        const amt = isExpense ? tx.expense : tx.income;

        if (descEl) descEl.textContent = tx.description || (isExpense ? 'Khoản chi mới' : 'Khoản tăng mới');
        if (amountEl) {
            amountEl.textContent = `${isExpense ? '-' : '+'} ${formatCurrency(amt)}`;
            amountEl.className = isExpense ? 'text-rose' : 'text-emerald';
        }
        if (balEl) {
            balEl.textContent = formatCurrency(newBal);
            balEl.className = newBal < 0 ? 'text-rose-metric' : 'text-blue';
        }
        if (timeEl) timeEl.textContent = tx.time;
    }
};

window.closePostAddSyncModal = function() {
    const modal = document.getElementById('postAddSyncModal');
    if (modal) {
        modal.classList.remove('active');
        modal.classList.remove('show');
        modal.style.setProperty('display', 'none', 'important');
    }
};

/**
 * Modal danh sách các giao dịch chờ đồng bộ vào Google Sheet
 */
window.openPendingTransactionsModal = function() {
    updatePendingSyncUI();
    const modal = document.getElementById('pendingTransactionsModal');
    if (modal) {
        modal.classList.add('active');
        modal.classList.add('show');
        modal.style.setProperty('display', 'flex', 'important');
    }
};

window.closePendingTransactionsModal = function() {
    const modal = document.getElementById('pendingTransactionsModal');
    if (modal) {
        modal.classList.remove('active');
        modal.classList.remove('show');
        modal.style.setProperty('display', 'none', 'important');
    }
};

/**
 * Lưu URL Webhook ngay từ Modal Hướng dẫn
 */
function handleSaveWebhookFromGuide() {
    const input = document.getElementById('inputWebhookUrlGuide');
    const url = input ? input.value.trim() : '';

    if (!url) {
        localStorage.removeItem('ql_google_sheet_webapp_url');
        showToast("Đã xóa cấu hình Webhook.", "info");
        updateWebhookStatusUI();
        return;
    }

    if (url.includes('docs.google.com/spreadsheets')) {
        showToast("Đây là link xem Google Sheet thông thường! Để tự động ghi dữ liệu, bạn cần dán URL Webhook (từ Google Apps Script hoặc n8n/Make/Zapier)!", "warning");
        return;
    }

    if (!url.startsWith('https://') && !url.startsWith('http://')) {
        showToast("Link Webhook không hợp lệ! URL phải bắt đầu bằng https:// (ví dụ URL Web App Apps Script hoặc Webhook n8n).", "warning");
        return;
    }

    localStorage.setItem('ql_google_sheet_webapp_url', url);
    updateWebhookStatusUI();
    showToast("Đã kích hoạt Webhook thành công! Các giao dịch từ nay sẽ tự động ghi vào Google Sheet.", "success");
    closeAppsScriptGuideModal();

    // Kiểm tra xem có giao dịch chờ nào không, nếu có thì hỏi người dùng đồng bộ luôn
    let userRows = [];
    try {
        userRows = JSON.parse(localStorage.getItem('ql_finance_user_added_rows') || '[]');
    } catch (e) {}

    if (userRows.length > 0) {
        if (confirm(`Hệ thống tìm thấy ${userRows.length} giao dịch bạn đã tạo trước đó trên website nhưng chưa có trong Google Sheet. Bạn có muốn đồng bộ tất cả vào Google Sheet ngay bây giờ không?`)) {
            handleSyncPendingViaWebhook();
        }
    }
}

/**
 * Sao chép toàn bộ các giao dịch đang chờ và mở Google Sheet để dán
 */
function handleCopyAllPendingAndOpenSheet() {
    let userRows = [];
    try {
        userRows = JSON.parse(localStorage.getItem('ql_finance_user_added_rows') || '[]');
    } catch (e) {}

    if (userRows.length === 0) {
        showToast("Không có giao dịch nào đang chờ đồng bộ!", "info");
        return;
    }

    const lines = userRows.map(u => {
        const exp = u.expense > 0 ? u.expense : '';
        const inc = u.income > 0 ? u.income : '';
        const desc = u.description || '';
        return `${exp}\t${inc}\t${u.balance}\t${u.time}\t${desc}`;
    }).join('\r\n');

    const finishCopy = () => {
        showToast(`Đã sao chép toàn bộ ${userRows.length} dòng! Đang mở Google Sheet...`, "success");
        window.open(DEFAULT_GOOGLE_SHEET_URL, '_blank');
        closePendingTransactionsModal();
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(lines).then(finishCopy).catch(() => {
            prompt("Sao chép các dòng dữ liệu bên dưới (Ctrl+C):", lines);
            window.open(DEFAULT_GOOGLE_SHEET_URL, '_blank');
            closePendingTransactionsModal();
        });
    } else {
        prompt("Sao chép các dòng dữ liệu bên dưới (Ctrl+C):", lines);
        window.open(DEFAULT_GOOGLE_SHEET_URL, '_blank');
        closePendingTransactionsModal();
    }
}

/**
 * Gửi toàn bộ các giao dịch đang chờ lên Webhook
 */
async function handleSyncPendingViaWebhook() {
    const webhookUrl = getActiveWebhookUrl2();
    const isWebhookValid = Boolean(webhookUrl && (webhookUrl.startsWith('http://') || webhookUrl.startsWith('https://')) && !webhookUrl.includes('docs.google.com/spreadsheets'));
    if (!isWebhookValid) {
        showToast("Vui lòng kết nối Webhook (Google Apps Script hoặc n8n) trước!", "warning");
        openAppsScriptGuideModal();
        return;
    }

    let userRows = [];
    try {
        userRows = JSON.parse(localStorage.getItem('ql_finance_user_added_rows') || '[]');
    } catch (e) {}

    if (userRows.length === 0) {
        showToast("Không có giao dịch nào đang chờ đồng bộ!", "info");
        return;
    }

    showToast(`Đang đồng bộ ${userRows.length} giao dịch lên Google Sheet...`, "info");
    try {
        await fetch(webhookUrl, {
            method: 'POST',
            mode: 'no-cors',
            headers: {
                'Content-Type': 'text/plain;charset=utf-8'
            },
            body: JSON.stringify({
                items: userRows.map(u => ({
                    expense: u.expense,
                    income: u.income,
                    balance: u.balance,
                    time: u.time,
                    description: u.description,
                    ghiChu: u.description,
                    noiDung: u.description
                })),
                gid: DEFAULT_SHEET_GID
            })
        });

        localStorage.removeItem('ql_finance_user_added_rows');
        updatePendingSyncUI();
        closePendingTransactionsModal();
        showToast(`Đã gửi thành công ${userRows.length} giao dịch lên Google Sheet! Đang tải lại...`, "success");
        setTimeout(() => {
            loadDataFromGoogleSheet(currentGoogleSheetUrl, false);
        }, 2500);
    } catch (err) {
        console.warn("Lỗi đồng bộ hàng loạt lên Webhook:", err);
        showToast("Lỗi gửi dữ liệu tới Webhook. Hãy kiểm tra URL Apps Script!", "warning");
    }
}

/**
 * Xóa danh sách giao dịch lưu tạm trên máy này
 */
function handleClearPendingRows() {
    if (confirm("Bạn có chắc chắn muốn xóa toàn bộ các giao dịch đã thêm trên máy này? (Dữ liệu gốc trên Google Sheet không bị ảnh hưởng)")) {
        localStorage.removeItem('ql_finance_user_added_rows');
        updatePendingSyncUI();
        closePendingTransactionsModal();
        loadDataFromGoogleSheet(currentGoogleSheetUrl, true);
        showToast("Đã xóa các giao dịch tạm trên máy này.", "info");
    }
}

/**
 * Xử lý nhập file CSV hoặc dán nội dung
 */
function handleProcessImport() {
    const file = csvFileInput ? csvFileInput.files[0] : null;
    const pastedText = pasteDataInput ? pasteDataInput.value.trim() : '';
    const newUrl = customSheetUrlInput ? customSheetUrlInput.value.trim() : '';

    if (newUrl && newUrl !== currentGoogleSheetUrl) {
        currentGoogleSheetUrl = newUrl;
        if (viewSheetLink) viewSheetLink.href = currentGoogleSheetUrl;
        loadDataFromGoogleSheet(currentGoogleSheetUrl, true);
    }

    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            parseAndApplyRawCsv(e.target.result, file.name);
        };
        reader.readAsText(file, 'utf-8');
        return;
    }

    if (pastedText) {
        parseAndApplyRawCsv(pastedText, "Dữ liệu dán trực tiếp");
        return;
    }

    if (importModal) importModal.classList.remove('active');
}

function parseAndApplyRawCsv(csvText, sourceName) {
    if (!csvText) return;
    let rows = [];
    if (typeof Papa !== 'undefined') {
        rows = Papa.parse(csvText, { skipEmptyLines: true }).data || [];
    } else {
        rows = csvText.split('\n').map(l => l.split(/[,\t]/).map(c => c.trim().replace(/^"|"$/g, '')));
    }
    if (rows.length < 2) {
        showToast("Không tìm thấy các dòng dữ liệu hợp lệ!", "warning");
        return;
    }

    const header = rows[0].map(h => (h || '').toLowerCase().trim());
    let colExpense = header.findIndex(c => c.includes('chi'));
    if (colExpense < 0) colExpense = 0;
    let colIncome = header.findIndex(c => c.includes('tăng') || c.includes('thu'));
    if (colIncome < 0) colIncome = 1;
    let colBalance = header.findIndex(c => c.includes('còn lại') || c.includes('số dư'));
    if (colBalance < 0) colBalance = 2;
    let colTime = header.findIndex(c => c.includes('thời gian') || c.includes('ngày'));
    if (colTime < 0) colTime = 3;
    let colDesc = header.findIndex(c => c.includes('ghi chú') || c.includes('nội dung') || c.includes('note') || c.includes('desc'));
    if (colDesc < 0 && header.length >= 5) colDesc = 4;

    const parsedList = [];
    for (let i = 1; i < rows.length; i++) {
        const r = rows[i];
        if (!r || r.length === 0) continue;
        const descVal = (colDesc >= 0 && colDesc < r.length) ? String(r[colDesc] || '').trim() : '';
        parsedList.push({
            id: `GD-0${i}`,
            expense: cleanMoneyToNumber(r[colExpense]),
            income: cleanMoneyToNumber(r[colIncome]),
            balance: cleanMoneyToNumber(r[colBalance]),
            time: String(r[colTime] || '').trim() || 'Thời gian 15/10/2026',
            description: descVal || `Dòng ${i}`
        });
    }

    applyNewFinanceRows(parsedList, sourceName);
    if (importModal) importModal.classList.remove('active');
    showToast(`Đã nạp thành công ${parsedList.length} dòng từ ${sourceName}!`, "success");
}

function initEventListeners() {
    if (sidebarToggle && sidebar) {
        sidebarToggle.addEventListener('click', () => {
            sidebar.classList.toggle('open');
        });
    }

    if (yearFilterEl) {
        yearFilterEl.addEventListener('change', (e) => {
            currentYear = e.target.value === 'all' ? 'all' : parseInt(e.target.value, 10);
            currentPage = 1;
            updateMonthFilterOptions();
            renderAllData();
        });
    }

    if (monthFilterEl) {
        monthFilterEl.addEventListener('change', (e) => {
            selectedMonth = e.target.value === 'all' ? 'all' : parseInt(e.target.value, 10);
            currentPage = 1;
            renderAllData();
        });
    }

    const btnChartBar = document.getElementById('btnChartBar');
    const btnChartLine = document.getElementById('btnChartLine');
    if (btnChartBar && btnChartLine) {
        btnChartBar.addEventListener('click', () => {
            currentChartType = 'bar';
            btnChartBar.classList.add('active');
            btnChartLine.classList.remove('active');
            renderMainFinanceChart();
        });

        btnChartLine.addEventListener('click', () => {
            currentChartType = 'line';
            btnChartLine.classList.add('active');
            btnChartBar.classList.remove('active');
            renderMainFinanceChart();
        });
    }

    if (topRefreshBtn) {
        topRefreshBtn.addEventListener('click', () => {
            triggerRefreshAnimation();
            loadDataFromGoogleSheet(currentGoogleSheetUrl, true);
        });
    }
    if (refreshDataBtn) {
        refreshDataBtn.addEventListener('click', () => {
            triggerRefreshAnimation();
            loadDataFromGoogleSheet(currentGoogleSheetUrl, true);
        });
    }
    if (quickSyncBtn) {
        quickSyncBtn.addEventListener('click', () => {
            triggerRefreshAnimation();
            loadDataFromGoogleSheet(currentGoogleSheetUrl, true);
        });
    }

    if (btnPrintReport) btnPrintReport.addEventListener('click', handlePrintReport);
    if (quickPrintBtn) quickPrintBtn.addEventListener('click', handlePrintReport);
    if (exportCsvBtn) exportCsvBtn.addEventListener('click', exportMonthlyReportCsv);
    if (quickExportDataBtn) quickExportDataBtn.addEventListener('click', exportAllTransactionsCsv);
    const quickExportSheetCsvBtn = document.getElementById('quickExportSheetCsvBtn');
    if (quickExportSheetCsvBtn) quickExportSheetCsvBtn.addEventListener('click', exportGoogleSheetRawCsv);

    // Hàm mở Modal thêm giao dịch mới (hỗ trợ cả inline onclick và addEventListener)
    window.openAddTransactionModal = function() {
        const modal = document.getElementById('addTransactionModal');
        if (modal) {
            modal.classList.add('active');
            modal.classList.add('show');
            modal.style.display = 'flex';
            modal.style.zIndex = '999999';
            try {
                const today = new Date().toISOString().split('T')[0];
                const dateInput = document.getElementById('inputDate');
                if (dateInput && !dateInput.value) dateInput.value = today;
                updateModalPreview();
                updateWebhookStatusUI();
            } catch (err) {
                console.warn("Lỗi chuẩn bị modal:", err);
            }
        }
    };

    // Hàm đóng Modal
    window.closeAddTransactionModal = function() {
        const modal = document.getElementById('addTransactionModal');
        if (modal) {
            modal.classList.remove('active');
            modal.classList.remove('show');
            modal.style.display = 'none';
        }
    };

    const openAddHandler = (e) => {
        if (e) e.preventDefault();
        window.openAddTransactionModal();
    };
    if (openAddTransactionBtn) openAddTransactionBtn.addEventListener('click', openAddHandler);
    if (quickAddBtn) quickAddBtn.addEventListener('click', openAddHandler);
    const topAddTransactionBtn = document.getElementById('topAddTransactionBtn');
    if (topAddTransactionBtn) topAddTransactionBtn.addEventListener('click', openAddHandler);

    const closeAddHandler = (e) => {
        if (e) e.preventDefault();
        window.closeAddTransactionModal();
    };
    if (closeAddModalBtn) closeAddModalBtn.addEventListener('click', closeAddHandler);
    if (cancelAddBtn) cancelAddBtn.addEventListener('click', closeAddHandler);
    if (saveTransactionBtn) saveTransactionBtn.addEventListener('click', handleSaveNewTransaction);

    // Sự kiện cập nhật xem trước trực tiếp khi người dùng nhập dữ liệu
    const inputTypeEl = document.getElementById('inputType');
    if (inputTypeEl) inputTypeEl.addEventListener('change', updateModalPreview);

    const inputAmountEl = document.getElementById('inputAmount');
    if (inputAmountEl) {
        inputAmountEl.addEventListener('input', handleAmountInput);
    }

    const inputDateEl = document.getElementById('inputDate');
    if (inputDateEl) inputDateEl.addEventListener('change', updateModalPreview);

    const inputDescEl = document.getElementById('inputDescription');
    if (inputDescEl) inputDescEl.addEventListener('input', updateModalPreview);

    // Nút sao chép dòng 4 cột chuẩn Google Sheet
    const btnCopyRowClipboard = document.getElementById('btnCopyRowClipboard');
    if (btnCopyRowClipboard) btnCopyRowClipboard.addEventListener('click', handleCopyRowToClipboard);

    // Mở / đóng accordion cấu hình Webhook
    const toggleWebhookAccordion = document.getElementById('toggleWebhookAccordion');
    const webhookAccordion = document.getElementById('webhookAccordion');
    if (toggleWebhookAccordion && webhookAccordion) {
        toggleWebhookAccordion.addEventListener('click', () => {
            webhookAccordion.classList.toggle('open');
        });
    }

    // Nút lưu Webhook Google Apps Script
    const btnSaveWebhookUrl = document.getElementById('btnSaveWebhookUrl');
    const inputWebhookUrl = document.getElementById('inputWebhookUrl');
    if (btnSaveWebhookUrl && inputWebhookUrl) {
        btnSaveWebhookUrl.addEventListener('click', () => {
            const url = inputWebhookUrl.value.trim();
            if (url) {
                if (url.includes('docs.google.com/spreadsheets')) {
                    showToast("Đây là link xem Google Sheet thông thường! Để tự động ghi dữ liệu, bạn cần dán URL Webhook (từ Google Apps Script hoặc n8n/Make/Zapier)!", "warning");
                    return;
                }
                if (!url.startsWith('https://') && !url.startsWith('http://')) {
                    showToast("Link Webhook không hợp lệ! URL phải bắt đầu bằng https:// (ví dụ URL Web App Apps Script hoặc Webhook n8n).", "warning");
                    return;
                }
                localStorage.setItem('ql_google_sheet_webapp_url', url);
                updateWebhookStatusUI();
                showToast("Đã lưu và kích hoạt Webhook thành công! Các giao dịch sẽ tự động ghi vào Google Sheet.", "success");

                // Kiểm tra giao dịch chờ
                let userRows = [];
                try {
                    userRows = JSON.parse(localStorage.getItem('ql_finance_user_added_rows') || '[]');
                } catch (e) {}
                if (userRows.length > 0) {
                    if (confirm(`Tìm thấy ${userRows.length} giao dịch bạn đã tạo trước đó trên website nhưng chưa có trong Google Sheet. Bạn có muốn đồng bộ tất cả vào Google Sheet ngay bây giờ không?`)) {
                        handleSyncPendingViaWebhook();
                    }
                }
            } else {
                localStorage.removeItem('ql_google_sheet_webapp_url');
                showToast("Đã xóa Webhook Google Apps Script.", "info");
            }
            updateWebhookStatusUI();
        });
    }

    // Modal hướng dẫn mã Google Apps Script
    const appsScriptGuideModal = document.getElementById('appsScriptGuideModal');
    const btnOpenAppsScriptCode = document.getElementById('btnOpenAppsScriptCode');
    const closeAppsScriptModalBtn = document.getElementById('closeAppsScriptModalBtn');
    const closeAppsScriptModalBtnAction = document.getElementById('closeAppsScriptModalBtnAction');
    const btnCopyAppsScriptCode = document.getElementById('btnCopyAppsScriptCode');

    if (btnOpenAppsScriptCode && appsScriptGuideModal) {
        btnOpenAppsScriptCode.addEventListener('click', () => {
            appsScriptGuideModal.classList.add('active');
        });
    }
    const closeAppsScriptHandler = () => {
        if (appsScriptGuideModal) appsScriptGuideModal.classList.remove('active');
    };
    if (closeAppsScriptModalBtn) closeAppsScriptModalBtn.addEventListener('click', closeAppsScriptHandler);
    if (closeAppsScriptModalBtnAction) closeAppsScriptModalBtnAction.addEventListener('click', closeAppsScriptHandler);

    if (btnCopyAppsScriptCode) {
        btnCopyAppsScriptCode.addEventListener('click', () => {
            const codeText = document.getElementById('appsScriptCodeText')?.innerText || '';
            if (navigator.clipboard) {
                navigator.clipboard.writeText(codeText).then(() => {
                    showToast("Đã sao chép mã Google Apps Script vào bộ nhớ tạm!", "success");
                });
            } else {
                prompt("Sao chép mã Google Apps Script bên dưới (Ctrl+C):", codeText);
            }
        });
    }

    const openImportHandler = () => {
        if (importModal) {
            if (customSheetUrlInput) customSheetUrlInput.value = currentGoogleSheetUrl;
            importModal.classList.add('active');
        }
    };
    if (btnOpenImportModal) btnOpenImportModal.addEventListener('click', openImportHandler);
    if (btnPasteDataQuick) btnPasteDataQuick.addEventListener('click', openImportHandler);

    const closeImportHandler = () => {
        if (importModal) importModal.classList.remove('active');
    };
    if (closeImportModalBtn) closeImportModalBtn.addEventListener('click', closeImportHandler);
    if (cancelImportBtn) cancelImportBtn.addEventListener('click', closeImportHandler);
    if (processImportBtn) processImportBtn.addEventListener('click', handleProcessImport);

    if (btnShareGuide) {
        btnShareGuide.addEventListener('click', () => {
            if (guideModal) guideModal.classList.add('active');
        });
    }
    const closeGuideHandler = () => {
        if (guideModal) guideModal.classList.remove('active');
    };
    if (closeGuideModalBtn) closeGuideModalBtn.addEventListener('click', closeGuideHandler);
    if (closeGuideBtnAction) closeGuideBtnAction.addEventListener('click', closeGuideHandler);

    if (searchInputEl) {
        searchInputEl.addEventListener('input', () => {
            currentPage = 1;
            renderTransactionsTable();
        });
    }

    // Bộ lọc loại giao dịch (Tất cả / Thu / Chi)
    if (transactionTypeFilterEl) {
        transactionTypeFilterEl.addEventListener('change', () => {
            currentPage = 1;
            renderTransactionsTable();
        });
    }

    // Phân trang: Thay đổi số dòng trên 1 trang
    if (pageSizeSelectEl) {
        pageSizeSelectEl.addEventListener('change', (e) => {
            pageSize = parseInt(e.target.value, 10) || 25;
            currentPage = 1;
            renderTransactionsTable();
        });
    }

    // Phân trang: Nút Trang đầu
    if (btnFirstPageEl) {
        btnFirstPageEl.addEventListener('click', () => {
            if (currentPage > 1) {
                currentPage = 1;
                renderTransactionsTable();
                scrollTableIntoView();
            }
        });
    }

    // Phân trang: Nút Trang trước
    if (btnPrevPageEl) {
        btnPrevPageEl.addEventListener('click', () => {
            if (currentPage > 1) {
                currentPage--;
                renderTransactionsTable();
                scrollTableIntoView();
            }
        });
    }

    // Phân trang: Nút Trang sau
    if (btnNextPageEl) {
        btnNextPageEl.addEventListener('click', () => {
            const totalRecords = filteredTransactions.length;
            const totalPages = Math.max(1, Math.ceil(totalRecords / pageSize));
            if (currentPage < totalPages) {
                currentPage++;
                renderTransactionsTable();
                scrollTableIntoView();
            }
        });
    }

    // Phân trang: Nút Trang cuối
    if (btnLastPageEl) {
        btnLastPageEl.addEventListener('click', () => {
            const totalRecords = filteredTransactions.length;
            const totalPages = Math.max(1, Math.ceil(totalRecords / pageSize));
            if (currentPage < totalPages) {
                currentPage = totalPages;
                renderTransactionsTable();
                scrollTableIntoView();
            }
        });
    }
}

function triggerRefreshAnimation() {
    if (topRefreshBtn) {
        topRefreshBtn.classList.add('spinning');
        setTimeout(() => topRefreshBtn.classList.remove('spinning'), 1000);
    }
}

function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    const icon = type === 'success' ? 'fa-circle-check' : (type === 'warning' ? 'fa-triangle-exclamation' : 'fa-circle-info');

    toast.innerHTML = `
        <div style="display: flex; align-items: center; gap: 8px;">
            <i class="fa-solid ${icon}"></i>
            <span>${message}</span>
        </div>
    `;

    container.appendChild(toast);
    setTimeout(() => {
        toast.classList.add('hide');
        setTimeout(() => toast.remove(), 400);
    }, 4000);
}
