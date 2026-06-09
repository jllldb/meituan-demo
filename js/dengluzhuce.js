// 页面加载完成后执行
$(function () {
    // 1. 登录 / 注册 切换
    $("#loginTab").click(function () {
        $(".tab-item").removeClass("active");
        $(this).addClass("active");
        $(".login-form").show();
        $(".register-form").hide();
    });

    $("#registerTab").click(function () {
        $(".tab-item").removeClass("active");
        $(this).addClass("active");
        $(".register-form").show();
        $(".login-form").hide();
    });

    // 2. 密码登录 / 短信登录 切换
    $("#pwdLogin").click(function () {
        $(".type-item").removeClass("active");
        $(this).addClass("active");
        $("#pwdForm").show();
        $("#codeForm").hide();
    });

    $("#codeLogin").click(function () {
        $(".type-item").removeClass("active");
        $(this).addClass("active");
        $("#codeForm").show();
        $("#pwdForm").hide();
    });

    // ====================== 登录功能（修改：固定跳转到food.html）======================
    $("#loginBtn").click(function () {
        // 获取输入框内容（去除空格）
        let username = $("#username").val().trim();
        let password = $("#password").val().trim();

        // 非空验证
        if (username === "") {
            alert("请输入账号！");
            return;
        }
        if (password === "") {
            alert("请输入密码！");
            return;
        }

        // 登录成功：存储登录状态到localStorage
        localStorage.setItem('userInfo', JSON.stringify({
            username: username,
            isLogin: true
        }));

        // 固定跳转到food.html，无需读取redirectUrl
        alert("登录成功！");
        window.location.href = 'food.html'; // 直接跳转到food.html
    });
});