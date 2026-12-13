// Penny - Ngân sách & Tiết kiệm
// Hai mảng này chứa dữ liệu người dùng nhập vào
var budgets = [];   // danh sách hạn mức, mỗi phần tử gồm cat và amount
var goals = [];     // danh sách mục tiêu, mỗi phần tử gồm name, target, saved

// Định dạng số tiền, ví dụ: 500000 thành 500.000₫
function formatMoney(n) {
  return n.toLocaleString('vi-VN') + '₫';
}

// Chuyển qua lại giữa trang Ngân sách và trang Tiết kiệm
function go(page) {
  var pageNganSach = document.getElementById('page-ngansach');
  var pageTietKiem = document.getElementById('page-tietkiem');
  var navNganSach = document.getElementById('nav-ngansach');
  var navTietKiem = document.getElementById('nav-tietkiem');

  if (page == 'ngansach') {
    pageNganSach.style.display = 'block';
    pageTietKiem.style.display = 'none';
    navNganSach.classList.add('active');
    navTietKiem.classList.remove('active');
  } else {
    pageNganSach.style.display = 'none';
    pageTietKiem.style.display = 'block';
    navNganSach.classList.remove('active');
    navTietKiem.classList.add('active');
  }

  window.scrollTo(0, 0);
}

/* ===== Trang Ngân sách ===== */

// Bấm nút "Lưu hạn mức"
function setBudget() {
  var cat = document.getElementById('bdCat').value;
  var amount = Number(document.getElementById('bdAmount').value);

  if (amount <= 0) {
    alert('Nhập hạn mức hợp lệ trước nhé.');
    return;
  }

  // Nếu danh mục này đã có hạn mức rồi thì sửa lại số tiền,
  // chưa có thì thêm mới vào mảng
  var found = false;
  for (var i = 0; i < budgets.length; i++) {
    if (budgets[i].cat == cat) {
      budgets[i].amount = amount;
      found = true;
    }
  }
  if (found == false) {
    budgets.push({ cat: cat, amount: amount });
  }

  document.getElementById('bdAmount').value = '';
  showBudgets();
}

// Bấm nút ✕ để xóa một hạn mức
function deleteBudget(index) {
  budgets.splice(index, 1);
  showBudgets();
}

// Hiện danh sách hạn mức lên thẻ "Hạn mức tháng này"
function showBudgets() {
  var html = '';

  if (budgets.length == 0) {
    html = '<div class="empty">Chưa đặt hạn mức nào. Dùng form phía trên để đặt hạn mức đầu tiên.</div>';
  } else {
    for (var i = 0; i < budgets.length; i++) {
      html += '<div class="row">';
      html +=   '<div class="row-head"><b>' + budgets[i].cat + '</b>';
      html +=     '<span class="chip">Còn ' + formatMoney(budgets[i].amount) + '</span>';
      html +=     '<button class="del-btn" type="button" onclick="deleteBudget(' + i + ')">✕</button>';
      html +=   '</div>';
      html +=   '<div class="pbar"><i style="width:0%"></i></div>';
      html +=   '<div class="rowline">';
      html +=     '<span>Đã chi <b>0₫</b></span>';
      html +=     '<span>Hạn mức <b>' + formatMoney(budgets[i].amount) + '</b> · 0%</span>';
      html +=   '</div>';
      html += '</div>';
    }
  }

  document.getElementById('budgetList').innerHTML = html;
}

/* ===== Trang Tiết kiệm ===== */

// Bấm nút "+ Tạo mục tiêu"
function addGoal() {
  var name = document.getElementById('gName').value;
  var target = Number(document.getElementById('gTarget').value);

  if (name == '' || target <= 0) {
    alert('Nhập tên mục tiêu và số tiền đích trước nhé.');
    return;
  }

  goals.push({ name: name, target: target, saved: 0 });
  document.getElementById('gName').value = '';
  document.getElementById('gTarget').value = '';
  showGoals();
}

// Bấm nút "+ Góp tiền" ở một mục tiêu
function addMoney(index) {
  var money = Number(prompt('Bạn muốn góp thêm bao nhiêu tiền vào mục tiêu này? (₫)'));

  if (money <= 0) {
    return;
  }

  goals[index].saved = goals[index].saved + money;
  showGoals();

  if (goals[index].saved >= goals[index].target) {
    alert('Chúc mừng! Bạn đã đạt mục tiêu "' + goals[index].name + '"!');
  }
}

// Bấm nút "Xóa" ở một mục tiêu
function deleteGoal(index) {
  goals.splice(index, 1);
  showGoals();
}

// Hiện danh sách mục tiêu lên thẻ "Mục tiêu của bạn"
function showGoals() {
  var html = '';

  if (goals.length == 0) {
    html = '<div class="empty">Chưa có mục tiêu nào.</div>';
  } else {
    for (var i = 0; i < goals.length; i++) {
      // Tính phần trăm đã để dành được
      var percent = Math.round(goals[i].saved / goals[i].target * 100);
      if (percent > 100) {
        percent = 100;
      }

      var remain = goals[i].target - goals[i].saved;
      if (remain < 0) {
        remain = 0;
      }

      html += '<div class="row">';
      html +=   '<div class="row-head"><b>' + goals[i].name + '</b>';
      if (percent >= 100) {
        html +=   '<span class="chip">Hoàn thành</span>';
      } else {
        html +=   '<span class="chip">Còn thiếu ' + formatMoney(remain) + '</span>';
      }
      html +=   '</div>';
      html +=   '<div class="pbar"><i style="width:' + percent + '%"></i></div>';
      html +=   '<div class="rowline">';
      html +=     '<span>Đã để dành <b>' + formatMoney(goals[i].saved) + '</b></span>';
      html +=     '<span>Đích <b>' + formatMoney(goals[i].target) + '</b> · ' + percent + '%</span>';
      html +=   '</div>';
      html +=   '<div class="row-btns">';
      html +=     '<button class="btn small" type="button" onclick="addMoney(' + i + ')">+ Góp tiền</button>';
      html +=     '<button class="btn small ghost" type="button" onclick="deleteGoal(' + i + ')">Xóa</button>';
      html +=   '</div>';
      html += '</div>';
    }
  }

  document.getElementById('goalList').innerHTML = html;
}
