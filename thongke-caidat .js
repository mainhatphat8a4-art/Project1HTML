// Penny - Thống kê & Cài đặt

// Dữ liệu (các trang Chi tiêu, Lịch học... sẽ thêm vào đây)
var transactions = [];  // { type: 'thu' hoặc 'chi', amount: 50000, date: '2026-12-27' }
var studies = [];       // { date: '2026-12-27', minutes: 25 }
var deadlines = [];
var budgets = [];
var goals = [];

/* ===== Lưu dữ liệu trên trình duyệt ===== */

function getText() {
  return JSON.stringify({
    transactions: transactions, studies: studies, deadlines: deadlines,
    budgets: budgets, goals: goals
  });
}

function setData(data) {
  transactions = data.transactions || [];
  studies = data.studies || [];
  deadlines = data.deadlines || [];
  budgets = data.budgets || [];
  goals = data.goals || [];
}

function saveData() {
  localStorage.setItem('penny', getText());
}

/* ===== Thống kê ===== */

// 5 thành '05'
function twoDigits(n) {
  if (n < 10) {
    return '0' + n;
  }
  return '' + n;
}

// Đổi chiều cao và màu của một cột
function drawBar(bar, value, max) {
  if (value > 0) {
    bar.style.height = (value / max * 300) + 'px';
    bar.classList.add('has-data');
  } else {
    bar.style.height = '3px';
    bar.classList.remove('has-data');
  }
}

// Thu vs Chi 6 tháng gần nhất
function showMoneyChart() {
  var chart = document.getElementById('moneyChart');
  var columns = chart.getElementsByTagName('li');
  var today = new Date();
  var labels = [];
  var thu = [];
  var chi = [];
  var max = 0;

  for (var i = 0; i < 6; i++) {
    var d = new Date(today.getFullYear(), today.getMonth() - 5 + i, 1);
    var month = d.getFullYear() + '-' + twoDigits(d.getMonth() + 1);
    labels[i] = 'T' + (d.getMonth() + 1);
    thu[i] = 0;
    chi[i] = 0;

    for (var j = 0; j < transactions.length; j++) {
      if (transactions[j].date.slice(0, 7) == month) {
        if (transactions[j].type == 'thu') {
          thu[i] = thu[i] + transactions[j].amount;
        } else {
          chi[i] = chi[i] + transactions[j].amount;
        }
      }
    }
    max = Math.max(max, thu[i], chi[i]);
  }

  for (var k = 0; k < 6; k++) {
    var bars = columns[k].getElementsByClassName('bar');
    drawBar(bars[0], thu[k], max);
    drawBar(bars[1], chi[k], max);
    columns[k].getElementsByClassName('value')[0].innerHTML = (thu[k] - chi[k]).toLocaleString('vi-VN');
    columns[k].getElementsByClassName('label')[0].innerHTML = labels[k];
    columns[k].getElementsByClassName('sr-only')[0].innerHTML = 'Thu ' + thu[k] + ', chi ' + chi[k];
  }
}

// Giờ học từ Thứ 2 đến Chủ nhật của tuần này
function showStudyChart() {
  var columns = document.getElementById('studyChart').getElementsByTagName('li');
  var today = new Date();
  var fromMonday = (today.getDay() + 6) % 7;
  var minutes = [];
  var max = 0;

  for (var i = 0; i < 7; i++) {
    var d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - fromMonday + i);
    var day = d.getFullYear() + '-' + twoDigits(d.getMonth() + 1) + '-' + twoDigits(d.getDate());
    minutes[i] = 0;

    for (var j = 0; j < studies.length; j++) {
      if (studies[j].date == day) {
        minutes[i] = minutes[i] + studies[j].minutes;
      }
    }
    max = Math.max(max, minutes[i]);
  }

  for (var k = 0; k < 7; k++) {
    drawBar(columns[k].getElementsByClassName('bar')[0], minutes[k], max);
    columns[k].getElementsByClassName('value')[0].innerHTML = minutes[k] + 'p';
  }
}

function showStats() {
  showMoneyChart();
  showStudyChart();
}

/* ===== Cài đặt ===== */

function logout() {
  saveData();
  document.getElementById('app').style.display = 'none';
  document.getElementById('page-dangnhap').style.display = 'block';
}

function login() {
  document.getElementById('app').style.display = 'flex';
  document.getElementById('page-dangnhap').style.display = 'none';
}

function reportBug() {
  var message = prompt('Mô tả lỗi hoặc góp ý của bạn:');
  if (message) {
    prompt('Sao chép nội dung này để gửi nhóm phát triển:', '[Penny] ' + message);
  }
}

function resetData() {
  if (confirm('Xóa toàn bộ dữ liệu? Không khôi phục được nếu chưa xuất file.')) {
    setData({});
    saveData();
    showStats();
  }
}

/* ===== Xuất / Nhập file (phần này dùng lệnh nâng cao hơn) ===== */

function exportData() {
  var link = document.createElement('a');
  link.href = 'data:application/json;charset=utf-8,' + encodeURIComponent(getText());
  link.download = 'penny-saoluu.json';
  link.click();
}

function chooseFile() {
  document.getElementById('importFile').click();
}

function importData(input) {
  var reader = new FileReader();
  reader.onload = function () {
    try {
      var data = JSON.parse(reader.result);
      if (!data.transactions) {
        alert('Đây không phải file sao lưu của Penny.');
      } else if (confirm('Dữ liệu hiện tại sẽ bị thay thế. Tiếp tục?')) {
        setData(data);
        saveData();
        showStats();
        alert('Khôi phục thành công!');
      }
    } catch (e) {
      alert('Không đọc được file.');
    }
    input.value = '';
  };
  reader.readAsText(input.files[0]);
}

/* ===== Chạy khi mở trang ===== */
var saved = localStorage.getItem('penny');
if (saved) {
  setData(JSON.parse(saved));
}
showStats();
