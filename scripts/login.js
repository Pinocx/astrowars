(function() {
    'use strict';

    const EMAIL = "YOUR_EMAIL_HERE";
    const PASSWORD = "YOUR_PASSWORD_HERE";

    function isLoginPage() {
        return document.querySelector("#Input_Email") !== null &&
               document.querySelector("#Input_Password") !== null;
    }

    function autoLogin() {
        const emailField = document.querySelector("#Input_Email");
        const passField = document.querySelector("#Input_Password");
        const remember = document.querySelector("#Input_RememberMe");
        const submitButton = document.querySelector("#login-submit");

        if (!emailField || !passField || !submitButton) return;

        emailField.value = EMAIL;
        passField.value = PASSWORD;

        if (remember) remember.checked = true;

        submitButton.click();
    }

    if (isLoginPage()) {
        setTimeout(autoLogin, 800);
    }

})();
