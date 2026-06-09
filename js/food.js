// 页面加载完成后执行
document.addEventListener('DOMContentLoaded', function() {
    // 保留原有代码（如果有），新增以下函数
});

// 新增：直接跳转到购物车前置检查（专门用于点击购物车链接）
function toCart() {
    // 强制指定跳转目标为购物车页
    localStorage.setItem('redirectUrl', 'gouwuche.html');
    checkLogin();
}

function checkLogin() {
    // 从localStorage获取登录状态（假设登录成功后存储了 userInfo）
    const userInfo = JSON.parse(localStorage.getItem('userInfo'));

    if (userInfo && userInfo.isLogin) {
        // 已登录：直接跳转到购物车页面
        window.location.href = 'gouwuche.html';
    } else {
        // 未登录：跳转到登录页（已通过toCart设置redirectUrl为购物车）
        alert('请先登录后再查看购物车！');
        window.location.href = 'dengluzhuce.html';
    }
}

// 1. 数量增减函数（food.html中调用）
function changeNum(btn, num) {
    const input = btn.parentElement.querySelector('input');
    let currentVal = parseInt(input.value);
    const newVal = currentVal + num;
    // 数量不能小于1
    if (newVal >= 1) {
        input.value = newVal;
    }
}

// 2. 加入购物车核心函数
function addCart(btn, name, price, imgSrc) {
    // 加入购物车前先检查登录状态
    const userInfo = JSON.parse(localStorage.getItem('userInfo'));
    if (!userInfo || !userInfo.isLogin) {
        // 未登录：记录要加入的商品+跳转登录，登录后自动加入
        localStorage.setItem('toAddCartItem', JSON.stringify({
            name: name,
            price: price,
            img: imgSrc,
            count: parseInt(btn.closest('.cart-control').querySelector('.num-box input').value)
        }));
        // 指定登录后跳转回food页（加入购物车的场景）
        localStorage.setItem('redirectUrl', 'food.html');
        alert('请先登录后再加入购物车！');
        window.location.href = 'dengluzhuce.html';
        return;
    }

    // 已登录：正常加入购物车
    const numInput = btn.closest('.cart-control').querySelector('.num-box input');
    const count = parseInt(numInput.value);

    // 构造商品数据
    const foodItem = {
        name: name,
        price: price,
        img: imgSrc,
        count: count,
        shop: '老成都牛油火锅（总店）', // 固定门店名，也可动态获取
        desc: name // 商品描述简化为名称
    };

    // 从localStorage读取已有购物车数据
    let cartList = JSON.parse(localStorage.getItem('cartList')) || [];

    // 检查商品是否已存在，存在则更新数量，不存在则新增
    const existIndex = cartList.findIndex(item => item.name === name);
    if (existIndex > -1) {
        cartList[existIndex].count += count;
    } else {
        cartList.push(foodItem);
    }

    // 保存回localStorage
    localStorage.setItem('cartList', JSON.stringify(cartList));

    // 提示用户
    alert(`成功将 ${count} 份 ${name} 加入购物车！`);
}