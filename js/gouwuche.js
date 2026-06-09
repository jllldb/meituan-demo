// 页面加载完成后执行
document.addEventListener('DOMContentLoaded', function() {
    // ========== 新增：加载localStorage中的购物车数据 ==========
    loadCartData();

    // 核心元素获取
    const checkAll = document.getElementById('checkAll');
    let itemChecks = document.querySelectorAll('.item-checkbox'); // 改为let，方便更新
    const totalPrice = document.getElementById('totalPrice');
    const cartList = document.getElementById('cartList');
    const emptyCart = document.getElementById('emptyCart');
    const payBtn = document.querySelector('.pay-btn');
    const payPopup = document.getElementById('payPopup');
    const closePay = document.getElementById('closePay');
    const payTypes = document.querySelectorAll('input[name="payType"]');
    const payQrcode = document.getElementById('payQrcode');

    // 初始化检查购物车是否为空
    checkEmptyCart();
    // 初始化计算总价
    calcTotal();

    // 1. 全选/取消全选功能
    checkAll.addEventListener('change', function () {
        itemChecks.forEach(item => {
            item.checked = this.checked;
        });
        calcTotal();
    });

    // 2. 商品单选联动全选
    itemChecks.forEach(item => {
        item.addEventListener('change', function () {
            // 检查所有商品是否都被选中
            const isAllChecked = Array.from(itemChecks).every(i => i.checked);
            checkAll.checked = isAllChecked;
            calcTotal();
        });
    });

    // 3. 数量增加功能
    let plusBtns = document.querySelectorAll('.plus'); // 改为let
    plusBtns.forEach((btn, index) => {
        btn.addEventListener('click', function () {
            const input = document.querySelectorAll('.num-input')[index];
            input.value = parseInt(input.value) + 1;
            calcItemTotal(index); // 计算单个商品总价
            calcTotal(); // 计算所有选中商品总价
        });
    });

    // 4. 数量减少功能（最小为1）
    let minusBtns = document.querySelectorAll('.minus'); // 改为let
    minusBtns.forEach((btn, index) => {
        btn.addEventListener('click', function () {
            const input = document.querySelectorAll('.num-input')[index];
            if (parseInt(input.value) > 1) {
                input.value = parseInt(input.value) - 1;
                calcItemTotal(index);
                calcTotal();
            }
        });
    });

    // 5. 删除商品功能
    let delBtns = document.querySelectorAll('.item-del'); // 改为let
    delBtns.forEach((btn, index) => {
        btn.addEventListener('click', function () {
            // 确认删除
            if (confirm('确定要删除该商品吗？')) {
                const cartItem = document.querySelectorAll('.cart-item')[index];
                // 同步删除localStorage中的数据
                const foodName = cartItem.querySelector('.item-name').innerText;
                let cartData = JSON.parse(localStorage.getItem('cartList')) || [];
                cartData = cartData.filter(item => item.name !== foodName);
                localStorage.setItem('cartList', JSON.stringify(cartData));

                cartItem.remove();
                // 更新元素集合
                updateElementCollections();
                // 重新计算总价
                calcTotal();
                // 检查购物车是否为空
                checkEmptyCart();
            }
        });
    });

    // 6. 结算支付功能
    payBtn.addEventListener('click', function () {
        // 检查是否选中商品
        let hasChecked = false;
        document.querySelectorAll('.item-checkbox').forEach(item => {
            if (item.checked) hasChecked = true;
        });

        if (!hasChecked) {
            alert('请先选择要结算的商品！');
            return;
        }

        // 显示支付弹窗
        payPopup.style.display = 'flex';
    });

    // 7. 关闭支付弹窗
    closePay.addEventListener('click', function () {
        payPopup.style.display = 'none';
    });

    // 8. 切换支付方式（保持二维码不变，仅演示逻辑）
    payTypes.forEach(radio => {
        radio.addEventListener('change', function () {
            payQrcode.src = '../image/fukuanQR.jpg'; // 固定二维码
        });
    });

    // ========== 新增：加载购物车数据函数 ==========
    function loadCartData() {
        const cartData = JSON.parse(localStorage.getItem('cartList')) || [];
        const cartListEl = document.getElementById('cartList');

        // 清空原有示例数据（保留结构，仅删除示例项）
        cartListEl.innerHTML = '';

        // 遍历数据渲染商品
        cartData.forEach(item => {
            const itemTotal = (item.price * item.count).toFixed(2);
            const cartItem = document.createElement('div');
            cartItem.className = 'cart-item';
            cartItem.innerHTML = `
                <div class="item-check">
                    <input type="checkbox" class="item-checkbox">
                </div>
                <img src="${item.img}" alt="${item.name}" class="item-img">
                <div class="item-info">
                    <div class="item-name">${item.name}</div>
                    <div class="item-desc">${item.shop}</div>
                </div>
                <div class="item-price">¥${item.price.toFixed(2)}</div>
                <div class="num-control">
                    <button class="num-btn minus">-</button>
                    <input type="text" class="num-input" value="${item.count}" readonly>
                    <button class="num-btn plus">+</button>
                </div>
                <div class="item-total">¥${itemTotal}</div>
                <div class="item-del">删除</div>
            `;
            cartListEl.appendChild(cartItem);
        });
    }

    // 辅助函数：计算单个商品小计
    function calcItemTotal(index) {
        const priceEl = document.querySelectorAll('.item-price')[index];
        const numEl = document.querySelectorAll('.num-input')[index];
        const totalEl = document.querySelectorAll('.item-total')[index];

        const price = parseFloat(priceEl.innerText.replace('¥', ''));
        const num = parseInt(numEl.value);
        const itemTotal = (price * num).toFixed(2);

        totalEl.innerText = `¥${itemTotal}`;

        // ========== 新增：同步更新localStorage中的数量 ==========
        const foodName = document.querySelectorAll('.item-name')[index].innerText;
        let cartData = JSON.parse(localStorage.getItem('cartList')) || [];
        const existIndex = cartData.findIndex(item => item.name === foodName);
        if (existIndex > -1) {
            cartData[existIndex].count = num;
            localStorage.setItem('cartList', JSON.stringify(cartData));
        }
    }

    // 辅助函数：计算选中商品总价
    function calcTotal() {
        let total = 0;
        const cartItems = document.querySelectorAll('.cart-item');

        cartItems.forEach((item, index) => {
            const check = item.querySelector('.item-checkbox');
            if (check.checked) {
                const itemTotal = parseFloat(item.querySelector('.item-total').innerText.replace('¥', ''));
                total += itemTotal;
            }
        });

        totalPrice.innerText = `¥${total.toFixed(2)}`;
    }

    // 辅助函数：检查购物车是否为空
    function checkEmptyCart() {
        const cartItems = document.querySelectorAll('.cart-item');
        if (cartItems.length === 0) {
            cartList.style.display = 'none';
            emptyCart.style.display = 'block';
        } else {
            cartList.style.display = 'block';
            emptyCart.style.display = 'none';
        }
    }

    // 辅助函数：更新元素集合（删除商品后）
    function updateElementCollections() {
        // 重新获取元素（解决删除后索引错乱问题）
        itemChecks = document.querySelectorAll('.item-checkbox');
        plusBtns = document.querySelectorAll('.plus');
        minusBtns = document.querySelectorAll('.minus');
        delBtns = document.querySelectorAll('.item-del');
    }

    // 点击弹窗外部关闭支付弹窗
    payPopup.addEventListener('click', function (e) {
        if (e.target === payPopup) {
            payPopup.style.display = 'none';
        }
    });
});